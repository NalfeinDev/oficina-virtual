import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import {
  Banknote,
  Calendar,
  Flower2,
  Heart,
  LibraryBig,
  type LucideIcon,
  MessageCircle,
  Palette,
  PawPrint,
  Star,
} from 'lucide-react';

export const ICONOS_DE_DEPARTAMENTOS = {
  coordinacion: Star,
  salud: Flower2,
  estudios: LibraryBig,
  correo: Heart,
  gestiones: MessageCircle,
  hogar: Calendar,
  gastos: Banknote,
  creativos: Palette,
  mascota: PawPrint,
} as const satisfies Record<Departamento, LucideIcon>;
