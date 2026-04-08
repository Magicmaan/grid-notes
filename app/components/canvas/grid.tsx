import { GridBackground } from "react-grid-layout/extras";
import { clsx } from "clsx";
import {
	useCallback,
	useEffect,
	useEffectEvent,
	useRef,
	useState,
} from "react";
import Note from "@/components/note";
import { useEditorGridStore } from "@/providers/grid-provider";
import ReactGridLayout, {
	horizontalCompactor,
	ResponsiveGridLayout,
	noCompactor,
	useContainerWidth,
	GridLayout,
	verticalCompactor,
	ResizeHandleAxis,
} from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import { useWindowSize } from "@uidotdev/usehooks";
import EditorGridBackground from "./background";
import Draggable from "react-draggable";
function getScrollPosition(node: HTMLDivElement) {
	return {
		x: parseFloat(getComputedStyle(node).getPropertyValue("--scroll-x") || "0"),
		y: parseFloat(getComputedStyle(node).getPropertyValue("--scroll-y") || "0"),
	};
}

function snapValue(value: number, size: number) {
	const remainder = value % size;
	if (Math.abs(remainder) < size / 2) {
		return value - remainder;
	}

	return value + (size - Math.abs(remainder)) * (remainder > 0 ? 1 : -1);
}

function useGridPanAndSnap({
	containerRef,
	disabled,
	speed = 4,
	snapX = 500,
	snapY = 50,
}: {
	containerRef: React.RefObject<HTMLDivElement | null>;
	disabled: boolean;
	speed?: number;
	snapX?: number;
	snapY?: number;
}) {
	const [mouseDown, setMouseDown] = useState(false);
	const scrollPositionRef = useRef({ x: 0, y: 0 });
	const rafPendingRef = useRef(false);

	const flushScrollStyles = useCallback(() => {
		if (!containerRef.current) return;
		containerRef.current.style.setProperty(
			"--scroll-x",
			`${scrollPositionRef.current.x}px`,
		);
		containerRef.current.style.setProperty(
			"--scroll-y",
			`${scrollPositionRef.current.y}px`,
		);
	}, [containerRef]);

	const scheduleFlush = useCallback(() => {
		if (rafPendingRef.current) return;
		rafPendingRef.current = true;
		requestAnimationFrame(() => {
			rafPendingRef.current = false;
			flushScrollStyles();
		});
	}, [flushScrollStyles]);

	const handleMouseDown = useEffectEvent(() => {
		if (disabled || !containerRef.current) return;
		scrollPositionRef.current = getScrollPosition(containerRef.current);
		setMouseDown(true);
	});

	const handleMouseMove = useEffectEvent((e: MouseEvent) => {
		if (!mouseDown || disabled) return;
		scrollPositionRef.current.x += e.movementX * speed;
		scrollPositionRef.current.y += e.movementY * speed;
		scheduleFlush();
		e.preventDefault();
	});

	const handleMouseUp = useEffectEvent(() => {
		if (!mouseDown || disabled || !containerRef.current) return;
		scrollPositionRef.current = {
			x: snapValue(scrollPositionRef.current.x, snapX),
			y: snapValue(scrollPositionRef.current.y, snapY),
		};
		requestAnimationFrame(flushScrollStyles);
		rafPendingRef.current = false;
		setMouseDown(false);
	});

	useEffect(() => {
		const appContent = document.getElementById("app-content");
		if (!appContent) return;

		appContent.addEventListener("mouseleave", handleMouseUp);
		appContent.addEventListener("mouseup", handleMouseUp);
		appContent.addEventListener("mousedown", handleMouseDown);
		appContent.addEventListener("mousemove", handleMouseMove);

		return () => {
			appContent.removeEventListener("mouseleave", handleMouseUp);
			appContent.removeEventListener("mouseup", handleMouseUp);
			appContent.removeEventListener("mousedown", handleMouseDown);
			appContent.removeEventListener("mousemove", handleMouseMove);
		};
	}, []);

	return { mouseDown };
}

function useGridViewportResize({
	containerRef,
	setViewportSize,
}: {
	containerRef: React.RefObject<HTMLDivElement | null>;
	setViewportSize?: (size: { width: number; height: number }) => void;
}) {
	useEffect(() => {
		const handleResize = () => {
			if (!containerRef.current) return;
			console.log(
				"resizing grid viewport",
				containerRef.current.clientWidth,
				containerRef.current.clientHeight,
			);
			setViewportSize?.({
				width: containerRef.current.clientWidth,
				height: containerRef.current.clientHeight,
			});
		};
		console.log("setting up grid viewport resize listener");
		handleResize();

		const appContent = document.getElementById("app-content");
		if (!appContent) return;

		appContent.addEventListener("resize", handleResize);
		return () => {
			appContent.removeEventListener("resize", handleResize);
		};
	}, [containerRef, setViewportSize]);
}

function useWheelZoom({
	zoomLevel,
	setZoomLevel,
}: {
	zoomLevel: number;
	setZoomLevel: (zoom: number) => void;
}) {
	const zoomRef = useRef(zoomLevel);

	useEffect(() => {
		zoomRef.current = zoomLevel;
	}, [zoomLevel]);

	useEffect(() => {
		const onScroll = (e: WheelEvent) => {
			const delta = e.deltaY < 0 ? 0.1 : -0.1;
			setZoomLevel(zoomRef.current + delta);
		};

		window.addEventListener("wheel", onScroll);
		return () => {
			window.removeEventListener("wheel", onScroll);
		};
	}, [setZoomLevel]);
}

export default function EditorGrid({
	children,
}: {
	children?: React.ReactNode;
}) {
	const ref = useRef<HTMLDivElement>(null);
	const gridCtx = useEditorGridStore();
	const {
		isDragging: noteIsDragging,
		isResizing: noteIsResizing,
		zoomLevel,
		setZoomLevel,
		viewportSize,
		setViewportSize,
		elements,
		columns,
		rowHeight,
		margin,
	} = gridCtx;
	useGridViewportResize({ containerRef: ref, setViewportSize });
	// useGridPanAndSnap({
	// 	containerRef: ref,
	// 	disabled: noteIsDragging || noteIsResizing,
	// });
	useWheelZoom({ zoomLevel, setZoomLevel });
	const { mounted } = useContainerWidth();
	const layout = Object.values(elements).map((display, idx) => ({
		i: display.id,
		x: idx * 1,
		y: 1,
		w: 2,
		h: 1,
		resizeHandles: [
			"s",
			"w",
			"e",
			"n",
			"sw",
			"nw",
			"se",
			"ne",
		] as ResizeHandleAxis[],
		static: display.stat,
	}));

	console.log("Rendering EditorGrid with elements:", elements);

	return (
		<div className="h-full w-full relative overflow-visible pointer-events-auto">
			<div
				ref={ref}
				className={clsx("h-96! w-full relative ")}
				id="editor-grid-container"
				style={{
					scrollSnapType: "both mandatory",
				}}
			>
				<EditorGridBackground cellClassName="fill-primary-300/0 stroke-2 stroke-foreground-normal/25" />
				{mounted && (
					<div className="bg-debug-1 w-auto h-auto">
						{Object.values(elements).map((display, i) => (
							<Note id={display.id} key={display.id} fullscreen={false} />
						))}
					</div>
				)}
				{children}
			</div>
		</div>
	);
}
