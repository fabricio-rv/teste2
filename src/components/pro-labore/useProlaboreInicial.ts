import { useCallback, useEffect, useState } from "react";
import { GetUserCompanyService } from "@/services/api/nota-fiscal/get-user-company.service";

export function useProlaborenIcial() {
  const [temsocio, setTemSocio] = useState(false);
  const empresaService = new GetUserCompanyService();

  const fetchData = useCallback(async () => {
    try {
      const empresaResponse = await empresaService.exec();
      setTemSocio(empresaResponse.numeroSociosProlabore > 0);
    } catch (err) {
      console.error("Erro ao buscar dados do pró-labore:", err);
    }
  }, [empresaService.exec]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    temsocio,
  };
}
