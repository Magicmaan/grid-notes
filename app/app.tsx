import "./styles/app.css";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";

import { BrowserRouter, Route, Routes, useParams } from "react-router";
import { AppSidebar } from "./components/sidebar";
import { SidebarProvider } from "./components/ui/sidebar";
import Canvas from "./pages/canvas";
import Home from "./pages/home";
import Note from "./components/note";
import NoteContextProvider from "./components/note/context";
import { useEffect, useState } from "react";
import { useEditorGridStore } from "./providers/grid-provider";
import { NoteDisplay, type Note as NoteType } from "./types";
// https://reactrouter.com/start/declarative/routing
export default function App() {
	const { tree, setElements, viewportSize } = useEditorGridStore();

	const notes: NoteType[] = [
		{
			id: "1",
			title: "Note 1",
			content: "This is the content of note 1",
			createdAt: new Date(),
			updatedAt: new Date(),
		},
		{
			id: "2",
			title: "Note 2",
			content: "This is the content of note 2",
			createdAt: new Date(),
			updatedAt: new Date(),
		},
		{
			id: "3",
			title: "Note 3",
			content: "This is the content of note 3",
			createdAt: new Date(),
			updatedAt: new Date(),
		},
		{
			id: "4",
			title: "Note 4",
			content: "This is the content of note 4",
			createdAt: new Date(),
			updatedAt: new Date(),
		},
		{
			id: "5",
			title: "Note 5",
			content: "This is the content of note 5",
			createdAt: new Date(),
			updatedAt: new Date(),
		},
		{
			id: "6",
			title: "Note 6",
			content: "This is the content of note 6",
			createdAt: new Date(),
			updatedAt: new Date(),
		},
	];

	const [noteDisplays, setNoteDisplays] = useState<NoteDisplay[]>(() => {
		return notes.map(
			(note, index) =>
				new NoteDisplay(
					//   x: Math.floor((Math.random() * 500) / 16) * 16,
					//   y: Math.floor((Math.random() * 1000) / 16) * 16,
					{
						x: index % 4,
						y: Math.floor(index / 4),
						//   width: 16 * 30,
						//   height: 16 * 10,
						width: 16 * 30,
						height: 16 * 10,
						note: note,
						stat: false,
					},
				),
		);
	});

	useEffect(() => {
		setElements(noteDisplays);
	}, [noteDisplays, setElements]);
	return (
		<main className="relative">
			<div className="root flex relative">
				<BrowserRouter>
					<SidebarProvider className="p-4 bg-primary-400 gap-4 h-screen max-h-screen">
						<AppSidebar />
						<div
							className="flex-1  rounded-2xl overflow-clip p-2 bg-primary-500/50"
							id="app-content"
						>
							<Routes>
								<Route path="/" element={<Home />} />
								<Route path="/editor" element={<Canvas />} />

								<Route
									path="/note/:id"
									element={
										<NoteContextProvider>
											<Note fullscreen={true} />
										</NoteContextProvider>
									}
								/>
							</Routes>
						</div>
					</SidebarProvider>
				</BrowserRouter>
			</div>
		</main>
	);
}
