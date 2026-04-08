import { useEditorGridStore } from "@/providers/grid-provider";
/**
 * GridBackground component
 *
 * Renders an SVG grid background that aligns with GridLayout cells.
 * Use this to visualize the grid structure behind your layout.
 *
 * Includes spotlight effect that shows grid only within a radius around the mouse.
 */

import * as React from "react";
import { useMemo, useCallback, useRef } from "react";
import { calcGridCellDimensions } from "react-grid-layout/core";
import type { GridCellConfig } from "react-grid-layout/core";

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
 * @example
 * ```tsx
 * import { GridBackground } from 'react-grid-layout/extras';
 *
 * function MyGrid() {
 *   const { width, containerRef, mounted } = useContainerWidth();
 *
 *   return (
 *     <div ref={containerRef} style={{ position: 'relative' }}>
 *       {mounted && (
 *         <>
 *           <GridBackground
 *             width={width}
 *             cols={12}
 *             rowHeight={30}
 *             margin={[10, 10]}
 *             rows={10}
 *             color="#f0f0f0"
 *           />
 *           <GridLayout width={width} gridConfig={{ cols: 12, rowHeight: 30 }}>
 *             {children}
 *           </GridLayout>
 *         </>
 *       )}
 *     </div>
 *   );
 * }
 * ```
 */
export function EditorBackground({
	// width,
	// cols,
	// rowHeight,
	// margin = [10, 10],
	containerPadding,
	rows = 10,
	height,
	color = "#e0e0e000",
	borderRadius = 4,
	className,
	style,
	cellClassName,
}: EditorBackgroundProps): React.ReactElement {
	const gridCtx = useEditorGridStore();
	const {
		viewportSize,
		columns: cols,
		rowHeight,
		margin,
		spotlightEnabled,
		mousePosition,
		spotlightRadius,
		spotlightFalloff,
	} = gridCtx;
	const width = viewportSize?.width || 100;

	// Use refs to maintain stable IDs across renders
	const gradientIdRef = useRef(
		`spotlight-gradient-${Math.random().toString(36).substr(2, 9)}`,
	);
	const maskIdRef = useRef(
		`spotlight-mask-${Math.random().toString(36).substr(2, 9)}`,
	);

	const dims = useMemo(
		() =>
			calcGridCellDimensions({
				width,
				cols,
				rowHeight,
				margin,
				containerPadding,
			}),
		[width, cols, rowHeight, margin, containerPadding],
	);

	// Calculate number of rows
	const rowCount = useMemo(() => {
		if (rows !== "auto") return rows;
		if (height) {
			// Calculate rows that fit in the given height
			const padding = containerPadding ?? margin;
			return Math.ceil(
				(height - padding[1] * 2 + margin[1]) / (rowHeight + margin[1]),
			);
		}
		return 10;
	}, [rows, height, rowHeight, margin, containerPadding]);

	// Calculate total height
	const totalHeight = useMemo(() => {
		const padding = containerPadding ?? margin;
		return padding[1] * 2 + rowCount * rowHeight + (rowCount - 1) * margin[1];
	}, [rowCount, rowHeight, margin, containerPadding]);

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
		const { cellWidth, cellHeight, offsetX, offsetY, gapX, gapY } = dims;

		const plusSize = Math.min(cellWidth, cellHeight) * 0.25; // Size of plus symbol

		for (let row = 0; row < rowCount; row++) {
			for (let col = 0; col < cols; col++) {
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
	}, [dims, rowCount, cols]);

	return (
		<svg
			className={className}
			style={{
				position: "absolute",
				top: 0,
				left: 0,
				width: width,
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
							<stop offset={`${1}%`} stopColor="white" stopOpacity="0.5" />
							<stop offset="100%" stopColor="white" stopOpacity="0" />
						</radialGradient>

						{/* Mask using the gradient */}
						<mask id={maskIdRef.current}>
							<rect
								x="0"
								y="0"
								width={width}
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
