#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAIN = 'main';
const REMOTE_MAIN = `origin/${MAIN}`;

function run(command, args, cwd, timeout) {
  try {
    const out = execFileSync(command, args, {
      cwd,
      encoding: 'utf8',
      timeout,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
    });
    return { ok: true, out: out.trim() };
  } catch {
    return { ok: false, out: '' };
  }
}

export function realTools(cwd) {
  return {
    git: (args, timeout = 15000) => run('git', args, cwd, timeout),
    prState: (branch) => {
      const result = run('gh', ['pr', 'view', branch, '--json', 'state', '--jq', '.state'], cwd, 15000);
      return result.ok && result.out ? result.out : null;
    },
    install: () => run('npm', ['install', '--no-audit', '--no-fund'], cwd, 280000).ok,
  };
}

function dependenciesOutdated(root) {
  const lock = join(root, 'package-lock.json');
  const installed = join(root, 'node_modules', '.package-lock.json');
  if (!existsSync(lock)) return false;
  if (!existsSync(installed)) return true;
  return statSync(lock).mtimeMs > statSync(installed).mtimeMs;
}

export function sync(cwd, env, tools = realTools(cwd)) {
  if (env.DS_INFRA === '1') return null;
  const top = tools.git(['rev-parse', '--show-toplevel']);
  if (!top.ok) return null;
  const root = top.out;

  const context = [];
  const done = [];

  const online = tools.git(['fetch', '--prune', '--quiet', 'origin'], 20000).ok;
  if (!online) {
    context.push('Could not reach GitHub at session start: the local copy may be behind origin/main. Retry `git fetch origin` before creating a branch or opening a PR.');
  }

  const branch = tools.git(['branch', '--show-current']).out;
  const dirty = tools.git(['status', '--porcelain']).out !== '';
  const behind = Number(tools.git(['rev-list', '--count', `HEAD..${REMOTE_MAIN}`]).out || 0);

  if (branch === MAIN) {
    const ahead = Number(tools.git(['rev-list', '--count', `${REMOTE_MAIN}..HEAD`]).out || 0);
    if (ahead > 0) {
      context.push(`Local main has ${ahead} commit(s) that are not in origin/main. Do not push them to main: move them to a branch and open a PR.`);
    } else if (behind > 0 && dirty) {
      context.push(`Local main is ${behind} commit(s) behind origin/main and has uncommitted changes, so it was not updated. Before working, create a branch from origin/main and bring those changes if they belong to the request.`);
    } else if (behind > 0) {
      if (tools.git(['merge', '--ff-only', '--quiet', REMOTE_MAIN]).ok) done.push('main');
      else context.push(`Local main is ${behind} commit(s) behind origin/main and could not be fast-forwarded.`);
    }
  } else if (branch) {
    const track = tools.git(['for-each-ref', '--format=%(upstream:track)', `refs/heads/${branch}`]).out;
    const state = online ? tools.prState(branch) : null;
    if (state === 'MERGED' || state === 'CLOSED' || track === '[gone]') {
      const why = state === 'MERGED' ? 'its PR is merged' : state === 'CLOSED' ? 'its PR is closed' : 'it was deleted on GitHub';
      context.push(`The current branch \`${branch}\` is finished (${why}). Do not add new changes to it: start new work on a new branch from origin/main.${dirty ? ' It has uncommitted changes: ask what they are before moving them.' : ''}`);
    } else if (behind > 0) {
      context.push(`The current branch \`${branch}\` is ${behind} commit(s) behind origin/main. Before continuing work on it, merge origin/main into it (\`git merge origin/main\`) and solve any conflicts.`);
    }
  }

  if (dependenciesOutdated(root)) {
    if (tools.install()) done.push('dependencies');
    else context.push('package-lock.json changed and `npm install` failed at session start: run `npm install` before any check.');
  }

  if (context.length === 0 && done.length === 0) return null;

  const output = {};
  if (context.length > 0) {
    output.hookSpecificOutput = {
      hookEventName: 'SessionStart',
      additionalContext: `Repository sync (.claude/hooks/sync.mjs):\n- ${context.join('\n- ')}`,
    };
  }
  if (done.length > 0) {
    const parts = { main: 'el proyecto ya tiene lo último de GitHub', dependencies: 'las librerías están al día' };
    const text = done.map((item) => parts[item]).join(' y ');
    output.systemMessage = `Actualizado: ${text}.`;
  }
  return output;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let input = {};
  try {
    input = JSON.parse(readFileSync(0, 'utf8'));
  } catch {}
  try {
    const output = sync(input.cwd || process.cwd(), process.env);
    if (output) process.stdout.write(JSON.stringify(output));
  } catch {}
  process.exit(0);
}
