#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PROTECTED_BRANCH = 'main';

const ASK_TECH = 'Si de verdad hace falta, pídeselo a alguien del equipo técnico.';

const MESSAGES = {
  publish:
    'Bloqueado: publicar el paquete en npm lo hace el flujo de GitHub al crear una versión, no se hace a mano. ' +
    'Abre una PR con tu cambio y, cuando esté en main, el equipo técnico saca la versión. ' + ASK_TECH,
  deploy:
    'Bloqueado: desplegar en Firebase cambia el MCP y el Storybook que usa todo el mundo. ' +
    'Lo despliega GitHub al mergear la PR en main. Abre una PR con tu cambio. ' + ASK_TECH,
  tag:
    'Bloqueado: crear o subir etiquetas (tags) publica una versión nueva del paquete en npm. ' +
    'Las versiones las saca el equipo técnico sobre main. Abre una PR con tu cambio. ' + ASK_TECH,
  pushMain:
    'Bloqueado: a main no se sube directamente; todo cambio entra por una PR que pasa las comprobaciones. ' +
    'Crea una rama (git checkout -b mi-cambio), súbela con git push -u origin mi-cambio y abre una PR. ' + ASK_TECH,
};

function tokenize(command) {
  const words = [];
  let current = '';
  let hasWord = false;
  let quote = null;
  const flush = () => {
    if (hasWord) words.push(current);
    current = '';
    hasWord = false;
  };
  for (let i = 0; i < command.length; i++) {
    const ch = command[i];
    if (quote) {
      if (ch === quote) quote = null;
      else if (ch === '\\' && quote === '"' && i + 1 < command.length) current += command[++i];
      else current += ch;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      hasWord = true;
    } else if (ch === '\\' && i + 1 < command.length) {
      current += command[++i];
      hasWord = true;
    } else if (ch === '\n' || ch === ';' || ch === '(' || ch === ')' || ch === '`') {
      flush();
      words.push({ op: ch });
    } else if (ch === '&' || ch === '|') {
      flush();
      if (command[i + 1] === ch) i++;
      words.push({ op: ch });
    } else if (/\s/.test(ch)) {
      flush();
    } else if (ch === '$' && command[i + 1] === '(') {
      flush();
      words.push({ op: '$(' });
      i++;
    } else {
      current += ch;
      hasWord = true;
    }
  }
  flush();
  return words;
}

// Takes the heredoc bodies out of the script. Bash expands $(…) and backticks in the
// body when the delimiter is unquoted, so those bodies are returned to be checked.
function dropHeredocBodies(command) {
  const lines = command.split('\n');
  const kept = [];
  const expanded = [];
  const pending = [];
  const close = () => {
    const { quoted, body } = pending.shift();
    if (!quoted) expanded.push(body.join('\n'));
  };
  for (const line of lines) {
    if (pending.length > 0) {
      const { delimiter, tabs, body } = pending[0];
      if ((tabs ? line.replace(/^\t+/, '') : line) === delimiter) close();
      else body.push(line);
      continue;
    }
    kept.push(line);
    for (const match of line.matchAll(/(?<!<)<<(?!<)(-?)\s*(\\?)(['"]?)([A-Za-z_][A-Za-z0-9_]*)\3/g)) {
      pending.push({ tabs: match[1] === '-', quoted: Boolean(match[2] || match[3]), delimiter: match[4], body: [] });
    }
  }
  while (pending.length > 0) close();
  return { script: kept.join('\n'), expanded };
}

function splitSegments(command) {
  const segments = [[]];
  for (const word of tokenize(command)) {
    if (typeof word === 'string') segments[segments.length - 1].push(word);
    else segments.push([]);
  }
  return segments.filter((segment) => segment.length > 0);
}

const WRAPPERS = new Set(['sudo', 'command', 'exec', 'nohup', 'time', 'env', 'xargs', 'nice']);
const SHELLS = new Set(['sh', 'bash', 'zsh', 'dash']);
const NPM_SUBCOMMANDS_WITH_PACKAGES = new Set(['run', 'run-script', 'install', 'i', 'add', 'view', 'info', 'search', 'uninstall', 'remove']);

function stripPrefix(words) {
  let i = 0;
  while (i < words.length) {
    const word = words[i];
    if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(word)) i++;
    else if (WRAPPERS.has(word)) {
      i++;
      while (i < words.length && words[i].startsWith('-')) i++;
    } else break;
  }
  return words.slice(i);
}

function baseName(word) {
  return word.split('/').pop();
}

const TAG_LIST_OPTIONS = /^(-l|--list|-n\d*|--points-at|--contains|--no-contains|--merged|--no-merged)(=|$)/;

const GIT_OPTIONS_WITH_VALUE = new Set(['-C', '-c', '--git-dir', '--work-tree', '--namespace', '--exec-path']);

function parseGit(args) {
  let cwd = null;
  let i = 0;
  while (i < args.length && args[i].startsWith('-')) {
    if (args[i] === '-C') cwd = args[i + 1];
    i += GIT_OPTIONS_WITH_VALUE.has(args[i]) ? 2 : 1;
  }
  return { cwd, subcommand: args[i], rest: args.slice(i + 1) };
}

const PUSH_OPTIONS_WITH_VALUE = new Set(['--repo', '--receive-pack', '--exec', '-o', '--push-option', '--recurse-submodules']);

function isTagPush(rest) {
  return rest.some((arg) => arg === '--tags' || arg === '--follow-tags' || arg.startsWith('refs/tags/') || arg.includes(':refs/tags/'));
}

function pushTargets(rest) {
  const positional = [];
  let all = false;
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (arg === '--all' || arg === '--mirror' || arg === '--branches') all = true;
    else if (PUSH_OPTIONS_WITH_VALUE.has(arg)) i++;
    else if (!arg.startsWith('-')) positional.push(arg);
  }
  return { all, refspecs: positional.slice(1) };
}

function destinationOf(refspec, currentBranch) {
  const plain = refspec.replace(/^\+/, '');
  const destination = plain.includes(':') ? plain.slice(plain.indexOf(':') + 1) : plain;
  const resolved = destination === 'HEAD' || destination === '@' ? currentBranch : destination;
  return resolved ? resolved.replace(/^refs\/heads\//, '') : null;
}

function checkGit(args, context) {
  const { cwd, subcommand, rest } = parseGit(args);
  if (subcommand === 'tag') {
    const listing = rest.every((arg) => arg.startsWith('-')) || rest.some((arg) => TAG_LIST_OPTIONS.test(arg));
    return listing ? null : 'tag';
  }
  if (subcommand !== 'push') return null;
  if (isTagPush(rest)) return 'tag';
  const { all, refspecs } = pushTargets(rest);
  if (all) return 'pushMain';
  const currentBranch = context.currentBranch(cwd);
  if (refspecs.length === 0) return currentBranch === PROTECTED_BRANCH ? 'pushMain' : null;
  for (const refspec of refspecs) {
    if (refspec.startsWith(':')) continue;
    if (destinationOf(refspec, currentBranch) === PROTECTED_BRANCH) return 'pushMain';
    if (!refspec.includes(':') && context.isTag(cwd, refspec.replace(/^\+/, ''))) return 'tag';
  }
  return null;
}

function checkSegment(words, context) {
  const command = stripPrefix(words);
  if (command.length === 0) return null;
  const name = baseName(command[0]);
  const args = command.slice(1);

  if (SHELLS.has(name)) {
    const flag = args.findIndex((arg) => /^-[a-z]*c[a-z]*$/.test(arg));
    return flag >= 0 && args[flag + 1] ? checkCommand(args[flag + 1], context) : null;
  }
  if (name === 'eval') return checkCommand(args.join(' '), context);
  if (name === 'git') return checkGit(args, context);
  if ((name === 'npm' || name === 'pnpm' || name === 'yarn') && args.includes('publish')) {
    const first = args.find((arg) => !arg.startsWith('-'));
    if (!NPM_SUBCOMMANDS_WITH_PACKAGES.has(first)) return 'publish';
  }
  if (name === 'npm' && /^(run|run-script)$/.test(args[0] ?? '') && args[1] === 'mcp:deploy') return 'deploy';
  if (name === 'npx' || (name === 'npm' && args[0] === 'exec') || (name === 'pnpm' && args[0] === 'dlx')) {
    const rest = args.filter((arg) => !arg.startsWith('-') && arg !== 'exec' && arg !== 'dlx');
    const tool = rest[0] ? baseName(rest[0]).replace(/@[^@]*$/, '') : '';
    if (tool === 'firebase' || tool === 'firebase-tools') return isFirebaseDeploy(rest.slice(1)) ? 'deploy' : null;
    if (tool === 'npm') return checkSegment(rest, context);
    return null;
  }
  if (name === 'firebase' && isFirebaseDeploy(args)) return 'deploy';
  return null;
}

function isFirebaseDeploy(args) {
  return args.some((arg) => arg === 'deploy' || /^[a-z]+(:[a-z]+)*:deploy$/.test(arg));
}

function closingBacktick(command, start) {
  let end = start;
  while (end < command.length && command[end] !== '`') end += command[end] === '\\' ? 2 : 1;
  return Math.min(end, command.length);
}

// The body of a $(…) is a script of its own: a ")" inside quotes, inside a nested
// $(…) or inside backticks does not close it.
function closingParen(command, start) {
  let depth = 1;
  let quote = null;
  for (let i = start; i < command.length; i++) {
    const ch = command[i];
    if (quote === "'") {
      if (ch === "'") quote = null;
    } else if (ch === '\\') {
      i++;
    } else if (ch === '$' && command[i + 1] === '(') {
      i = closingParen(command, i + 2);
    } else if (ch === '`') {
      i = closingBacktick(command, i + 1);
    } else if (quote === '"') {
      if (ch === '"') quote = null;
    } else if (ch === "'" || ch === '"') {
      quote = ch;
    } else if (ch === '(') {
      depth++;
    } else if (ch === ')' && --depth === 0) {
      return i;
    }
  }
  return command.length;
}

// In a heredoc body quotes are plain text, so they neither hide nor delimit a substitution.
function substitutions(command, { quotesAreText = false } = {}) {
  const found = [];
  let single = false;
  let double = false;
  for (let i = 0; i < command.length; i++) {
    const ch = command[i];
    if (single) {
      if (ch === "'") single = false;
    } else if (ch === '\\') {
      i++;
    } else if (ch === "'" && !double && !quotesAreText) {
      single = true;
    } else if (ch === '"' && !quotesAreText) {
      double = !double;
    } else if (ch === '$' && command[i + 1] === '(') {
      const end = closingParen(command, i + 2);
      found.push(command.slice(i + 2, end));
      i = end;
    } else if (ch === '`') {
      const end = closingBacktick(command, i + 1);
      found.push(command.slice(i + 1, end));
      i = end;
    }
  }
  return found;
}

export function checkCommand(command, context) {
  const { script, expanded } = dropHeredocBodies(command);
  for (const segment of splitSegments(script)) {
    const reason = checkSegment(segment, context);
    if (reason) return reason;
  }
  const inners = [...substitutions(script), ...expanded.flatMap((body) => substitutions(body, { quotesAreText: true }))];
  for (const inner of inners) {
    const reason = checkCommand(inner, context);
    if (reason) return reason;
  }
  return null;
}

function git(cwd, args) {
  try {
    return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
}

export function gitContext(baseCwd) {
  const at = (cwd) => (cwd ? resolve(baseCwd, cwd) : baseCwd);
  return {
    currentBranch: (cwd) => git(at(cwd), ['rev-parse', '--abbrev-ref', 'HEAD']),
    isTag: (cwd, name) => git(at(cwd), ['rev-parse', '--verify', '--quiet', `refs/tags/${name}`]) !== null,
  };
}

export function decide(input, env, context) {
  if (env.DS_INFRA === '1') return null;
  if (input?.tool_name !== 'Bash') return null;
  const command = input.tool_input?.command;
  if (typeof command !== 'string') return null;
  const reason = checkCommand(command, context ?? gitContext(input.cwd || process.cwd()));
  if (!reason) return null;
  return {
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: MESSAGES[reason],
    },
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let input;
  try {
    input = JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    process.exit(0);
  }
  const output = decide(input, process.env);
  if (output) process.stdout.write(JSON.stringify(output));
  process.exit(0);
}
