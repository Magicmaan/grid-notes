import { clsx } from "clsx";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { Rnd } from "react-rnd";
import { toVector2D as t2d, Vector2D, Vector2DLike } from "@/lib/utils";
import { useEditorGridStore } from "../../providers/grid-provider";
import type { NoteDisplay } from "../../types";
import { Quadtree } from "@timohausmann/quadtree-ts";

import { useThrottle } from "@uidotdev/usehooks";
import React from "react";
import { NavLink, useNavigate } from "react-router";
import { set } from "zod";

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
	return surrounding.filter((obj) => obj.id !== id);
}

export default function NotePreview({ element }: { element: NoteDisplay }) {
	const { expandedNoteId } = useEditorGridStore();
	const ref = useRef<HTMLDivElement>(null);
	const buttonRef = useRef<HTMLButtonElement>(null);

	const nav = useNavigate();
	const onDoubleClick = useCallback(() => {
		if (!buttonRef.current) return;
		nav(`/note/${element.id}`);
	}, [element.id, nav]);

	useLayoutEffect(() => {
		if (!ref.current) return;

		ref.current.style.setProperty("--position-x", `${element.x}px`);
		ref.current.style.setProperty("--position-y", `${element.y}px`);
		ref.current.style.setProperty("--note-width", `${element.width}px`);
		ref.current.style.setProperty("--note-height", `${element.height}px`);
	}, [element.x, element.y, element.width, element.height]);

	return (
		<div
			ref={ref}
			className="absolute translate-x-(--position-x) translate-y-(--position-y) w-(--note-width) h-(--note-height) flex outline-1 rounded-lg"
			id={`note-${element.id}`}
			style={
				{
					"--position-x": `${element.x}px`,
					"--position-y": `${element.y}px`,
					"--note-width": `${element.width}px`,
					"--note-height": `${element.height}px`,
				} as React.CSSProperties & Record<string, string>
			}
		>
			<button
				ref={buttonRef}
				type="button"
				onDoubleClick={onDoubleClick}
				className={clsx(
					"bg-primary-300 flex-1 rounded-[inherit] data-[closest=true]:bg-primary-200 select-none react-grid-item-content note",
					"aria-expanded:bg-primary-300",
					"transition-all duration-500 pointer-events-auto z-50",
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
