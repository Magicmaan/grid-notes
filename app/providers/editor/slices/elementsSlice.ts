/**
 * Elements Slice
 * Manages note elements and spatial queries
 *
 * This file contains:
 * - Type definitions (ElementsSliceState, ElementsSliceActions)
 * - Slice creator function (createElementsSlice)
 */

import type { StateCreator } from "zustand";
import type { NoteDisplay } from "@/types";
import type { EditorGridStoreType } from "../types";

/**
 * Elements and spatial indexing state
 * Manages note elements
 */
export interface ElementsSliceState {
	/** Map of element ID to element (for O(1) lookups) */
	elements: Record<string, NoteDisplay>;

	/** Monotonic version used for deriving memoized layout data safely */
	elementsVersion: number;
}

/**
 * Elements operations
 * Methods to manage elements and spatial index
 */
export interface ElementsSliceActions {
	/**
	 * Replace all elements with new set
	 * Clears element map
	 * @param elements Array of note display elements
	 */
	setElements: (elements: NoteDisplay[]) => void;

	/**
	 * Add a single element to the tree
	 * @param element Note element to add
	 */
	addElement: (element: NoteDisplay) => void;

	/**
	 * Add multiple elements at once
	 * @param elements Array of elements to add
	 */
	addElements: (elements: NoteDisplay[]) => void;

	/**
	 * Retrieve element by ID
	 * @param id Element ID
	 * @returns The element or undefined if not found
	 */
	getElement: (id: string) => NoteDisplay | undefined;

	/**
	 * Delete element by ID
	 * Removes from elements map
	 * @param id Element ID
	 */
	deleteElement: (id: string) => void;

	/**
	 * Update element position/dimensions
	 * @param id Element ID
	 * @param updatedElement Updated element with new position/dimensions
	 */
	updateElement: (id: string, updatedElement: NoteDisplay) => void;

	/**
	 * Check whether a target rectangle in grid units is free.
	 */
	isAreaFree: (
		x: number,
		y: number,
		width: number,
		height: number,
		excludeId?: string,
	) => boolean;

	/**
	 * Find all element IDs that overlap a target rectangle.
	 */
	findOccupyingIds: (
		x: number,
		y: number,
		width: number,
		height: number,
		excludeId?: string,
	) => string[];
}

/**
 * Complete ElementsSlice type
 */
export type ElementsSliceType = ElementsSliceState & ElementsSliceActions;

/**
 * Create the elements slice
 * Manages spatial indexing and element storage
 */
export const createElementsSlice: StateCreator<
	EditorGridStoreType,
	[["zustand/immer", never]],
	[],
	ElementsSliceType
> = (set, get, _api) => ({
	// State
	elements: {},
	elementsVersion: 0,

	// Actions
	setElements: (elements: NoteDisplay[]) => {
		set((state) => {
			state.elements = {};
			elements.forEach((element) => {
				state.elements[element.id] = element;
			});
			state.elementsVersion += 1;
		});
	},

	addElement: (element: NoteDisplay) => {
		set((state) => {
			state.elements[element.id] = element;
			state.elementsVersion += 1;
		});
	},

	addElements: (elements: NoteDisplay[]) => {
		set((state) => {
			elements.forEach((element) => {
				state.elements[element.id] = element;
			});
			state.elementsVersion += 1;
		});
	},

	getElement: (id: string) => {
		return get().elements[id];
	},

	deleteElement: (id: string) => {
		set((state) => {
			if (!state.elements[id]) {
				console.error(
					`[ElementsSlice] deleteElement: element with id "${id}" not found`,
				);
				return;
			}
			delete state.elements[id];
			state.elementsVersion += 1;
		});
	},

	updateElement: (id: string, updatedElement: NoteDisplay) => {
		set((state) => {
			if (!state.elements[id]) {
				console.error(
					`[ElementsSlice] updateElement: element with id "${id}" not found`,
				);
				return;
			}

			state.elements[updatedElement.id] = updatedElement;
			if (updatedElement.id !== id) {
				delete state.elements[id];
			}

			state.elementsVersion += 1;
		});
	},

	findOccupyingIds: (x, y, width, height, excludeId) => {
		if (x < 0 || y < 0 || width < 1 || height < 1) {
			return [];
		}

		const elements = get().elements;
		return Object.values(elements)
			.filter((element) => element.id !== excludeId)
			.filter((element) =>
				rectanglesOverlap(
					x,
					y,
					width,
					height,
					element.x,
					element.y,
					element.width,
					element.height,
				),
			)
			.map((element) => element.id);
	},

	isAreaFree: (x, y, width, height, excludeId) => {
		if (x < 0 || y < 0 || width < 1 || height < 1) {
			return false;
		}

		return get().findOccupyingIds(x, y, width, height, excludeId).length === 0;
	},
});

/**
 * Check if two rectangles overlap
 */
function rectanglesOverlap(
	ax: number,
	ay: number,
	aw: number,
	ah: number,
	bx: number,
	by: number,
	bw: number,
	bh: number,
): boolean {
	return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}
