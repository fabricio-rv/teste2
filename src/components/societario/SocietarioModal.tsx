// import { MessageCircle, X } from "lucide-react";
// import React from "react";
// import { whatsappService } from "@/services/api/societario/whatsappService";
// import { getIconComponent } from "./iconMapping";
// import type { SocietarioItem, SubItem } from "./types";

// interface SocietarioModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   item: SocietarioItem | null;
// }

// export function SocietarioModal({ isOpen, onClose, item }: SocietarioModalProps) {
//   if (!isOpen || !item) return null;

//   const handleSubItemClick = async (subItem: SubItem) => {
//     if (subItem.whatsappConfig) {
//       await whatsappService.sendMessage({
//         phoneNumber: subItem.whatsappConfig.phoneNumber,
//         defaultMessage:
//           subItem.whatsappConfig.defaultMessage ||
//           `Olá, gostaria de informações sobre: ${subItem.title}`,
//       });
//       return;
//     }

//     console.log("Ação para subitem:", subItem.title);
//     onClose();
//   };

//   return (
//     <>
//       <button
//         type="button"
//         className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 transition-opacity duration-300 cursor-pointer border-none p-0 m-0 w-full h-full"
//         onClick={onClose}
//         aria-label="Fechar modal"
//         style={{
//           backgroundColor: "transparent",
//           outline: "none",
//           appearance: "none",
//           WebkitAppearance: "none",
//           MozAppearance: "none",
//         }}
//       >
//         <span className="sr-only">Fechar modal</span>
//       </button>

//       <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
//         <div
//           className="bg-card rounded-xl border shadow-2xl w-full max-w-md max-h-[80vh] overflow-hidden animate-in fade-in zoom-in-95 duration-300 pointer-events-auto"
//           onClick={(e) => e.stopPropagation()}
//         >
//           <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-6 border-b flex items-center justify-between">
//             <div className="flex items-center gap-3">
//               <div className="p-2 rounded-lg bg-primary/20">
//                 {item.iconName && (
//                   <div className="w-6 h-6">
//                     {React.createElement(getIconComponent(item.iconName), {
//                       className: "h-6 w-6 text-primary",
//                     })}
//                   </div>
//                 )}
//               </div>
//               <div>
//                 <h2 className="text-xl font-bold text-foreground">{item.title}</h2>
//                 <p className="text-sm text-muted-foreground mt-1">Selecione uma opção</p>
//               </div>
//             </div>
//             <button
//               type="button"
//               onClick={onClose}
//               className="p-2 hover:bg-black/5 rounded-lg transition-colors"
//             >
//               <X className="w-5 h-5 text-muted-foreground" />
//             </button>
//           </div>

//           <div className="p-6 overflow-y-auto max-h-[60vh]">
//             {item.subItems && item.subItems.length > 0 ? (
//               <div className="space-y-3">
//                 {item.subItems.map((subItem) => {
//                   const IconComponent = getIconComponent(
//                     subItem.iconName || "document-text-outline",
//                   );
//                   const hasWhatsapp = !!subItem.whatsappConfig;

//                   return (
//                     <button
//                       type="button"
//                       key={subItem.id}
//                       onClick={() => handleSubItemClick(subItem)}
//                       className="w-full p-4 bg-secondary/10 hover:bg-secondary/20 rounded-lg border border-border hover:border-primary/30 transition-all duration-200 text-left group flex items-center justify-between"
//                     >
//                       <div className="flex items-center gap-3">
//                         <div
//                           className={`p-2 rounded-lg ${hasWhatsapp ? "bg-green-50 text-green-600" : "bg-primary/10 text-primary"}`}
//                         >
//                           <IconComponent className="w-5 h-5" />
//                         </div>
//                         <div>
//                           <h3 className="font-semibold text-foreground group-hover:text-primary">
//                             {subItem.title}
//                           </h3>
//                           {hasWhatsapp && (
//                             <p className="text-sm text-muted-foreground mt-1">
//                               Conversar no WhatsApp
//                             </p>
//                           )}
//                         </div>
//                       </div>

//                       <div className="flex items-center gap-2">
//                         {hasWhatsapp && (
//                           <div className="p-1 bg-green-50 rounded-full">
//                             <MessageCircle className="w-4 h-4 text-green-600" />
//                           </div>
//                         )}
//                         <div className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity">
//                           <div className="w-2 h-2 bg-primary rounded-full" />
//                         </div>
//                       </div>
//                     </button>
//                   );
//                 })}
//               </div>
//             ) : (
//               <div className="text-center py-8">
//                 <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
//                   <MessageCircle className="w-8 h-8 text-muted-foreground" />
//                 </div>
//                 <h3 className="text-lg font-medium text-foreground mb-2">Opções disponíveis</h3>
//                 <p className="text-muted-foreground mb-4">Este item não possui opções internas.</p>
//                 <button
//                   type="button"
//                   onClick={() => {
//                     if (item.whatsappConfig) {
//                       whatsappService.sendMessage({
//                         phoneNumber: item.whatsappConfig.phoneNumber,
//                         defaultMessage:
//                           item.whatsappConfig.defaultMessage ||
//                           `Olá, gostaria de informações sobre: ${item.title}`,
//                       });
//                     }
//                     onClose();
//                   }}
//                   className="px-4 py-2 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors"
//                 >
//                   {item.whatsappConfig ? "Abrir WhatsApp" : "Fechar"}
//                 </button>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }

import { MessageCircle, X } from "lucide-react";
import React from "react";
import { whatsappService } from "@/services/api/societario/whatsappService";
import { getIconComponent } from "./iconMapping";
import type { SocietarioItem, SubItem } from "./types";

interface SocietarioModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: SocietarioItem | null;
}

export function SocietarioModal({ isOpen, onClose, item }: SocietarioModalProps) {
  if (!isOpen || !item) return null;

  const handleSubItemClick = async (subItem: SubItem) => {
    if (subItem.whatsappConfig) {
      await whatsappService.sendMessage({
        phoneNumber: subItem.whatsappConfig.phoneNumber,
        defaultMessage:
          subItem.whatsappConfig.defaultMessage ||
          `Olá, gostaria de informações sobre: ${subItem.title}`,
      });
      return;
    }

    //  console.log("Ação para subitem:", subItem.title);
    onClose();
  };

  return (
    <>
      <button
        type="button"
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 transition-opacity duration-300 cursor-pointer border-none p-0 m-0 w-full h-full"
        onClick={onClose}
        aria-label="Fechar modal"
        style={{
          backgroundColor: "transparent",
          outline: "none",
          appearance: "none",
          WebkitAppearance: "none",
          MozAppearance: "none",
        }}
      >
        <span className="sr-only">Fechar modal</span>
      </button>

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="bg-card rounded-xl border shadow-2xl w-full max-w-md max-h-[80vh] overflow-hidden animate-in fade-in zoom-in-95 duration-300 pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            // Adiciona suporte a teclado
            if (e.key === "Enter" || e.key === " ") {
              e.stopPropagation();
            }
          }}
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-6 border-b flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/20">
                {item.iconName && (
                  <div className="w-6 h-6">
                    {React.createElement(getIconComponent(item.iconName), {
                      className: "h-6 w-6 text-primary",
                    })}
                  </div>
                )}
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">{item.title}</h2>
                <p className="text-sm text-muted-foreground mt-1">Selecione uma opção</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 hover:bg-black/5 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>

          <div className="p-6 overflow-y-auto max-h-[60vh]">
            {item.subItems && item.subItems.length > 0 ? (
              <div className="space-y-3">
                {item.subItems.map((subItem) => {
                  const IconComponent = getIconComponent(
                    subItem.iconName || "document-text-outline",
                  );
                  const hasWhatsapp = !!subItem.whatsappConfig;

                  return (
                    <button
                      type="button"
                      key={subItem.id}
                      onClick={() => handleSubItemClick(subItem)}
                      className="w-full p-4 bg-secondary/10 hover:bg-secondary/20 rounded-lg border border-border hover:border-primary/30 transition-all duration-200 text-left group flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`p-2 rounded-lg ${hasWhatsapp ? "bg-green-50 text-green-600" : "bg-primary/10 text-primary"}`}
                        >
                          <IconComponent className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-foreground group-hover:text-primary">
                            {subItem.title}
                          </h3>
                          {hasWhatsapp && (
                            <p className="text-sm text-muted-foreground mt-1">
                              Conversar no WhatsApp
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {hasWhatsapp && (
                          <div className="p-1 bg-green-50 rounded-full">
                            <MessageCircle className="w-4 h-4 text-green-600" />
                          </div>
                        )}
                        <div className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="w-2 h-2 bg-primary rounded-full" />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                  <MessageCircle className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium text-foreground mb-2">Opções disponíveis</h3>
                <p className="text-muted-foreground mb-4">Este item não possui opções internas.</p>
                <button
                  type="button"
                  onClick={() => {
                    if (item.whatsappConfig) {
                      whatsappService.sendMessage({
                        phoneNumber: item.whatsappConfig.phoneNumber,
                        defaultMessage:
                          item.whatsappConfig.defaultMessage ||
                          `Olá, gostaria de informações sobre: ${item.title}`,
                      });
                    }
                    onClose();
                  }}
                  className="px-4 py-2 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors"
                >
                  {item.whatsappConfig ? "Abrir WhatsApp" : "Fechar"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
