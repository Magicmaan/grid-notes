import { clsx } from "clsx";
import {
	useCallback,
	useEffect,
	useEffectEvent,
	useRef,
	useState,
} from "react";
import Note from "@/app/components/note";
import { useEditorGridStore } from "@/app/providers/grid-provider";
import ReactGridLayout, { useContainerWidth } from "react-grid-layout";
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
		const node = containerRef.current;
		if (!node) return;

		node.addEventListener("mouseleave", handleMouseUp);
		node.addEventListener("mouseup", handleMouseUp);
		node.addEventListener("mousedown", handleMouseDown);
		node.addEventListener("mousemove", handleMouseMove);

		return () => {
			node.removeEventListener("mouseleave", handleMouseUp);
			node.removeEventListener("mouseup", handleMouseUp);
			node.removeEventListener("mousedown", handleMouseDown);
			node.removeEventListener("mousemove", handleMouseMove);
		};
	}, [containerRef]);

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
			setViewportSize?.({
				width: containerRef.current.clientWidth,
				height: containerRef.current.clientHeight,
			});
		};

		handleResize();
		window.addEventListener("resize", handleResize);
		return () => {
			window.removeEventListener("resize", handleResize);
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
		setViewportSize,
		elements,
	} = gridCtx;

	const { mouseDown } = useGridPanAndSnap({
		containerRef: ref,
		disabled: noteIsDragging || noteIsResizing,
	});
	useGridViewportResize({ containerRef: ref, setViewportSize });
	useWheelZoom({ zoomLevel, setZoomLevel });

	return (
		<div ref={ref} className="h-full w-full relative overflow-visible">
			<div
				className={clsx(
					"flex h-full relative overflow-visible translate-x-(--scroll-x) translate-y-(--scroll-y)  duration-300 ease-out select-none",
					!mouseDown && "transition-transform",
				)}
				id="editor-grid-container"
				style={{
					scrollSnapType: "both mandatory",
				}}
			>
				{Object.values(elements).map((display) => (
					<Note
						key={display.note.id}
						id={display.noteId}
						// display={display}
						updateNoteDisplay={(_updatedDisplay) => {
							//   updateElement(display.noteId, updatedDisplay)
						}}
					/>
				))}
				{children}
			</div>
		</div>
	);
}
