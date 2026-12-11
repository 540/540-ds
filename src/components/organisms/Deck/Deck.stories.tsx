import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { Text } from '../../atoms/Text';
import { Card } from '../../molecules/Card';
import { Carousel } from '../../molecules/Carousel';
import { CaseItem } from '../../molecules/CaseItem';
import canon from '../../../assets/samples/paisaje-canon-oscuro.webp';
import { SectionHeader } from '../../molecules/SectionHeader';
import { Slide } from '../Slide';
import { Deck } from './Deck';
import { DECK_DEFAULTS, DECK_THEMES, DECK_WHEEL_MODES } from './types';
import doc from './_docs/Deck.md?raw';

const ITEMS = [
  { href: '#contexto', label: 'Primera parada' },
  { href: '#tesis', label: 'Tesis' },
  { href: '#tarjetas', label: 'Tarjetas' },
  { href: '#cierre', label: 'Cierre' },
];

const FOOTER = {
  tagline: 'Una línea que resume de qué iba la charla.',
  networks: [
    { network: 'linkedin' as const, href: 'https://linkedin.com/company/540-degrees', label: 'LinkedIn de 540' },
    { network: 'x' as const, href: 'https://x.com/540deg', label: 'X de 540' },
    { network: 'instagram' as const, href: 'https://instagram.com/540deg', label: 'Instagram de 540' },
  ],
  copyright: '© 2026 540',
};

const Stack = ({ children, gap = 'var(--space-xl)' }: { children: React.ReactNode; gap?: string }) => (
  <div style={{ display: 'grid', gap, justifyItems: 'center' }}>{children}</div>
);

function DemoDeck({ extra, ...props }: Partial<React.ComponentProps<typeof Deck>> & { extra?: React.ReactNode }) {
  return (
    <Deck items={ITEMS} footer={FOOTER} storageKey="" {...props}>
      <Slide id="portada">
        <Stack gap="var(--space-2xl)">
          <Text as="h1" variant="statement" wrap="balance" measure="wide" align="center">
            Título de la charla en una o dos líneas
          </Text>
          <Text variant="body-m" tone="secondary" wrap="balance" measure="half" align="center">
            ¿La pregunta que abre la charla?
          </Text>
        </Stack>
      </Slide>
      {extra}
      <Slide id="contexto">
        <SectionHeader title="Título de la primera parada" description="Una entradilla corta que la presenta." align="center" />
      </Slide>
      <Slide id="tesis">
        <div style={{ display: 'grid', gap: 'calc(var(--text-statement-size) * 1.5)' }}>
          {['La primera tesis de la charla.', 'La segunda tesis, en una línea.', 'La tercera tesis, que cierra.'].map((frase, i) => (
            <div key={frase} data-stop="">
              <Text as="p" variant="statement" wrap="balance" measure="wide" align="center">
                <span aria-hidden="true">0{i + 1} </span>
                {frase}
              </Text>
            </div>
          ))}
        </div>
      </Slide>
      <Slide id="historia" tone="raised">
        <Stack>
          <Text as="h2" variant="title-m" wrap="balance">
            Título de una historia
          </Text>
          <Text variant="body-l" tone="secondary" wrap="pretty" measure="half" align="center">
            Un párrafo que cuenta algo, a media retícula y en gris, sobre una banda levantada.
          </Text>
        </Stack>
      </Slide>
      <Slide id="tarjetas">
        <Stack gap="var(--space-3xl)">
          <SectionHeader title="Cuatro tarjetas" align="center" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--grid-gutter)', width: '100%', textAlign: 'start' }}>
            {['Primera', 'Segunda', 'Tercera', 'Cuarta'].map((t, i) => (
              <Card key={t} ordinal={`0${i + 1}`} title={t} align="center">
                Dos o tres frases sobre lo que hace este apartado y para quién.
              </Card>
            ))}
          </div>
        </Stack>
      </Slide>
      <Slide id="cierre">
        <Text as="p" variant="statement" wrap="balance" measure="wide" align="center">
          La frase de cierre. <strong>Con el giro en negrita.</strong>
        </Text>
      </Slide>
    </Deck>
  );
}

const meta = {
  title: 'Organismos/Deck',
  component: Deck,
  tags: ['autodocs', '!dev'],
  parameters: {
    docs: { description: { component: doc }, story: { inline: false, height: '640px' } },
    layout: 'fullscreen',
  },
  args: { items: ITEMS, footer: FOOTER, children: null, ...DECK_DEFAULTS, storageKey: '' },
  argTypes: {
    items: { control: false, description: 'Los destinos de la barra: las paradas principales.', table: { type: { summary: 'MenuDestination[]' } } },
    children: { control: false, description: 'Las paradas: Slides, y las fotos que acompañan a un título.', table: { type: { summary: 'ReactNode' } } },
    footer: { control: false, description: 'El pie, última parada.', table: { type: { summary: 'DeckFooterProps' } } },
    defaultTheme: {
      control: 'inline-radio',
      options: [...DECK_THEMES],
      description: 'Tema en la primera visita. Las charlas van en oscuro.',
      table: { type: { summary: DECK_THEMES.join(' | ') }, defaultValue: { summary: DECK_DEFAULTS.defaultTheme } },
    },
    storageKey: { control: 'text', description: 'Clave de localStorage donde se recuerda el tema. Vacía, no se guarda.', table: { defaultValue: { summary: DECK_DEFAULTS.storageKey } } },
    blobs: { control: 'boolean', description: 'Pinta las manchas de fondo.', table: { defaultValue: { summary: 'true' } } },
    navLabel: { control: 'text', table: { defaultValue: { summary: DECK_DEFAULTS.navLabel } } },
    indexLabel: { control: 'text', table: { defaultValue: { summary: DECK_DEFAULTS.indexLabel } } },
    homeHref: { control: 'text', table: { defaultValue: { summary: DECK_DEFAULTS.homeHref } } },
    homeLabel: { control: 'text', table: { defaultValue: { summary: DECK_DEFAULTS.homeLabel } } },
    wheel: {
      control: 'inline-radio',
      options: [...DECK_WHEEL_MODES],
      description: 'Qué hace la rueda del ratón (y el trackpad). `stops`: un gesto avanza como una flecha, por paradas, páginas y pasos. `free`: scroll libre; solo el teclado mueve paradas y pasos.',
      table: { type: { summary: DECK_WHEEL_MODES.join(' | ') }, defaultValue: { summary: DECK_DEFAULTS.wheel } },
    },
    className: { control: false, table: { disable: true } },
  },
} satisfies Meta<typeof Deck>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { tags: ['dev'], render: (args) => <DemoDeck defaultTheme={args.defaultTheme} blobs={args.blobs} wheel={args.wheel} /> };

export const CharlaDeDemostracion: Story = {
  name: 'Charla de demostración',
  parameters: {
    docs: {
      description: {
        story:
          'Una charla entera: portada, contexto, tres tesis (una parada por frase, con `data-stop`), una historia en banda levantada, cuatro tarjetas, el cierre y el pie. Pulsa dentro y recorre con las flechas o el espacio; el índice de la derecha aparece al pasar la portada y la barra se esconde al navegar (vuelve al llevar el ratón arriba).',
      },
    },
  },
  render: () => <DemoDeck />,
};

export const EnClaro: Story = {
  name: 'En claro',
  parameters: { docs: { description: { story: 'La misma charla con el tema claro de inicio. El conmutador de la barra la cambia; en una charla real se recuerda en `localStorage`.' } } },
  render: () => <DemoDeck defaultTheme="light" />,
};

/** A wheel event on el, as the browser sends it; returns it so the test can see if the deck took it. */
function wheelOn(el: Element, deltaY: number, init: WheelEventInit = {}) {
  const e = new WheelEvent('wheel', { deltaY, bubbles: true, cancelable: true, ...init });
  el.dispatchEvent(e);
  return e;
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
/** Longer than a gesture's lock: the next wheel event starts a new gesture. */
const NEXT_GESTURE = 650;

/** The stop the side index marks as current (0 = the cover). */
function currentStop(canvasElement: HTMLElement) {
  const marks = [...canvasElement.querySelectorAll<HTMLButtonElement>(`[aria-label="${DECK_DEFAULTS.indexLabel}"] button`)];
  return marks.findIndex((b) => b.getAttribute('aria-current') === 'true');
}

export const RuedaPorParadas: Story = {
  name: 'Rueda por paradas',
  parameters: {
    docs: {
      description: {
        story:
          'Con `wheel="stops"` (el valor por defecto), un gesto de rueda o de trackpad hace lo mismo que una flecha: hacia abajo pasa a la siguiente parada, centrada, y hacia arriba vuelve a la anterior. Un giro rápido o la inercia del trackpad cuentan como un solo gesto. Ctrl + rueda sigue haciendo zoom y la rueda sobre una caja con scroll vertical propio (un bloque de código) la mueve a ella y no a la charla mientras le queda recorrido.',
      },
    },
  },
  render: () => <DemoDeck wheel="stops" />,
  play: async ({ canvasElement, step }) => {
    const main = canvasElement.querySelector<HTMLElement>('main')!;
    window.scrollTo({ top: 0, behavior: 'auto' });
    await waitFor(() => expect(currentStop(canvasElement)).toBe(0));

    await step('un gesto hacia abajo lleva a la siguiente parada', async () => {
      const e = wheelOn(main, 100);
      await expect(e.defaultPrevented).toBe(true);
      await waitFor(() => expect(currentStop(canvasElement)).toBe(1), { timeout: 3000 });
    });

    await step('un giro rápido con inercia avanza una sola parada', async () => {
      await pause(NEXT_GESTURE);
      for (let i = 0; i < 30; i++) {
        wheelOn(main, 60 - i * 2);
        await pause(16);
      }
      await waitFor(() => expect(currentStop(canvasElement)).toBe(2), { timeout: 3000 });
      await pause(NEXT_GESTURE);
      await expect(currentStop(canvasElement)).toBe(2);
    });

    await step('un gesto hacia arriba vuelve a la anterior', async () => {
      wheelOn(main, -100);
      await waitFor(() => expect(currentStop(canvasElement)).toBe(1), { timeout: 3000 });
    });

    await step('Ctrl + rueda y el desplazamiento de lado no navegan', async () => {
      await pause(NEXT_GESTURE);
      const y = window.scrollY;
      await expect(wheelOn(main, 100, { ctrlKey: true }).defaultPrevented).toBe(false);
      await expect(wheelOn(main, 10, { deltaX: 100 }).defaultPrevented).toBe(false);
      await pause(NEXT_GESTURE);
      await expect(window.scrollY).toBe(y);
      await expect(currentStop(canvasElement)).toBe(1);
    });

    await step('la rueda sobre una caja con scroll vertical propio la mueve a ella y no a la charla', async () => {
      const box = document.createElement('div');
      box.style.cssText = 'overflow-y: auto; height: 40px;';
      box.innerHTML = '<div style="height: 400px"></div>';
      main.querySelector('section')!.append(box);
      try {
        await expect(wheelOn(box.firstElementChild!, 100).defaultPrevented).toBe(false);
        await pause(NEXT_GESTURE);
        await expect(currentStop(canvasElement)).toBe(1);
      } finally {
        box.remove();
      }
    });

    await step('con movimiento reducido el salto es instantáneo', async () => {
      const original = window.matchMedia;
      window.matchMedia = (media: string) => {
        const query = original.call(window, media);
        return media.includes('prefers-reduced-motion') ? ({ ...query, media, matches: true } as MediaQueryList) : query;
      };
      try {
        const y = window.scrollY;
        wheelOn(main, 100);
        await expect(window.scrollY).toBeGreaterThan(y);
        await waitFor(() => expect(currentStop(canvasElement)).toBe(2));
      } finally {
        window.matchMedia = original;
      }
    });

    await step('en una parada más alta que la ventana, la rueda pagina dentro como el teclado', async () => {
      const original = window.matchMedia;
      window.matchMedia = (media: string) => {
        const query = original.call(window, media);
        return media.includes('prefers-reduced-motion') ? ({ ...query, media, matches: true } as MediaQueryList) : query;
      };
      // The story's stop 5 ("historia") made twice as tall as the window
      const tall = document.createElement('div');
      tall.style.height = `${window.innerHeight * 2}px`;
      canvasElement.querySelector('#historia [data-slide-stage]')!.append(tall);
      try {
        const marks = canvasElement.querySelectorAll<HTMLButtonElement>(`[aria-label="${DECK_DEFAULTS.indexLabel}"] button`);
        await pause(NEXT_GESTURE);
        marks[5].click();
        await waitFor(() => expect(currentStop(canvasElement)).toBe(5));
        const top = window.scrollY;
        wheelOn(main, 100);
        const paged = window.scrollY;
        await expect(paged).toBeGreaterThan(top);
        await pause(100);
        await expect(currentStop(canvasElement)).toBe(5);
        marks[5].click();
        await expect(window.scrollY).toBe(top);
        await userEvent.keyboard('{ArrowDown}');
        await expect(window.scrollY).toBe(paged);
      } finally {
        tall.remove();
        window.matchMedia = original;
      }
    });
  },
};

export const RuedaSobreScrollPropio: Story = {
  name: 'Rueda sobre scroll propio',
  parameters: {
    docs: {
      description: {
        story:
          'Con `wheel="stops"`, la rueda vertical sobre un `Carousel` navega la charla igual que fuera de él: el carrusel solo se desplaza de lado, con sus puntos o con el gesto de lado del trackpad. Sobre una caja con scroll vertical propio, la rueda la mueve a ella mientras le queda recorrido; al llegar al tope, el siguiente gesto pasa de parada en vez de hacer scroll libre.',
      },
    },
  },
  render: () => (
    <DemoDeck
      wheel="stops"
      extra={
        <Slide id="carrusel">
          <Carousel
            label="Carrusel de ejemplo"
            header={<SectionHeader title="Casos en un carrusel" />}
            itemWidth="60%"
            items={['Primer', 'Segundo', 'Tercer', 'Cuarto'].map((t, i) => (
              <CaseItem key={t} src={canon} title={`${t} caso`} description="Una frase que cuenta de qué iba el caso." href={`#caso-${i + 1}`} />
            ))}
          />
        </Slide>
      }
    />
  ),
  play: async ({ canvasElement, step }) => {
    const main = canvasElement.querySelector<HTMLElement>('main')!;
    window.scrollTo({ top: 0, behavior: 'auto' });
    await waitFor(() => expect(currentStop(canvasElement)).toBe(0));
    wheelOn(main, 100);
    await waitFor(() => expect(currentStop(canvasElement)).toBe(1), { timeout: 3000 });
    const track = canvasElement.querySelector('#carrusel [aria-roledescription="diapositiva"]')!.parentElement!;

    await step('el gesto de lado sobre el carrusel no navega la charla', async () => {
      await pause(NEXT_GESTURE);
      await expect(wheelOn(track, 10, { deltaX: 100 }).defaultPrevented).toBe(false);
      await pause(NEXT_GESTURE);
      await expect(currentStop(canvasElement)).toBe(1);
    });

    await step('la rueda vertical sobre el carrusel pasa a la siguiente parada', async () => {
      await expect(wheelOn(track, 100).defaultPrevented).toBe(true);
      await waitFor(() => expect(currentStop(canvasElement)).toBe(2), { timeout: 3000 });
    });

    await step('en el tope de una caja con scroll propio, la rueda navega la charla', async () => {
      const box = document.createElement('div');
      box.style.cssText = 'overflow-y: auto; height: 40px;';
      box.innerHTML = '<div style="height: 400px"></div>';
      canvasElement.querySelector('#contexto')!.append(box);
      try {
        await pause(NEXT_GESTURE);
        await expect(wheelOn(box.firstElementChild!, -100).defaultPrevented).toBe(true);
        await waitFor(() => expect(currentStop(canvasElement)).toBe(1), { timeout: 3000 });
        await pause(NEXT_GESTURE);
        box.scrollTop = box.scrollHeight;
        await expect(wheelOn(box.firstElementChild!, -100).defaultPrevented).toBe(false);
        await expect(wheelOn(box.firstElementChild!, 100).defaultPrevented).toBe(true);
        await waitFor(() => expect(currentStop(canvasElement)).toBe(2), { timeout: 3000 });
        await pause(NEXT_GESTURE);
      } finally {
        box.remove();
      }
    });
  },
};

export const RuedaLibre: Story = {
  name: 'Rueda libre',
  parameters: {
    docs: {
      description: {
        story: 'Con `wheel="free"`, la rueda hace scroll libre, como una página: no salta de parada ni enciende pasos. El teclado recorre la charla igual que siempre.',
      },
    },
  },
  render: () => <DemoDeck wheel="free" />,
  play: async ({ canvasElement, step }) => {
    const main = canvasElement.querySelector<HTMLElement>('main')!;
    window.scrollTo({ top: 0, behavior: 'auto' });
    await waitFor(() => expect(currentStop(canvasElement)).toBe(0));

    await step('la rueda no salta de parada', async () => {
      await expect(wheelOn(main, 100).defaultPrevented).toBe(false);
      await pause(NEXT_GESTURE);
      await expect(currentStop(canvasElement)).toBe(0);
    });

    await step('el teclado sigue navegando', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await waitFor(() => expect(currentStop(canvasElement)).toBe(1), { timeout: 3000 });
    });
  },
};

const SAVED_KEY = '540:tema:prueba';

export const TemaGuardado: Story = {
  name: 'Tema guardado',
  tags: ['dev', '!autodocs'],
  beforeEach: () => {
    localStorage.setItem(SAVED_KEY, 'claro');
    return () => localStorage.removeItem(SAVED_KEY);
  },
  render: () => <DemoDeck storageKey={SAVED_KEY} />,
  play: async ({ canvasElement, step }) => {
    const deck = canvasElement.querySelector<HTMLElement>('[data-deck]');
    const toggles = () => [...canvasElement.querySelectorAll<HTMLButtonElement>('button[aria-pressed]')];
    await step('se abre en claro y el conmutador lo refleja', async () => {
      await waitFor(() => expect(deck?.dataset.theme).toBe('light'));
      for (const toggle of toggles()) await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    });
    await step('el primer clic pasa a oscuro y lo guarda', async () => {
      const visible = toggles().find((t) => t.offsetParent !== null) ?? toggles()[0];
      await userEvent.click(visible);
      await waitFor(() => expect(deck?.dataset.theme).toBe('dark'));
      await expect(localStorage.getItem(SAVED_KEY)).toBe('oscuro');
    });
  },
};
