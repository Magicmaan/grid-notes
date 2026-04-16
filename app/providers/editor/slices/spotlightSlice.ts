/**
 * Spotlight Slice
 * Manages spotlight visual effect parameters and mouse position tracking
 *
 * This file contains:
 * - Type definitions (SpotlightSliceState, SpotlightSliceActions)
 * - Slice creator function (createSpotlightSlice)
 */

import type { StateCreator } from "zustand";
import type { Vector2D, EditorGridStoreType } from "../types";

/**
 * Spotlight effect state
 * Manages visual effect parameters and mouse position
 */
export interface SpotlightSliceState {
	/** Whether spotlight effect is enabled */
	spotlightEnabled: boolean;

	/** Radius of the spotlight effect in pixels */
	spotlightRadius: number;

	/** Falloff distance for smooth gradient edges */
	spotlightFalloff: number;

	/** Current mouse position (null if outside viewport) */
	mousePosition: Vector2D | null;
}

/**
 * Spotlight effect actions
 * Methods to control spotlight parameters
 */
export interface SpotlightSliceActions {
	/**
	 * Enable/disable the spotlight effect
	 * @param enabled Whether to enable or disable
	 */
	setSpotlightEnabled: (enabled: boolean) => void;

	/**
	 * Set the spotlight radius
	 * @param radius Radius in pixels
	 */
	setSpotlightRadius: (radius: number) => void;

	/**
	 * Set the falloff distance for smooth edges
	 * @param falloff Falloff distance in pixels
	 */
	setSpotlightFalloff: (falloff: number) => void;

	/**
	 * Set the current mouse position
	 * Called on mousemove events
	 * @param pos Position {x, y} or null if outside viewport
	 */
	setMousePosition: (pos: Vector2D | null) => void;
}

/**
 * Complete SpotlightSlice type
 */
export type SpotlightSliceType = SpotlightSliceState & SpotlightSliceActions;

/**
 * Create the spotlight effect slice
 * Default: enabled, 10px radius, 500px falloff
 */
export const createSpotlightSlice: StateCreator<
	EditorGridStoreType,
	[["zustand/immer", never]],
	[],
	SpotlightSliceType
> = (set, _get, _api) => ({
	// State
	spotlightEnabled: true,
	spotlightRadius: 10,
	spotlightFalloff: 500,
	mousePosition: null,

	// Actions
	setSpotlightEnabled: (enabled: boolean) =>
		set((state) => {
			state.spotlightEnabled = enabled;
		}),
	setSpotlightRadius: (radius: number) =>
		set((state) => {
			state.spotlightRadius = radius;
		}),
	setSpotlightFalloff: (falloff: number) =>
		set((state) => {
			state.spotlightFalloff = falloff;
		}),
	setMousePosition: (pos: Vector2D | null) =>
		set((state) => {
			state.mousePosition = pos;
		}),
});
