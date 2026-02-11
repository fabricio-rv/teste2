import { FileDigit, Landmark, Receipt, Users } from "lucide-react";
import { ActionButton } from "./ActionButton";

interface DashboardActionProps {
  onNavigate: (path: string) => void;
}

export function DashboardActions({ onNavigate }: DashboardActionProps) {
  const actions = [
    {
      id: "emitir-nf",
      icon: FileDigit,
      title: "Emitir N.F.",
      description: "Emita uma nova nota fiscal",
      path: "/nota-fiscal/emitir",
    },
    {
      id: "consulta-nf-boleto",
      icon: Receipt,
      title: "Consulta N.F. e Boleto",
      description: "Consulte notas fiscais e boletos",
      path: "/consulta-nf-boleto",
    },
    {
      id: "impostos",
      icon: Landmark,
      title: "Impostos",
      description: "Consulte os seus impostos",
      path: "/impostos",
    },
    {
      id: "clientes",
      icon: Users,
      title: "Clientes",
      description: "Vizualise ou cadastre clientes",
      path: "/clientes/todosClientes",
    },
    {
      id: "pró-labore",
      icon: Users,
      title: "Pró-labore",
      description: "Vizualise, cadastre, altere e emita",
      path: "/pro-labore/inicial",
    },
    {
      id: "societário",
      icon: Users,
      title: "Societário",
      description: "Assuntos em geral",
      path: "/societario/geral",
    },
    {
      id: "obrigações",
      icon: Users,
      title: "Obrigações",
      description: "Documentos e outros dados",
      path: "/obrigacao",
    },
  ];

  return (
    <>
      {actions.map((action) => (
        <ActionButton
          key={action.id}
          icon={action.icon}
          title={action.title}
          description={action.description}
          onClick={() => onNavigate(action.path)}
          variant="outline"
          className="min-w-[250px] flex-1"
        />
      ))}
    </>
  );
}
