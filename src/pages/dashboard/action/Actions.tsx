import { FileDigit, Receipt } from "lucide-react";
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
        // Adicione mais ações aqui facilmente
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