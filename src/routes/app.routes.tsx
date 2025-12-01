import Register from "@/pages/register/Register";
import { Navigate, Route, Routes } from "react-router-dom";
import SubscriptionPlan from "../pages/plan/SubscriptionPlan";
import RegisterWeb from "@/pages/registerWeb/RegisterWeb";

export default function AppRouter() {
	return (
		<Routes>
			<Route path="/" element={<Navigate to="/register" replace />} />
			<Route path="/register" element={<Register />} />
			<Route path="/meu-plano" element={<SubscriptionPlan />} />
			<Route path="/register-web" element={<RegisterWeb />} />
		</Routes>
		
	);
}