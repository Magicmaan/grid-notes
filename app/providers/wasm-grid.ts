import type { NoteDisplay } from "@/packages/wasm/pkg/wasm";

type WasmInterface = {};

interface WasmEditor {
	internalId: number;

	new: (width: number, height: number) => WasmEditor;
	add_note: (note: NoteDisplay) => boolean;
	add_notes: () => void;
	get_note: () => void;
	query: () => NoteDisplay[];
	remove_note: () => void;
}
