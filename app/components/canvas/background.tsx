import { useEditorGridStore } from "@/providers/editor/store";
/**
 * GridBackground component
 *
 * Renders an SVG grid background that aligns with GridLayout cells.
 * Use this to visualize the grid structure behind your layout.
 *
 * Includes spotlight effect that shows grid only within a radius around the mouse.
 */

import type * as React from "react";
import { useMemo, useRef } from "react";

export interface EditorBackgroundProps {
	/**
	 * Number of rows to display. If "auto", calculates based on height.
	 * @default 10
	 */
	rows?: number | "auto";

	/**
	 * Height of the background in pixels. Used when rows="auto".
	 */
	height?: number;

	/**
	 * Color of the grid cell backgrounds.
	 * @default "#e0e0e0"
	 */
	color?: string;

	/**
	 * Border radius of grid cells in pixels.
	 * @default 4
	 */
	borderRadius?: number;

	/**
	 * Additional CSS class name.
	 */
	className?: string;

	/**
	 * Cell class name
	 */
	cellClassName?: string;

	/**
	 * Additional inline styles.
	 */
	style?: React.CSSProperties;

	containerPadding?: readonly [number, number] | null;
}

/**
 * SVG grid background component.
 *
 * Renders a visual grid that aligns with GridLayout cells. Position this
 * behind your GridLayout using CSS positioning.
 *
 */
export function EditorBackground({
	// width,
	// cols,
	// rowHeight,
	// margin = [10, 10],
	containerPadding: _containerPadding,
	rows = 10,
	height,
	color: _color = "#e0e0e000",
	borderRadius: _borderRadius = 4,
	className,
	style,
	cellClassName: _cellClassName,
}: EditorBackgroundProps): React.ReactElement {
	const viewportSize = useEditorGridStore((s) => s.viewportSize);
	const cols = useEditorGridStore((s) => s.columns);
	const [gridSizeWidth, gridSizeHeight] = useEditorGridStore((s) => s.gridSize);
	const spotlightEnabled = useEditorGridStore((s) => s.spotlightEnabled);
	const mousePosition = useEditorGridStore((s) => s.mousePosition);
	const spotlightRadius = useEditorGridStore((s) => s.spotlightRadius);
	const spotlightFalloff = useEditorGridStore((s) => s.spotlightFalloff);
	const viewportWidth = viewportSize?.width || 100;
	const viewportHeight = viewportSize?.height || 300;
	const cellWidth = Math.max(1, gridSizeWidth);
	const cellHeight = Math.max(1, gridSizeHeight);

	// Use refs to maintain stable IDs across renders
	const gradientIdRef = useRef(
		`spotlight-gradient-${Math.random().toString(36).substr(2, 9)}`,
	);
	const maskIdRef = useRef(
		`spotlight-mask-${Math.random().toString(36).substr(2, 9)}`,
	);

	const dims = useMemo(() => {
		const colCount = Math.max(
			cols * 4,
			Math.ceil(viewportWidth / cellWidth) * 4,
		);

		return {
			cellWidth,
			cellHeight,
			offsetX: 0,
			offsetY: 0,
			gapX: 0,
			gapY: 0,
			colCount,
		};
	}, [cellWidth, cellHeight, cols, viewportWidth]);

	// Calculate number of rows
	const rowCount = useMemo(() => {
		if (rows !== "auto") return rows;
		if (height) {
			return Math.ceil(height / cellHeight);
		}
		return Math.max(40, Math.ceil(viewportHeight / cellHeight) * 4);
	}, [cellHeight, height, rows, viewportHeight]);

	// Calculate total height
	const totalHeight = useMemo(() => {
		return rowCount * cellHeight;
	}, [cellHeight, rowCount]);

	// Memoize spotlight gradient parameters - only update when mouse position or radius changes
	const spotlightGradient = useMemo(() => {
		if (!spotlightEnabled || !mousePosition) return null;

		return {
			cx: mousePosition.x,
			cy: mousePosition.y,
			r: spotlightRadius,
		};
	}, [spotlightEnabled, mousePosition, spotlightRadius]);

	// Calculate gradient stop offset - only when radius or falloff changes
	const gradientStopOffset = useMemo(() => {
		return (spotlightRadius / (spotlightRadius + spotlightFalloff)) * 100;
	}, [spotlightRadius, spotlightFalloff]);

	// Generate cell rectangles - only when grid dimensions change
	const cells = useMemo(() => {
		const rects: React.ReactElement[] = [];
		const { cellWidth, cellHeight, offsetX, offsetY, gapX, gapY, colCount } =
			dims;

		const plusSize = Math.min(cellWidth, cellHeight) * 0.25; // Size of plus symbol

		for (let row = 0; row < rowCount; row++) {
			for (let col = 0; col < colCount; col++) {
				// Position without margin, but size larger to compensate for gap
				const x = col * (cellWidth + gapX);
				const y = row * (cellHeight + gapY);
				const w = cellWidth + gapX;
				const h = cellHeight + gapY;
				const px = x + offsetX / 2;
				const py = y + offsetY / 2;

				// Top-left plus
				rects.push(
					<g
						key={`${row}-${col}-tl`}
						stroke="#999"
						strokeWidth="0.5"
						strokeLinecap="round"
					>
						<line
							x1={px - plusSize / 2}
							y1={py}
							x2={px + plusSize / 2}
							y2={py}
						/>
						<line
							x1={px}
							y1={py - plusSize / 2}
							x2={px}
							y2={py + plusSize / 2}
						/>
					</g>,
				);

				// Top-right plus
				rects.push(
					<g
						key={`${row}-${col}-tr`}
						stroke="#999"
						strokeWidth="0.5"
						strokeLinecap="round"
					>
						<line
							x1={px + w - plusSize / 2}
							y1={py}
							x2={px + w + plusSize / 2}
							y2={py}
						/>
						<line
							x1={px + w}
							y1={py - plusSize / 2}
							x2={px + w}
							y2={py + plusSize / 2}
						/>
					</g>,
				);

				// Bottom-left plus
				rects.push(
					<g
						key={`${row}-${col}-bl`}
						stroke="#999"
						strokeWidth="0.5"
						strokeLinecap="round"
					>
						<line
							x1={px - plusSize / 2}
							y1={py + h}
							x2={px + plusSize / 2}
							y2={py + h}
						/>
						<line
							x1={px}
							y1={py + h - plusSize / 2}
							x2={px}
							y2={py + h + plusSize / 2}
						/>
					</g>,
				);

				// Bottom-right plus
				rects.push(
					<g
						key={`${row}-${col}-br`}
						stroke="#999"
						strokeWidth="0.5"
						strokeLinecap="round"
					>
						<line
							x1={px + w - plusSize / 2}
							y1={py + h}
							x2={px + w + plusSize / 2}
							y2={py + h}
						/>
						<line
							x1={px + w}
							y1={py + h - plusSize / 2}
							x2={px + w}
							y2={py + h + plusSize / 2}
						/>
					</g>,
				);
			}
		}

		return rects;
	}, [dims, rowCount]);

	return (
		<svg
			className={className}
			style={{
				position: "absolute",
				top: 0,
				left: 0,
				width: dims.colCount * cellWidth,
				height: totalHeight,
				pointerEvents: "none",
				willChange: spotlightEnabled ? "opacity" : "auto",
				...style,
			}}
			aria-hidden="true"
		>
			<defs>
				{spotlightEnabled && spotlightGradient && (
					<>
						{/* Radial gradient for spotlight effect */}
						<radialGradient
							id={gradientIdRef.current}
							cx={spotlightGradient.cx}
							cy={spotlightGradient.cy}
							r={200}
							gradientUnits="userSpaceOnUse"
						>
							<stop offset="0%" stopColor="white" stopOpacity="1" />
							<stop
								offset={`${gradientStopOffset}%`}
								stopColor="white"
								stopOpacity="0.5"
							/>
							<stop offset="100%" stopColor="white" stopOpacity="0" />
						</radialGradient>

						{/* Mask using the gradient */}
						<mask id={maskIdRef.current}>
							<rect
								x="0"
								y="0"
								width={dims.colCount * cellWidth}
								height={totalHeight}
								fill={`url(#${gradientIdRef.current})`}
							/>
						</mask>
					</>
				)}
			</defs>

			{/* Grid cells with optional spotlight mask */}
			<g
				mask={
					spotlightEnabled && spotlightGradient
						? `url(#${maskIdRef.current})`
						: undefined
				}
			>
				{cells}
			</g>
		</svg>
	);
}

export default EditorBackground;
