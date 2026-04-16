import { clsx } from "clsx";
import { useCallback, useEffect, useMemo, useRef } from "react";
import Note from "@/components/note";
import { useEditorGridStore } from "@/providers/editor/store";
import EditorGridBackground from "./background";
import AddCellsLayer from "./add-cells-layer";
import {
	MAX_ZOOM,
	MIN_ZOOM,
	ZOOM_STEP,
} from "@/providers/editor/slices/viewportSlice";

function clampZoom(zoom: number) {
	return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
}

function screenToWorld({
	screenX,
	screenY,
	offsetX,
	offsetY,
	zoom,
}: {
	screenX: number;
	screenY: number;
	offsetX: number;
	offsetY: number;
	zoom: number;
}) {
	return {
		x: (screenX - offsetX) / zoom,
		y: (screenY - offsetY) / zoom,
	};
}

function worldToScreen({
	worldX,
	worldY,
	offsetX,
	offsetY,
	zoom,
}: {
	worldX: number;
	worldY: number;
	offsetX: number;
	offsetY: number;
	zoom: number;
}) {
	return {
		x: worldX * zoom + offsetX,
		y: worldY * zoom + offsetY,
	};
}

export default function EditorGrid({
	children,
}: {
	children?: React.ReactNode;
}) {
	const ref = useRef<HTMLDivElement>(null);
	const zoomLevel = useEditorGridStore((s) => s.zoomLevel);
	const offsetX = useEditorGridStore((s) => s.offsetX);
	const offsetY = useEditorGridStore((s) => s.offsetY);
	const setViewportSize = useEditorGridStore((s) => s.setViewportSize);
	const setViewportTransform = useEditorGridStore(
		(s) => s.setViewportTransform,
	);
	const elements = useEditorGridStore((s) => s.elements);
	const elementsList = useMemo(() => Object.values(elements), [elements]);

	const syncViewportSize = useCallback(() => {
		if (!ref.current) {
			return;
		}

		setViewportSize({
			width: ref.current.clientWidth,
			height: ref.current.clientHeight,
		});
	}, [setViewportSize]);

	useEffect(() => {
		syncViewportSize();
		if (!ref.current) {
			return;
		}

		const resizeObserver = new ResizeObserver(syncViewportSize);
		resizeObserver.observe(ref.current);
		window.addEventListener("resize", syncViewportSize);

		return () => {
			resizeObserver.disconnect();
			window.removeEventListener("resize", syncViewportSize);
		};
	}, [syncViewportSize]);

	const handleWheel = useCallback(
		(e: React.WheelEvent<HTMLDivElement>) => {
			if (!ref.current) {
				return;
			}

			const rect = ref.current.getBoundingClientRect();
			const pointerX = e.clientX - rect.left;
			const pointerY = e.clientY - rect.top;
			const delta = e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP;
			const targetZoom = clampZoom(zoomLevel + delta);

			if (targetZoom === zoomLevel) {
				return;
			}

			const worldPoint = screenToWorld({
				screenX: pointerX,
				screenY: pointerY,
				offsetX,
				offsetY,
				zoom: zoomLevel,
			});

			const anchored = worldToScreen({
				worldX: worldPoint.x,
				worldY: worldPoint.y,
				offsetX: 0,
				offsetY: 0,
				zoom: targetZoom,
			});

			setViewportTransform({
				zoomLevel: targetZoom,
				offsetX: pointerX - anchored.x,
				offsetY: pointerY - anchored.y,
			});
		},
		[offsetX, offsetY, setViewportTransform, zoomLevel],
	);

	const worldTransform = useMemo(
		() => `translate(${offsetX}px, ${offsetY}px) scale(${zoomLevel})`,
		[offsetX, offsetY, zoomLevel],
	);

	return (
		<div className="h-full w-full relative overflow-visible pointer-events-auto">
			<div
				ref={ref}
				className={clsx("h-full w-full relative bg-debug-4 overflow-hidden")}
				id="editor-grid-container"
				onWheel={handleWheel}
				style={{
					touchAction: "none",
				}}
			>
				<div
					className="absolute inset-0"
					style={{
						transform: worldTransform,
						transformOrigin: "0 0",
					}}
				>
					<EditorGridBackground cellClassName="fill-primary-300/0 stroke-2 stroke-foreground-normal/25 w-full h-full" />
					<AddCellsLayer />
					<div className="w-auto h-auto">
						{elementsList.map((display) => (
							<Note id={display.id} key={display.id} fullscreen={false} />
						))}
					</div>
				</div>
				{children}
			</div>
		</div>
	);
}
