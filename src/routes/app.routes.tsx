
import {  Route, Routes } from "react-router-dom";


export default function AppRouter() {

	return (
		<Routes>
			<Route path="/register" element={<AuthPage />} />
		</Routes>
	);
}
