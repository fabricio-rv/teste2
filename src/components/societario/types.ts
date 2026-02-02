// export interface SocietarioCardProps {
//   item: SocietarioItem;
//   onClick: () => void;
// }

// export interface SectionHeaderProps {
//   title: string;
// }

// export interface WhatsAppConfig {
//   phoneNumber: string;
//   defaultMessage?: string;
// }

// export interface SubItem {
//   id: string;
//   title: string;
//   iconName?: string;
//   whatsappConfig?: WhatsAppConfig;
// }

// export interface SocietarioItem {
//   id: string;
//   type: "header" | "item" | "card";
//   title: string;
//   iconName: string;
//   variant: "green" | "yellow" | "red";
//   subItems?: SubItem[];
//   whatsappConfig?: WhatsAppConfig;
// }

// components/societario/types.ts

export interface WhatsAppConfig {
  phoneNumber: string;
  defaultMessage?: string;
}

export interface SubItem {
  id: string;
  title: string;
  iconName?: string;
  whatsappConfig?: WhatsAppConfig;
}

export interface SocietarioItem {
  id: string;
  type: "header" | "item" | "card";
  title: string;
  iconName: string;
  variant: "green" | "yellow" | "red";
  subItems?: SubItem[];
  whatsappConfig?: WhatsAppConfig;
}

export interface SocietarioCardProps {
  item: SocietarioItem;
  onClick: () => void;
}

export interface SectionHeaderProps {
  title: string;
}

export interface SocietarioModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: SocietarioItem | null;
}
