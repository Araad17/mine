import { useEffect, useRef, useState } from "react";

import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import type { ReactElement } from "react";
import { useAuth } from "./auth";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Shipments from "./pages/Shipments";
import ShipmentForm from "./pages/ShipmentForm";
import ShipmentView from "./pages/ShipmentView";
import Receivers from "./pages/Receivers";
import StatementPage from "./pages/StatementPage";
import Admins from "./pages/Admins";
import PdfPreview from "./pages/PdfPreview";

function Protected({
	children,
	superOnly,
}: {
	children: ReactElement;
	superOnly?: boolean;
}) {
	const { user, loading } = useAuth();
	if (loading) return <div className="p-8 text-center">در حال بارگذاری…</div>;
	if (!user) return <Navigate to="/login" replace />;
	if (superOnly && user.role !== "super_admin")
		return <Navigate to="/" replace />;
	return children;
}

export default function App() {
	const location = useLocation();
	const [showExitHint, setShowExitHint] = useState(false);
	const lastBackPress = useRef(0);
	const hintTimeout = useRef<number>();

	useEffect(() => {
		window.history.replaceState(
			{ ...window.history.state, __appExitGuard: "base" },
			"",
		);
		window.history.pushState(
			{ ...window.history.state, __appExitGuard: "sentinel" },
			"",
		);

		const onPopState = () => {
			const now = Date.now();

			if (now - lastBackPress.current < 2000) {
				window.history.go(-1);
				return;
			}

			lastBackPress.current = now;
			window.history.pushState(
				{ ...window.history.state, __appExitGuard: "sentinel" },
				"",
			);
			setShowExitHint(true);
			window.clearTimeout(hintTimeout.current);
			hintTimeout.current = window.setTimeout(() => setShowExitHint(false), 2000);
		};

		window.addEventListener("popstate", onPopState);
		return () => {
			window.removeEventListener("popstate", onPopState);
			window.clearTimeout(hintTimeout.current);
		};
	}, []);

	useEffect(() => {
		if (window.history.state?.__appExitGuard !== "sentinel") {
			window.history.replaceState(
				{ ...window.history.state, __appExitGuard: "base" },
				"",
			);
			window.history.pushState(
				{ ...window.history.state, __appExitGuard: "sentinel" },
				"",
			);
		}
	}, [location.key]);

	return (
		<>
		<Routes>
			<Route path="/login" element={<Login />} />
			<Route
				element={
					<Protected>
						<Layout />
					</Protected>
				}
			>
				<Route index element={<Dashboard />} />
				<Route path="shipments" element={<Shipments />} />
				<Route path="shipments/new" element={<ShipmentForm />} />
				<Route path="shipments/:id" element={<ShipmentView />} />
				<Route path="shipments/:id/edit" element={<ShipmentForm />} />
				<Route path="receivers" element={<Receivers />} />
				<Route path="statement" element={<StatementPage />} />
				<Route path="pdf/:kind/:id" element={<PdfPreview />} />
				<Route
					path="admins"
					element={
						<Protected superOnly>
							<Admins />
						</Protected>
					}
				/>
			</Route>
			<Route path="*" element={<Navigate to="/" replace />} />
		</Routes>
		{showExitHint && (
			<div className="fixed bottom-5 left-1/2 z-[100] -translate-x-1/2 rounded-lg bg-slate-900 px-4 py-2 text-xs text-white shadow-lg" role="status">
				برای خروج دوباره بازگشت را بزنید
			</div>
		)}
		</>
	);
}
