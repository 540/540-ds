import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { realTools, sync } from './sync.mjs';

const git = (cwd, ...args) =>
  execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', '-c', 'commit.gpgsign=false', ...args], {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();

const commit = (cwd, file, content = file) => {
  writeFileSync(join(cwd, file), content);
  git(cwd, 'add', file);
  git(cwd, 'commit', '-q', '-m', `add ${file}`);
};

let base;
let origin;
let teammate;
let designer;

const clone = (name) => {
  const dir = join(base, name);
  git(base, 'clone', '-q', origin, dir);
  return dir;
};

const tools = (cwd, { pr = null, installs = [] } = {}) => ({
  ...realTools(cwd),
  prState: () => pr,
  install: () => {
    installs.push(cwd);
    return true;
  },
});

const head = (cwd, ref = 'HEAD') => git(cwd, 'rev-parse', ref);

beforeEach(() => {
  base = mkdtempSync(join(tmpdir(), 'ds-sync-'));
  origin = join(base, 'origin.git');
  git(base, 'init', '-q', '--bare', '-b', 'main', origin);
  teammate = clone('teammate');
  git(teammate, 'checkout', '-q', '-b', 'main');
  commit(teammate, 'README.md');
  git(teammate, 'push', '-q', '-u', 'origin', 'main');
  designer = clone('designer');
});

afterEach(() => rmSync(base, { recursive: true, force: true }));

const teammateMerges = (file = 'card.css') => {
  commit(teammate, file);
  git(teammate, 'push', '-q', 'origin', 'main');
};

describe('on main', () => {
  it('fast-forwards a clean main that is behind and says so in Spanish', () => {
    teammateMerges();
    const output = sync(designer, {}, tools(designer));
    assert.equal(head(designer), head(teammate));
    assert.match(output.systemMessage, /lo último de GitHub/);
    assert.equal(output.hookSpecificOutput, undefined);
  });

  it('does nothing when main is up to date', () => {
    assert.equal(sync(designer, {}, tools(designer)), null);
  });

  it('does not touch main with uncommitted changes and tells Claude', () => {
    teammateMerges();
    const before = head(designer);
    writeFileSync(join(designer, 'README.md'), 'work in progress');
    const output = sync(designer, {}, tools(designer));
    assert.equal(head(designer), before);
    assert.match(output.hookSpecificOutput.additionalContext, /behind origin\/main and has uncommitted changes/);
  });

  it('warns about local commits on main instead of pulling', () => {
    teammateMerges();
    commit(designer, 'local.txt');
    const before = head(designer);
    const output = sync(designer, {}, tools(designer));
    assert.equal(head(designer), before);
    assert.match(output.hookSpecificOutput.additionalContext, /not in origin\/main/);
  });
});

describe('on a branch', () => {
  beforeEach(() => {
    git(designer, 'checkout', '-q', '-b', 'diseno/card');
    commit(designer, 'card.tsx');
    git(designer, 'push', '-q', '-u', 'origin', 'diseno/card');
  });

  it('says when its PR is merged', () => {
    const output = sync(designer, {}, tools(designer, { pr: 'MERGED' }));
    assert.match(output.hookSpecificOutput.additionalContext, /`diseno\/card` is finished \(its PR is merged\)/);
  });

  it('says when it was deleted on GitHub', () => {
    git(teammate, 'push', '-q', 'origin', '--delete', 'diseno/card');
    const output = sync(designer, {}, tools(designer));
    assert.match(output.hookSpecificOutput.additionalContext, /finished \(it was deleted on GitHub\)/);
  });

  it('asks to merge origin/main when it is behind, without touching it', () => {
    teammateMerges();
    const before = head(designer);
    const output = sync(designer, {}, tools(designer, { pr: 'OPEN' }));
    assert.equal(head(designer), before);
    assert.match(output.hookSpecificOutput.additionalContext, /1 commit\(s\) behind origin\/main.*git merge origin\/main/);
  });

  it('does nothing when it is up to date', () => {
    assert.equal(sync(designer, {}, tools(designer, { pr: 'OPEN' })), null);
  });
});

describe('dependencies', () => {
  const lockfiles = (lockTime, installedTime) => {
    writeFileSync(join(designer, 'package-lock.json'), '{}');
    utimesSync(join(designer, 'package-lock.json'), lockTime, lockTime);
    if (installedTime !== undefined) {
      mkdirSync(join(designer, 'node_modules'), { recursive: true });
      writeFileSync(join(designer, 'node_modules', '.package-lock.json'), '{}');
      utimesSync(join(designer, 'node_modules', '.package-lock.json'), installedTime, installedTime);
    }
  };

  it('installs when package-lock.json is newer than node_modules', () => {
    lockfiles(2000, 1000);
    const installs = [];
    const output = sync(designer, {}, tools(designer, { installs }));
    assert.equal(installs.length, 1);
    assert.match(output.systemMessage, /librerías están al día/);
  });

  it('installs when node_modules is missing', () => {
    lockfiles(2000);
    const installs = [];
    sync(designer, {}, tools(designer, { installs }));
    assert.equal(installs.length, 1);
  });

  it('does not install when node_modules is up to date', () => {
    lockfiles(1000, 2000);
    const installs = [];
    assert.equal(sync(designer, {}, tools(designer, { installs })), null);
    assert.equal(installs.length, 0);
  });

  it('tells Claude when the install fails', () => {
    lockfiles(2000, 1000);
    const output = sync(designer, {}, { ...tools(designer), install: () => false });
    assert.match(output.hookSpecificOutput.additionalContext, /npm install/);
  });
});

describe('edge cases', () => {
  it('DS_INFRA=1 turns it off', () => {
    teammateMerges();
    const before = head(designer);
    assert.equal(sync(designer, { DS_INFRA: '1' }, tools(designer)), null);
    assert.equal(head(designer), before);
  });

  it('keeps working without network', () => {
    git(designer, 'remote', 'set-url', 'origin', join(base, 'missing.git'));
    const output = sync(designer, {}, tools(designer));
    assert.match(output.hookSpecificOutput.additionalContext, /Could not reach GitHub/);
  });

  it('does nothing outside a git repository', () => {
    const outside = mkdtempSync(join(tmpdir(), 'ds-sync-outside-'));
    try {
      assert.equal(sync(outside, {}, tools(outside)), null);
    } finally {
      rmSync(outside, { recursive: true, force: true });
    }
  });
});

describe('as a Claude Code hook', () => {
  const script = fileURLToPath(new URL('./sync.mjs', import.meta.url));
  const run = (cwd, env = {}) =>
    execFileSync('node', [script], {
      input: JSON.stringify({ hook_event_name: 'SessionStart', source: 'startup', cwd }),
      encoding: 'utf8',
      env: { ...process.env, DS_INFRA: '', ...env },
    });

  it('prints a SessionStart output and updates main', () => {
    teammateMerges();
    const output = JSON.parse(run(designer));
    assert.equal(head(designer), head(teammate));
    assert.match(output.systemMessage, /^Actualizado/);
  });

  it('prints nothing with DS_INFRA=1', () => {
    teammateMerges();
    assert.equal(run(designer, { DS_INFRA: '1' }), '');
  });

  it('does not fail on input it does not understand', () => {
    assert.equal(execFileSync('node', [script], { input: 'not json', cwd: tmpdir(), encoding: 'utf8' }), '');
  });
});
