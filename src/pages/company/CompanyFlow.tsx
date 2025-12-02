import { useMemo } from "react";
import { useLocation } from "react-router-dom";
import { CompanySwitchFlow } from "./CompanySwitchFlow";
import { OpenCompanyFlow } from "./OpenCompanyFlow";

export default function CompanyFlow() {
  const { search } = useLocation();
  const flow = useMemo(() => new URLSearchParams(search).get("flow") ?? "abrir-empresa", [search]);

  if (flow === "trocar-contador") {
    return <CompanySwitchFlow />;
  }

  return <OpenCompanyFlow />;
}
