import { ChevronRight } from "lucide-react";
import { getIconComponent } from "./iconMapping";
import type { SocietarioCardProps } from "./types";

const getCardGradient = (variant: "green" | "yellow" | "red") => {
  switch (variant) {
    case "green":
      return "from-green-50 to-emerald-50 border-green-100 hover:border-green-300";
    case "yellow":
      return "from-yellow-50 to-amber-50 border-yellow-100 hover:border-yellow-300";
    case "red":
      return "from-red-50 to-pink-50 border-red-100 hover:border-red-300";
  }
};

export function SocietarioCard({ item, onClick }: SocietarioCardProps) {
  const IconComponent = getIconComponent(item.iconName);
  const gradientClass = getCardGradient(item.variant);
  const hasSubItems = item.subItems && item.subItems.length > 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full mb-6 p-6 bg-gradient-to-br ${gradientClass} rounded-xl border hover:shadow-lg transition-all duration-300 text-left group`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white rounded-lg shadow-sm border border-gray-100">
            <IconComponent className="w-7 h-7 text-gray-700" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 group-hover:text-gray-800">
              {item.title}
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {hasSubItems
                ? `${item.subItems?.length} opções disponíveis`
                : "Clique para acessar o serviço"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ChevronRight className="w-5 h-5 text-gray-500 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </button>
  );
}
