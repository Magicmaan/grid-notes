import { useEffect, useRef } from "react";
import Editor from "./editor";
import { ScrollArea } from "../ui/scroll-area";

export default function NoteContent() {
	const ref = useRef<HTMLDivElement>(null);

	return (
		<div className="w-full h-full overflow-clip overflow-x-hidden">
			<Editor />
		</div>
	);
}
