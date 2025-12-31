import { useRouterState } from "@tanstack/react-router";
import { useMemo } from "react";
import { CompanySwitchFlow } from "./CompanySwitchFlow";
import { OpenCompanyFlow } from "./OpenCompanyFlow";

export default function CompanyFlow() {
  const { location } = useRouterState();
  const search = location.search;
  const flow = useMemo(() => {
    const params = new URLSearchParams(search);
    return params.get("flow") ?? "abrir-empresa";
  }, [search]);

  if (flow === "trocar-contador") {
    return <CompanySwitchFlow />;
  }

  return <OpenCompanyFlow />;
}
