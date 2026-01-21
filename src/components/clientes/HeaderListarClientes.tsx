interface IHeaderListarClientesProps {
  TotalAtivo: number;
  TotalInativo: number;
}

export default function HeaderListarClientes({
  TotalAtivo,
  TotalInativo,
}: IHeaderListarClientesProps) {
  return (
    <div className="flex items-center justify-start gap-8">
      <div className="flex flex-col items-start">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">Ativos:</span>
          <span className="text-2xl font-bold text-primary">{TotalAtivo}</span>
        </div>
      </div>

      <div className="flex flex-col items-start">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">Inativos:</span>
          <span className="text-2xl font-bold text-destructive">{TotalInativo}</span>
        </div>
      </div>
    </div>
  );
}
