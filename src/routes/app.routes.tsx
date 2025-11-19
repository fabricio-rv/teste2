
import Register from "../pages/Register";
import { Route, Routes, Navigate } from "react-router-dom";

export default function AppRouter() {

	return (
		<Routes>
			<Route path="/" element={<Navigate to="/register" replace />} />
			<Route path="/register" element={<Register />} />
		</Routes>
	);
}
