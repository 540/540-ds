import { defineConfig } from '@540/redy-studio';

const COMPONENT_STORIES = /^src\/components\/(atoms|molecules|organisms)\/([^/]+)\/\2\.stories\.tsx$/;
const TEMPLATE_STORIES = /^src\/templates\/([^/]+)\/\1\.stories\.tsx$/;

type Level = 'atoms' | 'molecules' | 'organisms' | 'templates';

function levelOf(path: string): Level | undefined {
  if (TEMPLATE_STORIES.test(path)) return 'templates';
  const level = COMPONENT_STORIES.exec(path)?.[1];
  return level === 'atoms' || level === 'molecules' || level === 'organisms' ? level : undefined;
}

export default defineConfig({
  name: '540 DS',
  sourceRoot: 'src',
  dataDir: '.redy',
  stories: 'src/{components,templates}/**/*.stories.tsx',
  preview: 'redy.preview.tsx',
  classify: ({ path }) => {
    const level = levelOf(path);
    return level ? { interface: 'designSystem', level } : undefined;
  },
  importAlias: '@540deg/ds',
  packageName: '@540deg/ds',
  products: {},
  languages: ['es'],
  tokens: { file: 'src/tokens/semantic-color.css', colorPrefix: '--color-' },
  checks: [
    { key: 'typecheck', command: 'npx', args: ['tsc', '-p', 'tsconfig.app.json', '--noEmit'] },
    { key: 'lint', command: 'npm', args: ['run', 'lint'] },
    { key: 'ssr', command: 'npm', args: ['run', 'test:ssr'] },
    { key: 'storybook', command: 'npx', args: ['vitest', 'run', '--project=storybook'] },
    { key: 'mcp-metadata', command: 'npm', args: ['run', 'build-mcp-metadata', '--', '--strict'] },
    { key: 'mcp', command: 'npm', args: ['run', 'test:mcp'] },
  ],
  update: { checks: ['typecheck', 'lint'] },
  claude: {
    instructions:
      'Trabajas desde Redy Studio sobre 540-ds, el sistema de diseño de 540. Sigue CLAUDE.md: solo tokens semánticos (--color-*, --space-*…), nunca primitivos (--540-*); la carpeta de cada componente con su Component.tsx, Component.module.css, types.ts, index.ts, Component.stories.tsx y _docs/Component.md; código en inglés y documentación en castellano; nada de window ni document durante el render. Si cambias un componente, ejecuta también npm run build-mcp-metadata -- --strict y npm run test:mcp.',
    verifyCommand: 'npx tsc -p tsconfig.app.json --noEmit',
  },
  pullRequest: 'default',
  vite: { resolve: { dedupe: ['react', 'react-dom', 'i18next', 'react-i18next'] } },
});
