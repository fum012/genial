import {
  Shield,
  Sparkles,
  Package,
  ShoppingBag,
  Disc,
  CircleDot,
  Shirt,
  HardHat,
  Footprints,
  Zap,
  Box,
} from 'lucide-react';

// Mapea el nombre de icono guardado en la categoría a un icono de lucide.
const MAP = {
  shield: Shield,
  sparkles: Sparkles,
  boot: Footprints,
  skate: Disc,
  wheel: CircleDot,
  stick: Zap,
  helmet: HardHat,
  shirt: Shirt,
  bag: ShoppingBag,
  box: Box,
  package: Package,
};

export default function CategoryIcon({ name, ...props }) {
  const Icon = MAP[name] || Package;
  return <Icon {...props} />;
}
