import { Quadtree } from "@timohausmann/quadtree-ts";
import { createStore, useStore } from "zustand";
import { immer } from "zustand/middleware/immer";
import type { NoteDisplay } from "@/app/types";
import { Vector2DLike } from "@/lib/utils";

interface EditorGridContextType {
	expandedNoteId: string;
	setExpandedNoteId: (id: string) => void;

	isDragging: boolean;
	setIsDragging: (isDragging: boolean) => void;

	isResizing: boolean;
	setIsResizing: (isResizing: boolean) => void;
	closestElementid?: string;
	setClosestElementId?: (id: string | undefined) => void;

	zoomLevel: number;
	setZoomLevel: (zoomLevel: number) => void;

	viewportSize?: {
		width: number;
		height: number;
	};
	setViewportSize?: (size: { width: number; height: number }) => void;

	tree: Quadtree<NoteDisplay>;
	elements: Record<string, NoteDisplay>;

	//   target: {other, distance}
	elementDistances: Map<[string, string], number>;
	elementDistancesThatNeedUpdating: Set<string>;

	setElements: (elements: NoteDisplay[]) => void;
	addElement: (element: NoteDisplay) => void;
	addElements: (elements: NoteDisplay[]) => void;
	getElement: (id: string) => NoteDisplay | undefined;
	deleteElement: (id: string) => void;
	updateElement: (id: string, updatedElement: NoteDisplay) => void;
}

function makeTree() {
	return new Quadtree<NoteDisplay>({
		width: 1024,
		height: 1024,
		x: 0,
		y: 0,
		maxObjects: 6,
		maxLevels: 8,
	});
}

const EditorGridStore = createStore<EditorGridContextType>()(
	immer((set, get) => ({
		expandedNoteId: "",
		isDragging: false,
		isResizing: false,
		closestElementid: undefined,
		zoomLevel: 0,
		wiggle: false,
		elementDistances: new Map(),
		elementDistancesThatNeedUpdating: new Set(),

		setExpandedNoteId: (id: string) => set({ expandedNoteId: id }),
		setIsDragging: (isDragging: boolean) => set({ isDragging }),
		setIsResizing: (isResizing: boolean) => set({ isResizing }),
		setZoomLevel: (zoomLevel: number) => set({ zoomLevel }),
		setViewportSize: (viewportSize: { width: number; height: number }) =>
			set({ viewportSize }),
		setClosestElementId: (id: string | undefined) =>
			set({ closestElementid: id }),
		tree: makeTree(),
		elements: {},
		setElements: (elements: NoteDisplay[]) => {
			set((state) => {
				state.tree = makeTree();
				state.elements = {};
				elements.forEach((element) => {
					state.elements[element.noteId] = element;
					state.tree.insert(element);
				});
			});
		},
		addElement: (element: NoteDisplay) => {
			set((state) => {
				state.tree.insert(element);
				state.tree = Object.assign(state.tree); // trigger update
				state.elements[element.noteId] = element;
			});
		},
		addElements: (elements: NoteDisplay[]) => {
			set((state) => {
				elements.forEach((element) => {
					state.tree.insert(element);
					state.elements[element.noteId] = element;
				});
				state.tree = Object.assign(state.tree); // trigger update
			});
		},
		getElement: (id: string) => {
			return get().elements[id];
		},
		deleteElement: (id: string) => {
			set((state) => {
				const element = state.elements[id];
				if (!element) return;

				state.tree.remove(element);
				delete state.elements[id];

				state.tree = Object.assign(state.tree); // trigger update
			});
		},
		updateElement: (id: string, updatedElement: NoteDisplay) => {
			set((state) => {
				const element = state.elements[id];
				if (!element) return;

				element.x = updatedElement.x;
				element.y = updatedElement.y;
				element.width = updatedElement.width;
				element.height = updatedElement.height;

				const _tree = state.tree;

				state.elements[updatedElement.noteId] = element;
				state.tree = Object.assign(state.tree); // trigger update
			});
		},
	})),
);

export function useEditorGridStore() {
	return useStore(EditorGridStore);
}
