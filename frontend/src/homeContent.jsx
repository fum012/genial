import {
  ShieldCheck, Wrench, Truck, Star, Award, Medal, Heart, Zap, Package, Tag,
  Headphones, Clock, CreditCard, MapPin, Sparkles, ThumbsUp,
} from 'lucide-react';

// Iconos disponibles para las "ventajas" de la home (clave guardada en BD).
export const FEATURE_ICONS = {
  ShieldCheck, Wrench, Truck, Star, Award, Medal, Heart, Zap, Package, Tag,
  Headphones, Clock, CreditCard, MapPin, Sparkles, ThumbsUp,
};
export const FEATURE_ICON_NAMES = Object.keys(FEATURE_ICONS);

// Contenido por defecto (fallback si el backend no responde).
export const HOME_DEFAULTS = {
  hero: {
    badge: 'Authentic Hockey',
    title: 'Todo para tu *hockey patines* y patinaje artístico',
    subtitle:
      'Botas, ruedas, sticks, protecciones y conjuntos de la marca GENIAL y las mejores marcas del sector. Calidad de competición al mejor precio.',
    primaryText: 'Ver Hockey Patines',
    primaryLink: '/categoria/hockey-patines',
    secondaryText: 'Patinaje Artístico',
    secondaryLink: '/categoria/patinaje-artistico',
  },
  features: [
    { icon: 'ShieldCheck', title: 'Calidad de competición', text: 'Material homologado y probado por equipos.' },
    { icon: 'Wrench', title: 'Fabricación propia', text: 'Botas y ruedas GENIAL hechas a medida.' },
    { icon: 'Truck', title: 'Envíos a toda España', text: 'Recibe tu pedido rápido y seguro.' },
    { icon: 'Star', title: 'Asesoramiento experto', text: 'Te ayudamos a elegir tu equipo.' },
  ],
  categoriesTitle: 'Explora por categoría',
  categoriesSubtitle: 'Encuentra rápido lo que buscas.',
  featuredTitle: 'Destacados',
  cta: {
    title: '¿Necesitas asesoramiento para tu equipo?',
    text: 'Configura tu bota a medida o consúltanos cualquier producto del catálogo. Te ayudamos a elegir.',
    buttonText: 'Contactar ahora',
    buttonLink: '/contacto',
  },
};

// Renderiza un texto con *cursiva* en partes marcadas con asteriscos.
export function renderRich(text) {
  if (!text) return null;
  return String(text)
    .split(/(\*[^*]+\*)/g)
    .map((part, i) =>
      part.startsWith('*') && part.endsWith('*') ? (
        <span key={i} className="italic">
          {part.slice(1, -1)}
        </span>
      ) : (
        part
      )
    );
}
