import {
  Archive,
  ArrowUpCircle,
  Building,
  CheckCircle,
  DollarSign,
  Edit3,
  File,
  FileText,
  FolderOpen,
  Globe,
  HelpCircle,
  List,
  type LucideIcon,
  Map as MapIcon,
  MapPin,
  Newspaper,
  PlusCircle,
  Store,
  TrendingUp,
  UploadCloud,
  UserPlus,
  Users,
} from "lucide-react";

export const iconMapping: Record<string, LucideIcon> = {
  "newspaper-outline": Newspaper,
  "business-outline": Building,
  "document-text-outline": FileText,
  "storefront-outline": Store,
  "location-outline": MapPin,
  "pencil-outline": Edit3,
  "list-outline": List,
  "cash-outline": DollarSign,
  "document-attach-outline": File,
  "person-add-outline": UserPlus,
  "swap-horizontal-outline": Users,
  "arrow-up-circle-outline": ArrowUpCircle,
  "trending-up-outline": TrendingUp,
  "archive-outline": Archive,
  "folder-open-outline": FolderOpen,
  "earth-outline": Globe,
  "map-outline": MapIcon,
  "checkmark-circle-outline": CheckCircle,
  "add-circle-outline": PlusCircle,
  "cloud-upload-outline": UploadCloud,
  help: HelpCircle,

  default: FileText,
};

export function getIconComponent(iconName: string): LucideIcon {
  return iconMapping[iconName] || iconMapping.default;
}
