import { ChevronRight } from "lucide-react";
import { getIconComponent } from "./iconMapping";
import type { SocietarioCardProps } from "./types";

const getVariantClasses = (variant: "green" | "yellow" | "red") => {
  switch (variant) {
    case "green":
      return {
        bg: "bg-green-50",
        text: "text-green-600",
        border: "border-green-200 hover:border-green-400",
        iconBg: "bg-green-100",
      };
    case "yellow":
      return {
        bg: "bg-yellow-50",
        text: "text-yellow-600",
        border: "border-yellow-200 hover:border-yellow-400",
        iconBg: "bg-yellow-100",
      };
    case "red":
      return {
        bg: "bg-red-50",
        text: "text-red-600",
        border: "border-red-200 hover:border-red-400",
        iconBg: "bg-red-100",
      };
  }
};

export function DocumentItem({ item, onClick }: SocietarioCardProps) {
  const hasWhatsapp = !!item.whatsappConfig;
  const hasSubItems = item.subItems && item.subItems.length > 0;
  const IconComponent = getIconComponent(item.iconName);
  const variantClasses = getVariantClasses(item.variant);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full mb-3 p-4 ${variantClasses.bg} rounded-lg border ${variantClasses.border} hover:shadow-md transition-all duration-200 text-left group flex items-center justify-between`}
    >
      <div className="flex items-center gap-3">
        <div className={`p-2 ${variantClasses.iconBg} rounded-lg ${variantClasses.text}`}>
          <IconComponent className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-800 group-hover:text-gray-900">{item.title}</h3>
          {hasSubItems && (
            <p className="text-sm text-gray-600 mt-1">
              {item.subItems?.length} opção{item.subItems?.length !== 1 ? "s" : ""} disponível
              {item.subItems?.length !== 1 ? "s" : ""}
            </p>
          )}
          {hasWhatsapp && !hasSubItems && (
            <p className="text-sm text-gray-600 mt-1">Clique para conversar no WhatsApp</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <ChevronRight
          className={`w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-transform ${hasSubItems ? "group-hover:translate-x-1" : ""}`}
        />
      </div>
    </button>
  );
}
