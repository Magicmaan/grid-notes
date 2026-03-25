import Note from "@/app/components/note";
import { useEditorGridStore } from "@/app/providers/grid-provider";
import { NoteDisplay, Note as NoteType } from "@/app/types";
import { Vector2D } from "@/lib/utils";
import { clsx } from "clsx";
import {
	createContext,
	use,
	useCallback,
	useEffect,
	useEffectEvent,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { Rnd } from "react-rnd";
import { tr } from "zod/v4/locales";
import EditorGrid from "./grid";

export default function Editor() {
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
					Math.floor((index * 200) / 16) * 16,
					Math.floor((index * 100) / 16) * 16,
					//   width: 16 * 30,
					//   height: 16 * 10,
					16 * 30,
					16 * 10,
					note.id,
					note,
				),
		);
	});

	useEffect(() => {
		console.log("Inserting notes into quadtree...");
		setElements(noteDisplays);
	}, [noteDisplays]);

	return (
		<div className="flex-1 relative h-full overflow-hidden ">
			<EditorGrid></EditorGrid>
		</div>
	);
}
