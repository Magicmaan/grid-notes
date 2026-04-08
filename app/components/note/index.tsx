import { clsx } from "clsx";
import { useCallback, useRef, useState } from "react";
import { Rnd } from "react-rnd";
import { toVector2D as t2d, Vector2D } from "@/lib/utils";
import { useEditorGridStore } from "../../providers/grid-provider";
import type { NoteDisplay } from "../../types";
import { Quadtree } from "@timohausmann/quadtree-ts";

import { useThrottle } from "@uidotdev/usehooks";
import React from "react";
import { NavLink, useNavigate, useParams } from "react-router";
import { set } from "zod";
import NotePreview from "./preview";
import NoteHeader from "./header";
import NoteContent from "./content";

type NoteProps = {
	id?: string;
	fullscreen: boolean;
};

function Note({ id: _id, fullscreen }: NoteProps) {
	const params = useParams();
	const id = _id || params.id;

	const { getElement, expandedNoteId, setExpandedNoteId } =
		useEditorGridStore();
	const nav = useNavigate();
	if (!id) {
		console.error("No note ID provided");
		return null;
	}
	const elem = getElement(id);
	if (!elem) {
		console.error(`No note found with ID: ${id}`);
		return null;
	}

	if (!fullscreen) {
		return <NotePreview element={elem} />;
	}
	return (
		<div
			className="w-full h-full flex flex-col items-center justify-center bg-background-100 fullscreen-note note relative"
			id={`note-${id}`}
			key={id}
		>
			<button
				type="button"
				className="absolute top-4 right-4 bg-background-100 text-foreground-bold px-4 py-2 rounded pointer-events-auto cursor-pointer z-50"
				onClick={() => nav("/editor")}
			>
				Close
			</button>
			<NoteHeader />
			<NoteContent />
		</div>
	);
}

// const Note = React.memo(_Note);

export default Note;
