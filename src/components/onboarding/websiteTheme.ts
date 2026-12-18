import type { WebsiteColorTheme, WebsiteFontTheme } from '../../context/AppContext';

export interface WebsiteThemePalette {
  id: WebsiteColorTheme;
  label: string;
  hex: string;
  softHex: string;
  eventGradient: string;
}

export const WEBSITE_COLOR_THEMES: Record<WebsiteColorTheme, WebsiteThemePalette> = {
  purple: {
    id: 'purple',
    label: 'Purple',
    hex: '#592EFF',
    softHex: 'rgba(89, 46, 255, 0.14)',
    eventGradient: 'linear-gradient(135deg, #592EFF 0%, #1F192F 80%)',
  },
  charcoal: {
    id: 'charcoal',
    label: 'Charcoal',
    hex: '#000100',
    softHex: 'rgba(0, 1, 0, 0.10)',
    eventGradient: 'linear-gradient(135deg, #2D2D34 0%, #0A0A0D 85%)',
  },
  orange: {
    id: 'orange',
    label: 'Orange',
    hex: '#FF4D00',
    softHex: 'rgba(255, 77, 0, 0.14)',
    eventGradient: 'linear-gradient(135deg, #FF4D00 0%, #3A1508 85%)',
  },
  red: {
    id: 'red',
    label: 'Red',
    hex: '#E9281F',
    softHex: 'rgba(233, 40, 31, 0.14)',
    eventGradient: 'linear-gradient(135deg, #E9281F 0%, #380D0B 85%)',
  },
};

export const WEBSITE_FONT_FAMILIES: Record<WebsiteFontTheme, string> = {
  Geist: "'Geist', -apple-system, BlinkMacSystemFont, sans-serif",
  Figtree: "'Figtree', -apple-system, BlinkMacSystemFont, sans-serif",
  'DM Sans': "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
  Urbanist: "'Urbanist', -apple-system, BlinkMacSystemFont, sans-serif",
};
