import "./styles/app.css";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";

import { BrowserRouter, Route, Routes } from "react-router";
import { AppSidebar } from "./components/sidebar";
import { SidebarProvider } from "./components/ui/sidebar";
import Editor from "./pages/editor";
import Home from "./pages/home";

// https://reactrouter.com/start/declarative/routing
export default function App() {
	return (
		<main className="relative">
			<div className="root flex relative">
				<BrowserRouter>
					<SidebarProvider className="p-4 bg-blue-500/50 gap-4 h-screen max-h-screen">
						<AppSidebar />
						<div className="flex-1  rounded-2xl overflow-hidden">
							<Routes>
								<Route path="/" element={<Home />} />
								<Route path="/page" element={<Editor />} />
							</Routes>
						</div>
					</SidebarProvider>
				</BrowserRouter>
			</div>
		</main>
	);
}
