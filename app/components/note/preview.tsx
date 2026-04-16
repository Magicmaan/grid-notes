import { clsx } from "clsx";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toVector2D as t2d } from "@/lib/utils";
import type { Vector2DLike } from "@/lib/utils";
import { useEditorGridStore } from "@/providers/editor/store";
import { NoteDisplay } from "../../types";
import { useThrottle } from "@uidotdev/usehooks";
import { useNavigate } from "react-router";
import { useAnimate, useTransform } from "framer-motion";

const DEFAULT_GRID_SIZE = 16;
const DRAG_THRESHOLD_PX = 4;
// snapping is driven by grid cell dimensions now

const snapToMultiple = (num: number, multiple: number) =>
	Math.round(num / multiple) * multiple;

export default function NotePreview({ element }: { element: NoteDisplay }) {
	const expandedNoteId = useEditorGridStore((s) => s.expandedNoteId);
	const setIsDragging = useEditorGridStore((s) => s.setIsDragging);
	const updateElement = useEditorGridStore((s) => s.updateElement);
	const [gridSizeWidth, gridSizeHeight] = useEditorGridStore((s) => s.gridSize);
	const zoomLevel = useEditorGridStore((s) => s.zoomLevel);
	const nav = useNavigate();

	const wrapperRef = useRef<HTMLDivElement>(null);
	const buttonRef = useRef<HTMLButtonElement>(null);
	const elementRef = useRef(element);
	const rafRef = useRef<number | null>(null);
	const removeWindowListenersRef = useRef<(() => void) | null>(null);

	const sessionRef = useRef({
		active: false,
		pointerId: -1,
		startClientX: 0,
		startClientY: 0,
		startPixelX: 0,
		startPixelY: 0,
		deltaPixelX: 0,
		deltaPixelY: 0,
		didDrag: false,
	});

	const cellWidth = Math.max(1, gridSizeWidth || DEFAULT_GRID_SIZE);
	const cellHeight = Math.max(1, gridSizeHeight || DEFAULT_GRID_SIZE);
	const safeZoom = Math.max(zoomLevel, 0.001);
	const [isExpanding, setIsExpanding] = useState(false);
	// const pixelWidth = useMemo(
	// 	() => element.width * cellWidth,
	// 	[cellWidth, element.width],
	// );
	// const pixelHeight = useMemo(
	// 	() => element.height * cellHeight,
	// 	[cellHeight, element.height],
	// );
	const pixelSize = useMemo(() => {
		if (isExpanding) {
			return t2d([cellWidth, cellHeight]);
		}
		return t2d([element.width * cellWidth, element.height * cellHeight]);
	}, [cellHeight, cellWidth, element.height, element.width, isExpanding]);
	const pixelUnit = useMemo(() => (isExpanding ? "" : "px"), [isExpanding]);

	const offset = useMemo(() => {
		if (isExpanding) {
			return t2d([0, 0]);
		}
		return t2d([element.x * cellWidth, element.y * cellHeight]);
	}, [cellWidth, cellHeight, element.x, element.y, isExpanding]);

	const [scope, animate] = useAnimate();

	useEffect(() => {
		if (!wrapperRef.current) {
			return;
		}
		if (isExpanding) {
			animate(
				wrapperRef.current,
				{
					width: `100%`,
					height: `100%`,
					transform: `translate3d(0, 0, 0)`,
					willChange: "width, height, transform",
					borderRadius: "0px",
				},
				{
					duration: 0.5,
					ease: "easeOut",
				},
			);
		}
	}, [animate, isExpanding]);

	useEffect(() => {
		elementRef.current = element;
	}, [element]);

	const renderAtPixelPosition = useCallback(
		(pixelX: number, pixelY: number) => {
			if (!wrapperRef.current) {
				return;
			}

			wrapperRef.current.style.transform = `translate3d(${pixelX}${pixelUnit}, ${pixelY}${pixelUnit}, 0)`;
			wrapperRef.current.style.width = `${pixelSize.x}${pixelUnit}`;
			wrapperRef.current.style.height = `${pixelSize.y}${pixelUnit}`;
			wrapperRef.current.style.willChange = "transform";
		},
		[pixelSize, pixelUnit],
	);

	const renderFromStore = useCallback(() => {
		const current = elementRef.current;
		renderAtPixelPosition(current.x * cellWidth, current.y * cellHeight);
		if (wrapperRef.current) {
			wrapperRef.current.style.willChange = "auto";
		}
	}, [cellWidth, cellHeight, renderAtPixelPosition]);

	const cancelPendingFrame = useCallback(() => {
		if (rafRef.current !== null) {
			cancelAnimationFrame(rafRef.current);
			rafRef.current = null;
		}
	}, []);

	const scheduleRenderFromSession = useCallback(() => {
		if (rafRef.current !== null) {
			return;
		}

		rafRef.current = requestAnimationFrame(() => {
			rafRef.current = null;
			const session = sessionRef.current;
			renderAtPixelPosition(
				session.startPixelX + session.deltaPixelX,
				session.startPixelY + session.deltaPixelY,
			);
		});
	}, [renderAtPixelPosition]);

	const clearPointerCapture = useCallback(() => {
		if (
			wrapperRef.current &&
			sessionRef.current.pointerId >= 0 &&
			wrapperRef.current.hasPointerCapture(sessionRef.current.pointerId)
		) {
			wrapperRef.current.releasePointerCapture(sessionRef.current.pointerId);
		}
	}, []);

	const removeWindowListeners = useCallback(() => {
		removeWindowListenersRef.current?.();
		removeWindowListenersRef.current = null;
	}, []);

	const finalizeSession = useCallback(
		(shouldCommit: boolean) => {
			if (!sessionRef.current.active) {
				return;
			}

			const current = elementRef.current;
			let didCommit = false;
			if (shouldCommit && sessionRef.current.didDrag) {
				const candidatePixelX =
					sessionRef.current.startPixelX + sessionRef.current.deltaPixelX;
				const candidatePixelY =
					sessionRef.current.startPixelY + sessionRef.current.deltaPixelY;

				const snappedPixelX = snapToMultiple(candidatePixelX, cellWidth);
				const snappedPixelY = snapToMultiple(candidatePixelY, cellHeight);

				if (snappedPixelX >= 0 && snappedPixelY >= 0) {
					const snappedX = snappedPixelX / cellWidth;
					const snappedY = snappedPixelY / cellHeight;

					// Apply snapped position visually immediately to avoid stale-prop snapback.
					renderAtPixelPosition(snappedPixelX, snappedPixelY);

					updateElement(
						current.id,
						new NoteDisplay({
							x: snappedX,
							y: snappedY,
							width: current.width,
							height: current.height,
							note: current.note,
							stat: current.stat,
						}),
					);
					didCommit = true;
				}
			}

			cancelPendingFrame();
			removeWindowListeners();
			clearPointerCapture();

			sessionRef.current.active = false;
			sessionRef.current.pointerId = -1;
			sessionRef.current.deltaPixelX = 0;
			sessionRef.current.deltaPixelY = 0;
			sessionRef.current.didDrag = false;

			setIsDragging(false);
			if (!didCommit) {
				renderFromStore();
			}
		},
		[
			cancelPendingFrame,
			cellWidth,
			cellHeight,
			clearPointerCapture,
			removeWindowListeners,
			renderAtPixelPosition,
			renderFromStore,
			setIsDragging,
			updateElement,
		],
	);

	const onDoubleClick = useCallback(() => {
		console.log("Double click on note", element.id);
		if (!buttonRef.current) {
			console.warn("Button ref not set on double click");
			return;
		}
		setIsExpanding(true);
		setTimeout(() => {
			nav(`/note/${element.id}`);
		}, 5000);
	}, [element.id]);

	const handlePointerDown = useCallback(
		(e: React.PointerEvent<HTMLDivElement>) => {
			e.stopPropagation();
			if (e.button !== 0 || sessionRef.current.active) {
				return;
			}

			const current = elementRef.current;
			sessionRef.current.active = true;
			sessionRef.current.pointerId = e.pointerId;
			sessionRef.current.startClientX = e.clientX;
			sessionRef.current.startClientY = e.clientY;
			sessionRef.current.startPixelX = current.x * cellWidth;
			sessionRef.current.startPixelY = current.y * cellHeight;
			sessionRef.current.deltaPixelX = 0;
			sessionRef.current.deltaPixelY = 0;
			sessionRef.current.didDrag = false;

			e.currentTarget.setPointerCapture(e.pointerId);
			renderAtPixelPosition(
				sessionRef.current.startPixelX,
				sessionRef.current.startPixelY,
			);

			const onWindowPointerMove = (evt: PointerEvent) => {
				if (
					!sessionRef.current.active ||
					evt.pointerId !== sessionRef.current.pointerId
				) {
					return;
				}

				if (evt.buttons === 0) {
					finalizeSession(true);
					return;
				}

				const deltaClientX = evt.clientX - sessionRef.current.startClientX;
				const deltaClientY = evt.clientY - sessionRef.current.startClientY;
				const distance = Math.hypot(deltaClientX, deltaClientY);

				if (!sessionRef.current.didDrag && distance < DRAG_THRESHOLD_PX) {
					return;
				}

				if (!sessionRef.current.didDrag) {
					sessionRef.current.didDrag = true;
					setIsDragging(true);
				}

				sessionRef.current.deltaPixelX = deltaClientX / safeZoom;
				sessionRef.current.deltaPixelY = deltaClientY / safeZoom;
				scheduleRenderFromSession();
			};

			const onWindowPointerUp = (evt: PointerEvent) => {
				if (
					!sessionRef.current.active ||
					evt.pointerId !== sessionRef.current.pointerId
				) {
					return;
				}

				const deltaClientX = evt.clientX - sessionRef.current.startClientX;
				const deltaClientY = evt.clientY - sessionRef.current.startClientY;
				const distance = Math.hypot(deltaClientX, deltaClientY);
				if (!sessionRef.current.didDrag && distance >= DRAG_THRESHOLD_PX) {
					sessionRef.current.didDrag = true;
					setIsDragging(true);
				}
				sessionRef.current.deltaPixelX = deltaClientX / safeZoom;
				sessionRef.current.deltaPixelY = deltaClientY / safeZoom;

				finalizeSession(true);
			};

			const onWindowPointerCancel = (evt: PointerEvent) => {
				if (
					!sessionRef.current.active ||
					evt.pointerId !== sessionRef.current.pointerId
				) {
					return;
				}

				finalizeSession(sessionRef.current.didDrag);
			};

			const onWindowBlur = () => {
				if (!sessionRef.current.active) {
					return;
				}
				finalizeSession(sessionRef.current.didDrag);
			};

			window.addEventListener("pointermove", onWindowPointerMove, true);
			window.addEventListener("pointerup", onWindowPointerUp, true);
			window.addEventListener("pointercancel", onWindowPointerCancel, true);
			window.addEventListener("blur", onWindowBlur, true);

			removeWindowListenersRef.current = () => {
				window.removeEventListener("pointermove", onWindowPointerMove, true);
				window.removeEventListener("pointerup", onWindowPointerUp, true);
				window.removeEventListener(
					"pointercancel",
					onWindowPointerCancel,
					true,
				);
				window.removeEventListener("blur", onWindowBlur, true);
			};
		},
		[
			cellWidth,
			cellHeight,
			finalizeSession,
			renderAtPixelPosition,
			safeZoom,
			scheduleRenderFromSession,
			setIsDragging,
		],
	);

	useEffect(() => {
		if (!sessionRef.current.active) {
			renderFromStore();
		}
	}, [renderFromStore]);

	const finalizeOnUnmountRef = useRef(finalizeSession);

	useEffect(() => {
		finalizeOnUnmountRef.current = finalizeSession;
	}, [finalizeSession]);

	useEffect(() => {
		return () => {
			finalizeOnUnmountRef.current(false);
		};
	}, []);

	return (
		<div
			ref={wrapperRef}
			className="absolute note flex p-1 "
			id={`note-${element.id}`}
			onPointerDown={handlePointerDown}
			style={{
				transform: `translate3d(${offset.x}${pixelUnit}, ${offset.y}${pixelUnit}, 0)`,
				width: `${pixelSize.x}${pixelUnit}`,
				height: `${pixelSize.y}${pixelUnit}`,
				willChange: "auto",
			}}
		>
			<button
				ref={buttonRef}
				type="button"
				// ondouble not working, but function is good
				onDoubleClick={onDoubleClick}
				className={clsx(
					"bg-primary-300 rounded-lg flex-1 border-2 border-foreground-muted/25 data-[closest=true]:bg-primary-200 select-none react-grid-item-content note",
					"aria-expanded:bg-primary-300",
					"pointer-events-auto z-100",
				)}
				aria-expanded={expandedNoteId === element.id}
				key={element.id}
				id={`note-${element.id}`}
			>
				test
			</button>
		</div>
	);
}
