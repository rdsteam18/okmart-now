import type { LucideIcon, LucideProps } from "lucide-react";

export {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Eye,
  EyeOff,
  Globe,
  Heart,
  Home,
  Info,
  LayoutGrid,
  Loader2,
  LocateFixed,
  Lock,
  MapPin,
  Maximize2,
  Menu,
  Minus,
  Monitor,
  Moon,
  PackageOpen,
  Palette,
  Pause,
  Play,
  Plus,
  QrCode,
  RefreshCw,
  RotateCcw,
  Scale,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Store,
  Sun,
  Tag,
  Trash2,
  Truck,
  User,
  Wallet,
  X,
} from "lucide-react";

export type { LucideIcon, LucideProps };

export interface IconProps extends LucideProps {
  icon: LucideIcon;
}

export function Icon({ icon: IconComponent, ...props }: IconProps) {
  return <IconComponent aria-hidden="true" {...props} />;
}
