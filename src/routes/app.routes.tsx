import Register from "../pages/Register";
// import SubscriptionPlan from "../pages/SubscriptionPlan"; // Importe sua tela de plano
import { Route, Routes, Navigate } from "react-router-dom";

export default function AppRouter() {
	return (
		<Routes>
			<Route path="/" element={<Navigate to="/register" replace />} />
			<Route path="/register" element={<Register />} />
			{/* <Route path="/meu-plano" element={<SubscriptionPlan />} /> */}
			
		</Routes>
	);
}