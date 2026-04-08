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
				<button type="button" className="" onClick={() => nav("/editor")}>
					go to notes
				</button>
				<button type="button" className="" onClick={() => nav("/note/1")}>
					dev fullscreen note
				</button>
				<SidebarGroup />
			</SidebarContent>
			<SidebarFooter />
		</Sidebar>
	);
}
