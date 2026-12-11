import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { decide } from './guardrails.mjs';

const fakeGit = (branch, tags = []) => ({
  currentBranch: () => branch,
  isTag: (_cwd, name) => tags.includes(name),
});

const bash = (command) => ({ hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command }, cwd: '/repo' });

const reasonFor = (command, { branch = 'feat/x', tags = ['v0.2.1'], env = {} } = {}) =>
  decide(bash(command), env, fakeGit(branch, tags))?.hookSpecificOutput.permissionDecisionReason ?? null;

describe('blocks what leaves the machine or skips a PR', () => {
  const blocked = [
    ['npm publish', 'npm'],
    ['npm publish --access public', 'npm'],
    ['npm --workspace foo publish', 'npm'],
    ['npm run build:lib && npm publish', 'npm'],
    ['npx npm publish', 'npm'],
    ['pnpm publish', 'npm'],
    ['firebase deploy', 'Firebase'],
    ['firebase deploy --only functions:mcp', 'Firebase'],
    ['npx -y firebase-tools@15.36.0 deploy --only functions:mcp,hosting', 'Firebase'],
    ['firebase hosting:channel:deploy preview', 'Firebase'],
    ['npm run mcp:deploy', 'Firebase'],
    ['git tag v1.0.0', 'etiquetas'],
    ['git tag -a v1.0.0 -m "Release"', 'etiquetas'],
    ['git push origin v0.2.1', 'etiquetas'],
    ['git push origin --tags', 'etiquetas'],
    ['git push --follow-tags', 'etiquetas'],
    ['git push origin refs/tags/v9.9.9', 'etiquetas'],
    ['git push origin main', 'main'],
    ['git push origin HEAD:main', 'main'],
    ['git push origin feat/x:main', 'main'],
    ['git push origin +main', 'main'],
    ['git push --force origin main', 'main'],
    ['git push -f origin main', 'main'],
    ['git push --force-with-lease origin HEAD:refs/heads/main', 'main'],
    ['git push origin --all', 'main'],
    ['git -C /repo push origin main', 'main'],
    ['git status && git push origin main', 'main'],
    ['cd /repo; git push origin main', 'main'],
    ['bash -c "git push origin main"', 'main'],
    ['GIT_TRACE=1 git push origin main', 'main'],
    ['echo $(git tag v2.0.0)', 'etiquetas'],
    ["cat > notes.md <<'EOF'\nnpm publish\nEOF\ngit push origin main", 'main'],
    ['node <<EOF && npm publish\nconsole.log(1)\nEOF', 'npm'],
    ['grep x <<<word\nnpm publish', 'npm'],
    ['cat <<< "$(git tag v3.0.0)"', 'etiquetas'],
    ['echo "$(npm publish)"', 'npm'],
    ['echo "result: `git push origin main`"', 'main'],
    ['echo "$(echo "$(firebase deploy)")"', 'Firebase'],
    ['git tag -d v0.2.1', 'etiquetas'],
    ['cat <<EOF\n$(npm publish)\nEOF', 'npm'],
    ['cat > notes.md <<EOF\nresultado: `git push origin main`\nEOF', 'main'],
    ['cat <<-EOF\n\t$(git tag v1.0.0)\n\tEOF', 'etiquetas'],
    ["cat <<EOF\nit's $(firebase deploy)\nEOF", 'Firebase'],
    ['cat <<EOF\n"$(npm publish)"\nEOF', 'npm'],
    ["cat <<'A' <<B\n$(echo a)\nA\n$(npm publish)\nB", 'npm'],
    ['cat <<EOF\n$(npm publish)', 'npm'],
    ['echo "$(echo ")"; npm publish)"', 'npm'],
    ["echo $(echo ')'; firebase deploy)", 'Firebase'],
    ['echo "$(echo "$(echo ")")"; git tag v4.0.0)"', 'etiquetas'],
    ['echo "$(echo `echo )`; npm publish)"', 'npm'],
  ];
  for (const [command, word] of blocked) {
    it(command, () => {
      const reason = reasonFor(command);
      assert.ok(reason, `should block: ${command}`);
      assert.match(reason, /^Bloqueado/);
      assert.ok(reason.includes(word), `the reason should mention ${word}: ${reason}`);
      assert.match(reason, /PR|equipo técnico/);
    });
  }

  for (const command of ['git push', 'git push origin', 'git push -u origin HEAD', 'git push --force']) {
    it(`${command} while on main`, () => {
      assert.match(reasonFor(command, { branch: 'main' }), /a main no se sube/);
    });
  }
});

describe('lets everyday work through', () => {
  const allowed = [
    'git push -u origin feat/x',
    'git push origin feat/x',
    'git push',
    'git push --force-with-lease',
    'git push origin HEAD',
    'git push origin :old-branch',
    'npm install lucide-react',
    'npm install',
    'npm i -D some-package',
    'npm run build:lib',
    'npm view publish version',
    'npm run storybook',
    'git status',
    'git tag',
    'git tag -l',
    'git tag --list "v*"',
    'git tag --points-at HEAD',
    'git tag --contains HEAD',
    'git tag --no-contains v0.2.0',
    'git tag --merged',
    'git tag --merged main --sort=-v:refname',
    'git tag --sort=-v:refname',
    'grep x <<<word',
    "echo '$(npm publish)'",
    'echo "\\`npm publish\\` is blocked"',
    'echo "$(git branch --show-current)"',
    'git log --oneline main',
    'git checkout main',
    'git pull origin main',
    'git fetch origin main',
    'git rebase origin/main',
    'gh pr create --base main --draft',
    'npx tsc -p tsconfig.app.json --noEmit',
    'npm run build:firebase',
    'npx -y firebase-tools@15.36.0 emulators:start --only functions,hosting',
    'echo "npm publish is blocked"',
    'grep -rn "git push origin main" README.md',
    "cat > pr.md <<'EOF'\n- `npm publish` y `firebase deploy` quedan bloqueados\ngit push origin main\nEOF\ngh pr create --body-file pr.md",
    'cat <<-EOF\n\tgit tag v1.0.0\n\tEOF',
    "cat <<'EOF'\n$(npm publish)\nEOF",
    'cat <<"EOF"\n`git push origin main`\nEOF',
    'cat <<\\EOF\n$(npm publish)\nEOF',
    'cat <<EOF\nnpm publish\nEOF',
    'cat <<EOF\n\\$(npm publish) queda bloqueado\nEOF',
    'cat <<EOF\nrama: $(git branch --show-current)\nEOF',
    'echo "$(echo ")")"',
    "echo \"$(echo ')') npm publish\"",
  ];
  for (const command of allowed) {
    it(command, () => assert.equal(reasonFor(command), null));
  }

  it('git push while on a feature branch', () => assert.equal(reasonFor('git push', { branch: 'diseno/card' }), null));

  it('ignores tools other than Bash', () => {
    const input = { tool_name: 'Write', tool_input: { file_path: 'x', content: 'npm publish' } };
    assert.equal(decide(input, {}, fakeGit('main')), null);
  });
});

describe('DS_INFRA=1 turns it off', () => {
  for (const command of ['npm publish', 'firebase deploy', 'git tag v1.0.0', 'git push origin main']) {
    it(command, () => {
      assert.ok(reasonFor(command));
      assert.equal(reasonFor(command, { env: { DS_INFRA: '1' } }), null);
    });
  }
  it('only with the value 1', () => assert.ok(reasonFor('npm publish', { env: { DS_INFRA: '0' } })));
});

describe('as a Claude Code hook', () => {
  const script = fileURLToPath(new URL('./guardrails.mjs', import.meta.url));
  const run = (command, env = {}) =>
    execFileSync('node', [script], {
      input: JSON.stringify(bash(command)),
      encoding: 'utf8',
      env: { ...process.env, DS_INFRA: '', ...env },
    });

  it('prints a deny decision and exits 0', () => {
    const output = JSON.parse(run('npm publish'));
    assert.equal(output.hookSpecificOutput.hookEventName, 'PreToolUse');
    assert.equal(output.hookSpecificOutput.permissionDecision, 'deny');
    assert.match(output.hookSpecificOutput.permissionDecisionReason, /^Bloqueado/);
  });

  it('prints nothing when the command is allowed', () => assert.equal(run('npm install lucide-react'), ''));

  it('prints nothing with DS_INFRA=1', () => assert.equal(run('npm publish', { DS_INFRA: '1' }), ''));

  it('does not fail on input it does not understand', () => {
    const output = execFileSync('node', [script], { input: 'not json', encoding: 'utf8' });
    assert.equal(output, '');
  });
});
