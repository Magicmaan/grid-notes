import Note from "@/components/note";
import { useEditorGridStore } from "@/providers/grid-provider";
import { NoteDisplay, Note as NoteType } from "@/types";
import { Vector2D } from "@/lib/utils";
import { useSpotlight } from "@/hooks/use-spotlight";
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
import EditorGrid from "../components/canvas/grid";

export default function Canvas() {
	const containerRef = useRef<HTMLDivElement>(null);

	// Initialize spotlight effect with default configuration
	useSpotlight(containerRef, {
		enabled: true,
		radius: 150,
		falloff: 50,
	});

	return (
		<div ref={containerRef} className="flex-1 relative h-full overflow-hidden ">
			<EditorGrid></EditorGrid>
		</div>
	);
}
