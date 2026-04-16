/**
 * Shared types for EditorGridStore slices
 *
 * NOTE: Each slice file (slices/*.ts) contains its own:
 * - State interfaces (GridSliceState, ViewportSliceState, etc.)
 * - Action interfaces (GridSliceActions, ViewportSliceActions, etc.)
 * - Complete slice type unions (GridSliceType, ViewportSliceType, etc.)
 *
 * This file contains the shared Vector2D type and forward declaration of EditorGridStoreType
 */

import type { NoteDisplay } from "@/types";

/**
 * 2D Vector representation
 * Used for mouse positions, element positions, and viewport dimensions
 */
export interface Vector2D {
	x: number;
	y: number;
}

/**
 * Complete EditorGridStore Type
 * Union of all slice types - defined here to avoid circular imports
 * Individual slice types are imported from their respective slice files
 */
export type EditorGridStoreType = {
	// Grid Slice
	columns: number;
	rowHeight: number;
	margin: [number, number];
	gridSize: [number, number];
	setColumns: (cols: number) => void;
	setRowHeight: (rowHeight: number) => void;
	setMargin: (margin: [number, number]) => void;
	setGridSize: (gridSize: [number, number]) => void;

	// Viewport Slice
	zoomLevel: number;
	offsetX: number;
	offsetY: number;
	viewportSize?: {
		width: number;
		height: number;
	};
	setZoomLevel: (zoomLevel: number) => void;
	setViewportOffset: (offset: { x: number; y: number }) => void;
	setViewportTransform: (transform: {
		zoomLevel: number;
		offsetX: number;
		offsetY: number;
	}) => void;
	setViewportSize: (size: { width: number; height: number }) => void;

	// Elements Slice
	elements: Record<string, NoteDisplay>;
	elementsVersion: number;
	setElements: (elements: NoteDisplay[]) => void;
	addElement: (element: NoteDisplay) => void;
	addElements: (elements: NoteDisplay[]) => void;
	getElement: (id: string) => NoteDisplay | undefined;
	deleteElement: (id: string) => void;
	updateElement: (id: string, updatedElement: NoteDisplay) => void;
	isAreaFree: (
		x: number,
		y: number,
		width: number,
		height: number,
		excludeId?: string,
	) => boolean;
	findOccupyingIds: (
		x: number,
		y: number,
		width: number,
		height: number,
		excludeId?: string,
	) => string[];

	// Spotlight Slice
	spotlightEnabled: boolean;
	spotlightRadius: number;
	spotlightFalloff: number;
	mousePosition: Vector2D | null;
	setSpotlightEnabled: (enabled: boolean) => void;
	setSpotlightRadius: (radius: number) => void;
	setSpotlightFalloff: (falloff: number) => void;
	setMousePosition: (pos: Vector2D | null) => void;

	// UI State Slice
	expandedNoteId: string;
	isDragging: boolean;
	isResizing: boolean;
	closestElementId?: string;
	setExpandedNoteId: (id: string) => void;
	setIsDragging: (isDragging: boolean) => void;
	setIsResizing: (isResizing: boolean) => void;
	setClosestElementId?: (id: string | undefined) => void;
};
