import { useNavigate } from "react-router";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarHeader,
} from "./ui/sidebar";

export function AppSidebar() {
	const nav = useNavigate();
	return (
		<Sidebar>
			<SidebarHeader>
				<h1 className="text-lg font-bold">My App</h1>
			</SidebarHeader>
			<SidebarContent>
				<SidebarGroup />
				<button type="button" className="" onClick={() => nav("/page")}>
					go to notes
				</button>
				<SidebarGroup />
			</SidebarContent>
			<SidebarFooter />
		</Sidebar>
	);
}
