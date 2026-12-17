import type { LucideIcon, LucideProps } from "lucide-react";

export {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Menu,
  Monitor,
  Moon,
  PackageOpen,
  Palette,
  RefreshCw,
  Search,
  Settings,
  ShoppingBag,
  SlidersHorizontal,
  Sun,
  X,
} from "lucide-react";

export type { LucideIcon, LucideProps };

export interface IconProps extends LucideProps {
  icon: LucideIcon;
}

export function Icon({ icon: IconComponent, ...props }: IconProps) {
  return <IconComponent aria-hidden="true" {...props} />;
}
