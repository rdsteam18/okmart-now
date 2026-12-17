import type { LucideIcon, LucideProps } from "lucide-react";

export {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Globe,
  Home,
  Info,
  LayoutGrid,
  Loader2,
  LocateFixed,
  MapPin,
  Menu,
  Monitor,
  Moon,
  PackageOpen,
  Palette,
  RefreshCw,
  Search,
  Settings,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Store,
  Sun,
  Tag,
  User,
  X,
} from "lucide-react";

export type { LucideIcon, LucideProps };

export interface IconProps extends LucideProps {
  icon: LucideIcon;
}

export function Icon({ icon: IconComponent, ...props }: IconProps) {
  return <IconComponent aria-hidden="true" {...props} />;
}
