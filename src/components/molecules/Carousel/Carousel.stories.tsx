import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { CaseItem } from '../CaseItem';
import { SectionHeader } from '../SectionHeader';
import { Carousel } from './Carousel';
import { CAROUSEL_CONTROLS, CAROUSEL_DEFAULTS } from './types';
import doc from './_docs/Carousel.md?raw';
import canon from '../../../assets/samples/paisaje-canon-oscuro.webp';
import ventana from '../../../assets/samples/textura-luz-ventana.webp';
import fachada from '../../../assets/samples/textura-fachada-lamas.webp';

const CASOS = [
  <CaseItem key="1" src={canon} title="Primer caso" description="Una frase que cuenta de qué iba el caso." href="#caso-1" />,
  <CaseItem key="2" src={ventana} title="Segundo caso" description="Una frase que cuenta de qué iba este otro." href="#caso-2" />,
  <CaseItem key="3" src={fachada} title="Tercer caso" description="Una frase más, igual de corta." href="#caso-3" />,
  <CaseItem key="4" src={canon} title="Cuarto caso" description="Y una cuarta pieza para que la tira se pase." href="#caso-4" />,
];

const meta = {
  title: 'Moléculas/Carousel',
  component: Carousel,
  tags: ['autodocs', '!dev'],
  parameters: { docs: { description: { component: doc } }, layout: 'padded' },
  args: { items: CASOS, label: 'Casos del portfolio', ...CAROUSEL_DEFAULTS },
  argTypes: {
    items: { control: false, description: 'Las piezas, una por hueco.', table: { type: { summary: 'ReactNode[]' } } },
    label: { control: 'text', description: 'Nombre del carrusel para el lector de pantalla.', table: { type: { summary: 'string' } } },
    controls: {
      control: 'inline-radio',
      options: [...CAROUSEL_CONTROLS],
      description: '`dots` puntos centrados; `row` puntos y flechas en fila; `sides` flechas sobre la tira, sin puntos.',
      table: { type: { summary: CAROUSEL_CONTROLS.join(' | ') }, defaultValue: { summary: CAROUSEL_DEFAULTS.controls } },
    },
    header: { control: false, description: 'Cabecera encima de la tira. Con ella, los mandos suben a su fila.', table: { type: { summary: 'ReactNode' } } },
    itemWidth: { control: 'text', description: 'Ancho de cada hueco, en CSS. Por defecto media retícula desde 600 px.', table: { type: { summary: 'string' } } },
    autoplay: { control: 'number', description: 'Milisegundos entre avances. Apagado por defecto.', table: { type: { summary: 'number' } } },
    itemLabel: { control: 'text', table: { defaultValue: { summary: CAROUSEL_DEFAULTS.itemLabel } } },
    className: { control: false, table: { disable: true } },
  },
} satisfies Meta<typeof Carousel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = { tags: ['dev'] };

export const Puntos: Story = {
  parameters: { docs: { description: { story: 'El de serie: los puntos centrados debajo, sin flechas. Pulsa un punto o arrastra la tira.' } } },
  args: { controls: 'dots' },
};

export const Fila: Story = {
  parameters: { docs: { description: { story: 'Puntos y flechas en una fila: los puntos ocupan lo que sobra y las flechas van al final.' } } },
  args: { controls: 'row' },
};

export const Lados: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Las flechas superpuestas a la tira, una a cada lado, y sin puntos: ahí son el único mando. Es lo que usan los casos de Portfolio y el muro de Equipo.',
      },
    },
  },
  args: { controls: 'sides' },
};

export const ConCabecera: Story = {
  name: 'Con cabecera',
  parameters: { docs: { description: { story: 'La tira cuelga de un título y los mandos suben a su fila. Con cabecera no hay puntos solos: al lado de un título compiten con él.' } } },
  args: { controls: 'row', header: <SectionHeader title="Título de la tira" description="Una entradilla corta." /> },
};

const SEIS = [
  ...CASOS,
  <CaseItem key="5" src={ventana} title="Quinto caso" description="Otra pieza más en la tira." href="#caso-5" />,
  <CaseItem key="6" src={fachada} title="Sexto caso" description="Y la última, para que sobren." href="#caso-6" />,
];

const testOnly = { tags: ['!autodocs'], args: { items: SEIS, controls: 'row' } } satisfies Story;

const trackOf = (canvasElement: HTMLElement) => canvasElement.querySelector<HTMLElement>('[aria-roledescription="diapositiva"]')!.parentElement!;
const dotsOf = (canvasElement: HTMLElement) => within(canvasElement).queryAllByRole('button', { name: /^Página \d+ de \d+$/ });
const currentDot = (canvasElement: HTMLElement) => dotsOf(canvasElement).findIndex((dot) => dot.getAttribute('aria-current') === 'true') + 1;
const end = (track: HTMLElement) => track.scrollWidth - track.clientWidth;
const reaches = (track: HTMLElement, left: number) => waitFor(() => expect(Math.abs(track.scrollLeft - left)).toBeLessThan(1), { timeout: 3000 });

export const PaginasConVariasPorVista: Story = {
  ...testOnly,
  name: 'Páginas con varias por vista',
  globals: { viewport: { value: 'desktop' } },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const track = trackOf(canvasElement);
    const next = canvas.getByRole('button', { name: 'Siguiente' });
    const prev = canvas.getByRole('button', { name: 'Anterior' });

    await step('6 tarjetas de 2 en 2: 5 puntos', () => waitFor(() => expect(dotsOf(canvasElement)).toHaveLength(5)));

    await step('cada tarjeta se nombra por su posición entre todas', () => {
      const names = [...track.children].map((slot) => slot.getAttribute('aria-label'));
      expect(names).toEqual(['1 de 6', '2 de 6', '3 de 6', '4 de 6', '5 de 6', '6 de 6']);
    });

    await step('cada punto lleva a una vista distinta y queda marcado', async () => {
      const slots = [...track.children] as HTMLElement[];
      const expected = [0, 1, 2, 3, 4].map((i) => Math.min(slots[i].offsetLeft - slots[0].offsetLeft, end(track)));
      expect(new Set(expected.map(Math.round)).size).toBe(5);
      for (let page = 5; page >= 1; page--) {
        await userEvent.click(dotsOf(canvasElement)[page - 1]);
        await reaches(track, expected[page - 1]);
        expect(currentDot(canvasElement)).toBe(page);
      }
    });

    await step('la flecha da la vuelta del final al principio sin pasos muertos', async () => {
      await userEvent.click(prev);
      await reaches(track, end(track));
      expect(currentDot(canvasElement)).toBe(5);
      await userEvent.click(next);
      await reaches(track, 0);
      expect(currentDot(canvasElement)).toBe(1);
    });

    await step('al desplazar a mano, el punto sigue a la vista', async () => {
      const second = (track.children[1] as HTMLElement).offsetLeft - (track.children[0] as HTMLElement).offsetLeft;
      track.scrollTo({ left: second, behavior: 'instant' });
      await reaches(track, second);
      await waitFor(() => expect(currentDot(canvasElement)).toBe(2));
      track.scrollTo({ left: end(track), behavior: 'instant' });
      await reaches(track, end(track));
      await waitFor(() => expect(currentDot(canvasElement)).toBe(5));
    });
  },
};

export const PaginasEnMovil: Story = {
  ...testOnly,
  name: 'Páginas en móvil',
  globals: { viewport: { value: 'mobile' } },
  play: async ({ canvasElement, step }) => {
    await step('1 por vista: un punto por tarjeta', () => waitFor(() => expect(dotsOf(canvasElement)).toHaveLength(6)));
  },
};

export const PaginasAlCambiarElAncho: Story = {
  ...testOnly,
  name: 'Páginas al cambiar el ancho',
  args: { items: SEIS, controls: 'row', itemWidth: '320px' },
  globals: { viewport: { value: 'desktop' } },
  play: async ({ canvasElement, step }) => {
    const carousel = canvasElement.querySelector<HTMLElement>('[aria-roledescription="carrusel"]')!;
    const wide = await waitFor(() => {
      const n = dotsOf(canvasElement).length;
      expect(n).toBeGreaterThan(1);
      return n;
    });
    await step('con la tira estrecha caben menos y hay más puntos', async () => {
      carousel.style.width = '400px';
      await waitFor(() => expect(dotsOf(canvasElement)).toHaveLength(6));
      expect(wide).toBeLessThan(6);
    });
    await step('al volver al ancho, vuelven los de antes', async () => {
      carousel.style.width = '';
      await waitFor(() => expect(dotsOf(canvasElement)).toHaveLength(wide));
    });
  },
};

export const AutoplayDaLaVuelta: Story = {
  ...testOnly,
  name: 'Autoplay da la vuelta',
  args: { items: SEIS, controls: 'dots', autoplay: 400 },
  globals: { viewport: { value: 'desktop' } },
  play: async ({ canvasElement, step }) => {
    const carousel = canvasElement.querySelector<HTMLElement>('[aria-roledescription="carrusel"]')!;
    await userEvent.unhover(carousel);
    carousel.style.pointerEvents = 'none';
    (document.activeElement as HTMLElement | null)?.blur();
    await step('recorre las 5 páginas y vuelve a la primera sin pararse al final', async () => {
      await waitFor(() => expect(dotsOf(canvasElement)).toHaveLength(5));
      await waitFor(() => expect(currentDot(canvasElement)).toBe(5), { timeout: 4000 });
      await waitFor(() => expect(currentDot(canvasElement)).toBe(1), { timeout: 1500 });
    });
  },
};
