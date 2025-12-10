import { Route, Routes } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import CompanyFlow from "@/pages/company/CompanyFlow";
import Dashboard from "@/pages/dashboard/Dashboard";
import FirstAccess from "@/pages/first-access/FirstAccess";
import LandingPage from "@/pages/LandingPage";
import Login from "@/pages/login/Login";
import Register from "@/pages/register/Register";
import RegisterWeb from "@/pages/registerWeb/RegisterWeb";
import ActivationPendingStatus from "@/pages/status/ActivationPendingStatus";
import DocumentationStatus from "@/pages/status/DocumentationStatus";
import PaymentPendingStatus from "@/pages/status/PaymentPendingStatus";
import SubscriptionCancelledStatus from "@/pages/status/SubscriptionCancelledStatus";
import SubscriptionPlan from "../pages/plan/SubscriptionPlan";
import LoginDelete from "@/pages/login-delete/Login";
import FormularioExclusao from "@/pages/formulario-delete/Formulario";

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      {/* Fluxo de abertura de conta não usa o layout com sidebar */}
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/primeiro-acesso" element={<FirstAccess />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/company" element={<CompanyFlow />} />
      <Route path="/status/pagamento-pendente" element={<PaymentPendingStatus />} />
      <Route path="/status/documentacao" element={<DocumentationStatus />} />
      <Route path="/status/assinatura-cancelada" element={<SubscriptionCancelledStatus />} />
      <Route path="/status/ativacao" element={<ActivationPendingStatus />} />
      <Route path="/solicitar-exclusao" element={<LoginDelete />} />
      <Route path="/formulario-exclusao" element={<FormularioExclusao />} />

      <Route element={<AppLayout />}>
        <Route path="/meu-plano" element={<SubscriptionPlan />} />
        <Route path="/register-web" element={<RegisterWeb />} />
        {/* Add more app routes here */}
        

      </Route>
    </Routes>
  );
}
