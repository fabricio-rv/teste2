import { Calculator } from "lucide-react";
import { useState } from "react";
import { DocumentItem } from "@/components/societario/DocumentItem";
import { Header } from "@/components/societario/Header";
import { SectionHeader } from "@/components/societario/SectionHeader";
import { SocietarioCard } from "@/components/societario/SocietarioCard";
import { SocietarioModal } from "@/components/societario/SocietarioModal";
import { societarioData } from "@/components/societario/societarioData";
import type { SocietarioItem } from "@/components/societario/types";
import { whatsappService } from "@/services/api/societario/whatsappService";

export default function SocietarioPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<SocietarioItem | null>(null);

  const cardItems = societarioData.filter((item) => item.type === "card");
  const listItems = societarioData.filter((item) => item.type !== "card");

  const handleItemPress = async (item: SocietarioItem) => {
    if (item.whatsappConfig) {
      await whatsappService.sendMessage({
        phoneNumber: item.whatsappConfig.phoneNumber,
        defaultMessage:
          item.whatsappConfig.defaultMessage || `Olá, gostaria de informações sobre: ${item.title}`,
      });
      return;
    }

    if (item.subItems && item.subItems.length > 0) {
      setSelectedItem(item);
      setModalOpen(true);
    } else {
      // console.log("Ação para item simples:", item.title);
    }
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedItem(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/5 via-background to-background">
      <div className="container mx-auto px-4 py-8 space-y-8">
        <Header />

        <div className="bg-card rounded-xl border shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-6 border-b">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/20">
                <Calculator className="h-10 w-10 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">Societário</h1>
                <p className="text-muted-foreground mt-1">Assuntos em geral da empresa</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="mb-8">
              {cardItems.map((item) => (
                <SocietarioCard key={item.id} item={item} onClick={() => handleItemPress(item)} />
              ))}
            </div>

            <div className="space-y-6">
              {listItems.map((item) =>
                item.type === "header" ? (
                  <SectionHeader key={item.id} title={item.title} />
                ) : (
                  <DocumentItem key={item.id} item={item} onClick={() => handleItemPress(item)} />
                ),
              )}
            </div>
          </div>
        </div>
      </div>

      <SocietarioModal isOpen={modalOpen} onClose={closeModal} item={selectedItem} />
    </div>
  );
}
