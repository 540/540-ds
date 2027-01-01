import './src/styles/global.css';

import i18n, { type Resource } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { renderAnnotations } from './.storybook/renderAnnotations';

export const translations: Resource = { es: { translation: {} } };

export function setupI18n(resources: Resource): void {
  void i18n.use(initReactI18next).init({ resources, lng: 'es', fallbackLng: 'es', interpolation: { escapeValue: false } });
}

// The same decorators as Storybook: they set data-theme and data-scale on <html> from the story globals.
export const decorators = renderAnnotations.decorators;

// The theme and scale switchers, shown in Redy's top bar like Storybook's toolbar.
export const globalTypes = renderAnnotations.globalTypes;
export const initialGlobals = renderAnnotations.initialGlobals;
