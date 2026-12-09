import './src/styles/global.css';

import i18n, { type Resource } from 'i18next';
import { initReactI18next } from 'react-i18next';

export const translations: Resource = { es: { translation: {} } };

export function setupI18n(resources: Resource): void {
  void i18n.use(initReactI18next).init({ resources, lng: 'es', fallbackLng: 'es', interpolation: { escapeValue: false } });
}

export const decorators = [];
