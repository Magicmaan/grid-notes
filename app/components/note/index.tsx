import { useEditorGridStore } from "@/providers/editor/store";
import { useNavigate, useParams } from "react-router";
import NotePreview from "@/components/note/preview";
import NoteHeader from "./header";
import NoteContent from "./content";
import { ScrollArea } from "../ui/scroll-area";
import { X } from "lucide-react";

type NoteProps = {
	id?: string;
	fullscreen: boolean;
};

function Note({ id: _id, fullscreen }: NoteProps) {
	const params = useParams();
	const id = _id || params.id;

	const elements = useEditorGridStore((s) => s.elements);
	const nav = useNavigate();
	if (!id) {
		console.error("No note ID provided");
		return null;
	}
	const elem = elements[id];
	if (!elem) {
		console.error(`No note found with ID: ${id}`);
		return null;
	}

	if (!fullscreen) {
		return <NotePreview element={elem} />;
	}
	return (
		<div
			className="w-full h-full max-h-full flex flex-col items-center justify-center fullscreen-note note relative rounded-lg pt-8 gap-4"
			id={`note-${id}`}
			key={id}
		>
			<div className="flex flex-1 w-full">
				<button
					type="button"
					className="bg-background-100 text-foreground-bold p-2 rounded pointer-events-auto cursor-pointer w-min flex items-end justify-end"
					onClick={() => nav("/editor")}
				>
					<X size={20} />
				</button>
			</div>
			<NoteHeader />
			<ScrollArea className={"text-2xl overflow-clip"}>
				<div className="bg-background-500 rounded-lg p-4">
					<NoteContent />
				</div>
			</ScrollArea>
		</div>
	);
}

// const Note = React.memo(_Note);

export default Note;
