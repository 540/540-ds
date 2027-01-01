import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { Grid, GridItem } from '../../molecules/Grid';
import { Metric, MetricNote } from '../../molecules/Metric';
import { Stack } from '../../molecules/Stack';
import { Text } from '../Text';
import { Count } from './Count';
import { COUNT_DEFAULTS } from './types';
import doc from './_docs/Count.md?raw';

const meta = {
  title: 'Átomos/Count',
  component: Count,
  tags: ['autodocs', '!dev'],
  parameters: { docs: { description: { component: doc } }, layout: 'padded' },
  args: { value: 68415, ...COUNT_DEFAULTS },
  argTypes: {
    value: { control: 'number', description: 'La cifra final.', table: { type: { summary: 'number' } } },
    decimals: { control: 'number', description: 'Decimales, con coma.', table: { defaultValue: { summary: '0' } } },
    prefix: { control: 'text', description: 'Texto antes de la cifra.' },
    suffix: { control: 'text', description: 'Texto después de la cifra, con su espacio.' },
    className: { control: false, table: { disable: true } },
  },
} satisfies Meta<typeof Count>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  tags: ['dev'],
  render: (args) => (
    <Text variant="statement" align="center">
      <Count {...args} />
    </Text>
  ),
};

export const EnUnaFilaDeDatos: Story = {
  name: 'En una fila de datos',
  parameters: { docs: { description: { story: 'Cuatro `Metric` cuya cifra es un `Count`. Suben al llegar; con movimiento reducido se ven ya hechas.' } } },
  render: () => (
    <Stack gap="s">
      <Grid>
        {[
          { value: <Count value={1240} />, label: 'Lo que mide la primera cifra' },
          { value: <Count value={43.7} decimals={1} suffix=" %" />, label: 'Lo que mide la segunda', delta: '+6 puntos desde el inicio' },
          { value: <Count value={68415} />, label: 'Lo que mide la tercera' },
          { value: <Count value={312} prefix="+" />, label: 'Lo que mide la cuarta' },
        ].map((m, i) => (
          <GridItem key={i} span={3}>
            <Metric {...m} />
          </GridItem>
        ))}
      </Grid>
      <MetricNote>De dónde salen las cifras: qué se midió, cuándo y cómo.</MetricNote>
    </Stack>
  ),
};

export const ConMovimientoReducido: Story = {
  name: 'Con movimiento reducido',
  tags: ['dev', '!autodocs'],
  parameters: { docs: { description: { story: 'Con `prefers-reduced-motion` emulado, la cifra aparece ya hecha, sin pasar por valores intermedios.' } } },
  args: { value: 68415 },
  beforeEach: () => {
    const original = window.matchMedia;
    window.matchMedia = (media: string) => {
      if (media !== '(prefers-reduced-motion: reduce)') return original.call(window, media);
      return { matches: true, media, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false } as MediaQueryList;
    };
    return () => {
      window.matchMedia = original;
    };
  },
  render: (args) => (
    <Text variant="statement" align="center">
      <Count {...args} />
    </Text>
  ),
  play: async ({ canvasElement }) => {
    const figure = canvasElement.querySelector('[aria-hidden="true"]');
    const seen = new Set<string>();
    const observer = new MutationObserver(() => seen.add(figure?.textContent ?? ''));
    if (figure) observer.observe(figure, { childList: true, characterData: true, subtree: true });
    await waitFor(() => expect(figure).toHaveTextContent('68.415'), { timeout: 200 });
    await new Promise((resolve) => setTimeout(resolve, 300));
    observer.disconnect();
    await expect(figure).toHaveTextContent('68.415');
    await expect([...seen].filter((text) => text !== '68.415')).toEqual([]);
  },
};
