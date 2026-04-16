import { useCallback, useEffect, useRef } from "react";
import { useEditorGridStore } from "@/providers/editor/store";
import type { Vector2D } from "@/lib/utils";
export interface SpotlightConfig {
	enabled: boolean;
	radius: number;
	falloff: number;
}

/**
 * Hook for managing spotlight effect
 *
 * Tracks mouse position within the editor container and updates spotlight state.
 * Handles edge cases like mouse leaving viewport and container resizing.
 * Debounces mouse updates for performance.
 *
 * @param containerRef - Ref to the container element to track mouse movement
 * @param config - Optional spotlight configuration (radius, falloff, enabled)
 *
 * @example
 * ```tsx
 * const containerRef = useRef<HTMLDivElement>(null);
 * useSpotlight(containerRef, {
 *   enabled: true,
 *   radius: 150,
 *   falloff: 50
 * });
 * ```
 */
export function useSpotlight(
	containerRef: React.RefObject<HTMLElement | null>,
	config?: Partial<SpotlightConfig>,
) {
	const setMousePosition = useEditorGridStore((s) => s.setMousePosition);
	const setSpotlightEnabled = useEditorGridStore((s) => s.setSpotlightEnabled);
	const setSpotlightRadius = useEditorGridStore((s) => s.setSpotlightRadius);
	const setSpotlightFalloff = useEditorGridStore((s) => s.setSpotlightFalloff);

	const hasMovedRef = useRef(false);
	const rafRef = useRef<number | null>(null);
	const pendingPositionRef = useRef<{ x: number; y: number } | null>(null);

	// Apply config if provided
	useEffect(() => {
		if (config?.enabled !== undefined) {
			setSpotlightEnabled(config.enabled);
		}
		if (config?.radius !== undefined) {
			setSpotlightRadius(config.radius);
		}
		if (config?.falloff !== undefined) {
			setSpotlightFalloff(config.falloff);
		}
	}, [
		config?.enabled,
		config?.radius,
		config?.falloff,
		setSpotlightEnabled,
		setSpotlightRadius,
		setSpotlightFalloff,
	]);

	// Debounce mouse position updates using RAF
	const flushMousePosition = useCallback(() => {
		if (pendingPositionRef.current) {
			setMousePosition(pendingPositionRef.current);
		}
		rafRef.current = null;
	}, [setMousePosition]);

	const handleMouseMove = useCallback(
		(event: MouseEvent) => {
			if (!containerRef.current) return;

			const rect = containerRef.current.getBoundingClientRect();
			const x = event.clientX - rect.left;
			const y = event.clientY - rect.top;

			// Only update if mouse is within container bounds
			if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
				pendingPositionRef.current = { x, y };
				hasMovedRef.current = true;

				// Use RAF to batch position updates
				if (!rafRef.current) {
					rafRef.current = requestAnimationFrame(flushMousePosition);
				}
			}
		},
		[containerRef, flushMousePosition],
	);

	const handleMouseEnter = useCallback(() => {
		// Mouse entered the container
		hasMovedRef.current = true;
	}, []);

	const handleMouseLeave = useCallback(() => {
		// Mouse left the container
		hasMovedRef.current = false;
		pendingPositionRef.current = null;
		if (rafRef.current) {
			cancelAnimationFrame(rafRef.current);
			rafRef.current = null;
		}
		setMousePosition(null);
	}, [setMousePosition]);

	// Set up event listeners
	useEffect(() => {
		const container = containerRef.current;
		if (!container) return;

		container.addEventListener("mousemove", handleMouseMove);
		container.addEventListener("mouseenter", handleMouseEnter);
		container.addEventListener("mouseleave", handleMouseLeave);

		return () => {
			container.removeEventListener("mousemove", handleMouseMove);
			container.removeEventListener("mouseenter", handleMouseEnter);
			container.removeEventListener("mouseleave", handleMouseLeave);
			if (rafRef.current) {
				cancelAnimationFrame(rafRef.current);
			}
		};
	}, [handleMouseMove, handleMouseEnter, handleMouseLeave, containerRef]);
}

/**
 * Hook to get current spotlight state from store
 *
 * @returns Object containing current spotlight configuration and mouse position
 */
export function useSpotlightState() {
	const enabled = useSpotlightSlice((s) => s.spotlightEnabled);
	const radius = useSpotlightSlice((s) => s.spotlightRadius);
	const falloff = useSpotlightSlice((s) => s.spotlightFalloff);
	const mousePosition = useSpotlightSlice((s) => s.mousePosition);

	return {
		enabled,
		radius,
		falloff,
		mousePosition: mousePosition as Vector2D | null,
	};
}
