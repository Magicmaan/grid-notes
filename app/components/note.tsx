import { clsx } from "clsx";
import { useCallback, useRef, useState } from "react";
import { Rnd } from "react-rnd";
import { toVector2D as t2d, Vector2D } from "@/lib/utils";
import { useEditorGridStore } from "../providers/grid-provider";
import type { NoteDisplay } from "../types";
import { Quadtree } from "@timohausmann/quadtree-ts";

import { useThrottle } from "@uidotdev/usehooks";
import React from "react";

type Vector2DLike =
	| {
			x: number;
			y: number;
	  }
	| [number, number];

function useClosestElements() {}

function useNoteMove() {}

function useNoteResize() {}

function useNoteSnap() {}

export function useSurroundingNotes({
	tree,
	position,
	size,
	id,
}: {
	tree: Quadtree<NoteDisplay>;
	position: Vector2DLike;
	size: Vector2DLike;
	id: string;
}) {
	const throttledPosition = t2d(useThrottle(position, 100));

	const surrounding = tree.retrieve({
		x: throttledPosition.x,
		y: throttledPosition.y,
		width: t2d(size).x,
		height: t2d(size).y,
		qtIndex: () => [0, 1, 2, 3],
	});
	return surrounding.filter((obj) => obj.noteId !== id);
}
const dist = (a: number, b: number) => Math.abs(a - b);
function _Note({
	id,
}: {
	id: string;
	updateNoteDisplay: (updatedDisplay: NoteDisplay) => void;
}) {
	const {
		setIsDragging,
		setIsResizing,
		zoomLevel,
		tree,
		updateElement,
		getElement,
	} = useEditorGridStore();
	const [position, setPosition] = useState({ x: 0, y: 0 });
	const surroundingElements = useSurroundingNotes({
		tree,
		position,
		size: { x: 0, y: 0 },
		id,
	});
	const closestElement = useRef<[NoteDisplay, number] | null>(null);

	const surroundingWithoutSelf = useCallback(
		(x, y, width, height) => {
			const surrounding = tree.retrieve({
				x: x,
				y: y,
				width: width,
				height: height,
				qtIndex: () => [0, 1, 2, 3],
			});
			console.log(
				"surrounding",
				surrounding.map((s) => s.note.title),
			);
			return surrounding.filter((obj) => obj.noteId !== id);
		},
		[tree, id],
	);

	var elem = getElement(id);
	if (!elem) {
		return null;
	}
	// todo
	const toggleMaximize = () => {};
	const note = elem.note;

	return (
		<Rnd
			data-id={id}
			scale={1}
			dragGrid={new Vector2D(16, 16).scale(1 / (zoomLevel + 1)).toArray()}
			resizeGrid={[8, 8]}
			className={`p-4 h-full w-full row-span-4 cursor-pointer rounded-2xl border-2 border-white bg-black/25 scale-50`}
			style={{
				scale: zoomLevel + 1,
			}}
			onClick={(e) => {
				toggleMaximize();
				e.stopPropagation();
			}}
			onMouseDown={(e) => {
				e.stopPropagation();
				e.preventDefault();
			}}
			onDrag={(e, _position) => {
				if (!elem) return;
				const newPosition = new Vector2D(_position.x, _position.y);

				setPosition(newPosition);
				// const surroundingWithoutSelf = surrounding.filter((obj) => obj.noteId !== id)
				var distanceSorted = surroundingElements.sort(
					(a, b) =>
						b.position().distanceTo(newPosition) -
						a.position().distanceTo(newPosition),
				);
				console.log(
					"surrounding",
					distanceSorted.map((s) => [
						s.note.title,
						s.position().distanceTo(newPosition),
					]),
				);
				const closest = distanceSorted[distanceSorted.length - 1];
				closestElement.current = [
					closest,
					closest
						.position()
						.distanceTo(
							newPosition.add({ x: elem.width / 2, y: elem.height / 2 }),
						),
				];

				const element = document.querySelector(`[data-id="${closest.noteId}"]`);
				if (!element) return;

				element.classList.add("bg-green-500");
				setTimeout(() => {
					element.classList.remove("bg-green-500");
				}, 500);

				e.preventDefault();
				e.stopPropagation();
			}}
			onMouseUp={(e) => {
				e.preventDefault();
				e.stopPropagation();
			}}
			onDragStop={(_, _position) => {
				setIsDragging(false);

				if (!elem) return;

				const newPosition = t2d(_position);
				if (closestElement.current) {
					console.log(
						"Closest element:",
						closestElement.current[0].note.title,
						"Distance:",
						closestElement.current[1],
					);
					if (closestElement.current[1] < 2048) {
						const x_distance = dist(
							closestElement.current[0].center().x,
							newPosition.x + elem.width / 2,
						);
						newPosition.x +=
							x_distance *
							(closestElement.current[0].center().x >
							newPosition.x + elem.width / 2
								? 1
								: -1);
						// y = dist(closestElement.current[0].y, elem.y) < 64 ? closestElement.current[0].y : y
						console.log("snapping to ", closestElement.current[0].note.title);
						// x += elem.width / 2
						// y -= elem.height / 2
					}
				}

				const n = Object.assign(
					{},
					elem,
					newPosition.toObject(),
				) as NoteDisplay;

				updateElement(id, n);
				closestElement.current = null;
			}}
			onDragStart={() => {
				console.log("drag start");
				setIsDragging(true);
			}}
			onResizeStart={() => {
				console.log("resize start");
				setIsResizing(true);
			}}
			onResizeStop={(_e, _d, ref, _c, position) => {
				if (!elem) return;
				setIsResizing(false);

				const n = {
					...elem,
					width: ref.offsetWidth,
					height: ref.offsetHeight,
					x: position.x,
					y: position.y,
				} as NoteDisplay;

				updateElement(id, n);
			}}
			onResize={(e, _d, _r, _de, _p) => {
				// updateNoteDisplay({
				//   ...display,
				//   width: ref.offsetWidth,
				//   height: ref.offsetHeight,
				// })
				e.preventDefault();
				e.stopPropagation();
			}}
			size={{ width: elem.width, height: elem.height }}
			position={{ x: elem.x, y: elem.y }}
			default={{
				x: 100,
				y: 100,
				width: 300,
				height: 200,
			}}
		>
			<div
				className={clsx(
					"bg-black/50 w-full h-full rounded-2xl data-[closest=true]:bg-green-500",
				)}
			>
				<h2 className="text-lg font-bold">{note.title}</h2>
				<p>{note.content}</p>
			</div>
		</Rnd>
	);
}

const Note = React.memo(_Note);

export default Note;
