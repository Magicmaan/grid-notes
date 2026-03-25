import { Rectangle } from "@timohausmann/quadtree-ts";
import { Vector2D, type Vector2DLike } from "@/lib/utils";

export type Note = {
	id: string;
	title: string;
	content: string;
	createdAt: Date;
	updatedAt: Date;
};

export type NoteDisplay_ = {
	x: number;
	y: number;
	width: number;
	height: number;
	center: () => { x: number; y: number };
	noteId: string;
	note: Note;
};

class NoteDisplay extends Rectangle {
	noteId: string;
	note: Note;

	constructor(
		x: number,
		y: number,
		width: number,
		height: number,
		noteId: string,
		note: Note,
	) {
		super({ x, y, width, height });
		this.noteId = noteId;
		this.note = note;
	}

	center(): Vector2D {
		return new Vector2D(this.x + this.width / 2, this.y + this.height / 2);
	}

	cornerFromCenter(position: Vector2DLike): Vector2D {
		return Vector2D.from(position).subtract({
			x: this.width / 2,
			y: this.height / 2,
		});
	}

	position(): Vector2D {
		return new Vector2D(this.x, this.y);
	}

	size(): Vector2D {
		return new Vector2D(this.width, this.height);
	}

	updatePosition(newPosition: Vector2DLike) {
		this.x = newPosition.x;
		this.y = newPosition.y;
	}
}

export { NoteDisplay };
