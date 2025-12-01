import { Route, Routes } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import LandingPage from "@/pages/LandingPage";
import Register from "@/pages/register/Register";
import RegisterWeb from "@/pages/registerWeb/RegisterWeb";
import SubscriptionPlan from "../pages/plan/SubscriptionPlan";

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route element={<AppLayout />}>
        <Route path="/register" element={<Register />} />
        <Route path="/meu-plano" element={<SubscriptionPlan />} />
        <Route path="/register-web" element={<RegisterWeb />} />
        {/* Add more app routes here */}
      </Route>
    </Routes>
  );
}
