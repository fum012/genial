// Configuración general por defecto (fallback en el cliente).
export const SITE_DEFAULTS = {
  brandName: 'GENIAL Solutions',
  logoDark: '/logo-genial-dark.png',
  logoLight: '/logo-genial-light.png',
  logoHeight: 80,
  topbar: 'Distribuciones Deportivas · Hockey Patines y Patinaje Artístico',
  contact: {
    email: 'info@genialsolutions.net',
    phone: '',
    whatsapp: '',
    location: 'España · Envíos a toda la península',
  },
  footer: {
    description:
      'Distribuciones Deportivas. Especialistas en hockey sobre patines y patinaje artístico. Fabricación propia de la marca GENIAL.',
  },
  social: {
    instagram: '',
    facebook: '',
    youtube: '',
    twitter: '',
  },
};

// Mezcla profunda sencilla (1 nivel de anidación) con los valores por defecto.
export function mergeSite(data) {
  if (!data || !Object.keys(data).length) return SITE_DEFAULTS;
  return {
    ...SITE_DEFAULTS,
    ...data,
    contact: { ...SITE_DEFAULTS.contact, ...(data.contact || {}) },
    footer: { ...SITE_DEFAULTS.footer, ...(data.footer || {}) },
    social: { ...SITE_DEFAULTS.social, ...(data.social || {}) },
  };
}
