import { Navigate, Route, Routes } from "react-router-dom";
import SubscriptionPlan from "../pages/plan/SubscriptionPlan";
import Register from "@/pages/register/Resgister";

export default function AppRouter() {
	return (
		<Routes>
			<Route path="/" element={<Navigate to="/register" replace />} />
			<Route path="/register" element={<Register />} />
			<Route path="/meu-plano" element={<SubscriptionPlan />} />
		</Routes>
		
	);
}