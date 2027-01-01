import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { Button } from '../../atoms/Button';
import { Text } from '../../atoms/Text';
import { Card } from '../../molecules/Card';
import { Grid, GridItem } from '../../molecules/Grid';
import { SectionHeader } from '../../molecules/SectionHeader';
import { Stack } from '../../molecules/Stack';
import { Deck } from '../Deck';
import type { DeckWheel } from '../Deck';
import { Slide } from '../Slide';
import { PanelStack, Step, Steps } from './Steps';
import doc from './_docs/Steps.md?raw';

const meta = {
  title: 'Organismos/Steps',
  component: Steps,
  tags: ['autodocs', '!dev'],
  parameters: { docs: { description: { component: doc }, story: { inline: false, height: '640px' } }, layout: 'fullscreen' },
  args: { total: 4, children: null },
  argTypes: {
    total: { control: 'number', description: 'Cuántos pasos tiene el bloque.', table: { type: { summary: 'number' } } },
    children: { control: false, table: { type: { summary: 'ReactNode' } } },
    onStep: { control: false, table: { type: { summary: '(step: number) => void' } } },
    className: { control: false, table: { disable: true } },
  },
} satisfies Meta<typeof Steps>;

export default meta;
type Story = StoryObj<typeof meta>;

function Demo() {
  return (
    <Slide id="pasos">
      <Steps total={4}>
        <Stack>
          <PanelStack>
            <Step from={0} to={3}>
              <SectionHeader title="Título que presenta las tarjetas" align="center" />
            </Step>
            <Step from={3}>
              <SectionHeader title="Otro título cuando ya están todas" align="center" />
            </Step>
          </PanelStack>
          <Grid>
            {[1, 2, 3, 4].map((n) => (
              <GridItem key={n} span={3}>
                <Step from={n}>
                  <Card ordinal={`0${n}`} title={`Tarjeta ${n}`} align="center">
                    Aparece en el paso {n}.
                  </Card>
                </Step>
              </GridItem>
            ))}
          </Grid>
          <Step from={4}>
            <Text variant="body-l" tone="secondary" align="center" wrap="pretty" measure="half">
              Y al final, una frase que cierra. La siguiente flecha ya pasa de parada.
            </Text>
          </Step>
        </Stack>
      </Steps>
    </Slide>
  );
}

export const Playground: Story = { tags: ['dev'], render: () => <Demo /> };

export const CuatroTarjetas: Story = {
  name: 'Cuatro tarjetas',
  parameters: {
    docs: {
      description: {
        story: 'Pulsa dentro y usa la flecha →: la cabecera está desde el principio, las cuatro tarjetas entran una a una, en el paso 3 la cabecera cambia (PanelStack) y en el 4 aparece la frase. La siguiente flecha pasaría a la siguiente parada.',
      },
    },
  },
  render: () => <Demo />,
};

const FOOTER = { tagline: 'Una línea que resume la charla.', networks: [], copyright: '© 2026 540' };

/** The Steps demo between a cover and a closing stop, inside a Deck with the given wheel mode. */
function InDeck({ wheel }: { wheel: DeckWheel }) {
  return (
    <Deck items={[]} footer={FOOTER} storageKey="" wheel={wheel}>
      <Slide id="portada">
        <Text as="h1" variant="statement" wrap="balance" align="center">
          Portada
        </Text>
      </Slide>
      <Demo />
      <Slide id="cierre">
        <Text as="p" variant="statement" wrap="balance" align="center">
          La frase de cierre.
        </Text>
      </Slide>
    </Deck>
  );
}

/** A wheel event on el, as the browser sends it; returns it so the test can see if it was taken. */
function wheelOn(el: Element, deltaY: number) {
  const e = new WheelEvent('wheel', { deltaY, bubbles: true, cancelable: true });
  el.dispatchEvent(e);
  return e;
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
/** Longer than a gesture's lock: the next wheel event starts a new gesture. */
const NEXT_GESTURE = 650;

/** The center of the window is inside el: the deck is on that stop. */
const centered = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.top <= window.innerHeight / 2 && r.bottom >= window.innerHeight / 2;
};

export const ConLaRueda: Story = {
  name: 'Con la rueda',
  parameters: {
    docs: {
      description: {
        story:
          'Dentro de un Deck con `wheel="stops"` (el valor por defecto), cada gesto de rueda enciende el siguiente paso, como la flecha. Cuando se acaban los pasos, el siguiente gesto pasa a la siguiente parada; hacia arriba, al revés. Steps no tiene opción propia: hace lo que diga su Deck.',
      },
    },
  },
  render: () => <InDeck wheel="stops" />,
  play: async ({ canvasElement, step }) => {
    const steps = canvasElement.querySelector<HTMLElement>('[data-steps]')!;
    const closing = canvasElement.querySelector<HTMLElement>('#cierre')!;
    const main = canvasElement.querySelector<HTMLElement>('main')!;
    window.scrollTo({ top: 0, behavior: 'auto' });
    await pause(100);

    await step('la rueda lleva al bloque y enciende el paso 0', async () => {
      wheelOn(main, 100);
      await waitFor(() => expect(centered(steps)).toBe(true), { timeout: 3000 });
      await waitFor(() => expect(steps.dataset.current).toBe('0'), { timeout: 3000 });
    });

    await step('cada gesto enciende el siguiente paso, sin cambiar de parada', async () => {
      for (const n of [1, 2, 3, 4]) {
        await pause(NEXT_GESTURE);
        await expect(wheelOn(main, 100).defaultPrevented).toBe(true);
        await waitFor(() => expect(steps.dataset.current).toBe(String(n)));
        await expect(centered(steps)).toBe(true);
      }
    });

    await step('acabados los pasos, la rueda pasa a la siguiente parada', async () => {
      await pause(NEXT_GESTURE);
      wheelOn(main, 100);
      await waitFor(() => expect(centered(closing)).toBe(true), { timeout: 3000 });
      await expect(steps.dataset.current).toBe('4');
    });

    await step('hacia arriba vuelve al bloque y apaga los pasos de uno en uno', async () => {
      await pause(NEXT_GESTURE);
      wheelOn(main, -100);
      await waitFor(() => expect(centered(steps)).toBe(true), { timeout: 3000 });
      await expect(steps.dataset.current).toBe('4');
      await pause(NEXT_GESTURE);
      wheelOn(main, -100);
      await waitFor(() => expect(steps.dataset.current).toBe('3'));
    });
  },
};

export const ConLaRuedaLibre: Story = {
  name: 'Con la rueda libre',
  parameters: {
    docs: {
      description: {
        story: 'Dentro de un Deck con `wheel="free"`, la rueda hace scroll libre y no enciende pasos; las flechas sí.',
      },
    },
  },
  render: () => <InDeck wheel="free" />,
  play: async ({ canvasElement, step }) => {
    const steps = canvasElement.querySelector<HTMLElement>('[data-steps]')!;
    steps.scrollIntoView({ block: 'center', behavior: 'auto' });
    await waitFor(() => expect(steps.dataset.current).toBe('0'), { timeout: 3000 });

    await step('la rueda no enciende pasos', async () => {
      await expect(wheelOn(steps, 100).defaultPrevented).toBe(false);
      await pause(NEXT_GESTURE);
      await expect(steps.dataset.current).toBe('0');
    });

    await step('la flecha sí', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await waitFor(() => expect(steps.dataset.current).toBe('1'));
    });
  },
};

const pressed = fn();

export const Teclado: Story = {
  tags: ['dev', '!autodocs'],
  render: () => (
    <Slide id="pasos-teclado">
      <Steps total={3}>
        <Step from={0}>
          <Stack gap="m">
            <Button variant="outline" size="sm" onClick={pressed}>
              Botón
            </Button>
            <Button variant="outline" size="sm" href="#pasos-teclado">
              Enlace
            </Button>
            <select aria-label="Selector">
              <option>Uno</option>
              <option>Dos</option>
            </select>
          </Stack>
        </Step>
        {[1, 2, 3].map((n) => (
          <Step key={n} from={n}>
            <Text variant="body-m" align="center">
              Paso {n}
            </Text>
          </Step>
        ))}
      </Steps>
    </Slide>
  ),
  play: async ({ canvasElement, step }) => {
    const steps = canvasElement.querySelector<HTMLElement>('[data-steps]')!;
    const button = canvasElement.querySelector('button')!;
    const link = canvasElement.querySelector<HTMLAnchorElement>('a[href]')!;
    const select = canvasElement.querySelector('select')!;
    const at = (n: number) => waitFor(() => expect(steps.dataset.current).toBe(String(n)));
    pressed.mockClear();
    await at(0);
    await step('fuera de un control, Espacio avanza y Mayús + Espacio retrocede', async () => {
      (document.activeElement as HTMLElement | null)?.blur();
      await userEvent.keyboard(' ');
      await at(1);
      await userEvent.keyboard(' ');
      await at(2);
      await userEvent.keyboard('{Shift>} {/Shift}');
      await at(1);
    });
    await step('en un select, ni Espacio ni las flechas avanzan', async () => {
      select.focus();
      await userEvent.keyboard(' ');
      await userEvent.keyboard('{ArrowRight}');
      await userEvent.keyboard('{ArrowDown}');
      await expect(steps.dataset.current).toBe('1');
    });
    await step('en un botón, Espacio lo pulsa y no avanza', async () => {
      button.focus();
      await userEvent.keyboard(' ');
      await waitFor(() => expect(pressed).toHaveBeenCalledTimes(1));
      await expect(steps.dataset.current).toBe('1');
    });
    await step('en un botón, las flechas siguen avanzando', async () => {
      button.focus();
      await userEvent.keyboard('{ArrowRight}');
      await at(2);
    });
    await step('en un enlace, Espacio avanza', async () => {
      link.focus();
      await userEvent.keyboard(' ');
      await at(3);
    });
  },
};
