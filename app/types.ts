import { Rectangle } from "@timohausmann/quadtree-ts";
import { Vector2D, type Vector2DLike } from "@/lib/utils";

export type Note = {
	id: string;
	title: string;
	content: string;
	createdAt: Date;
	updatedAt: Date;
};

class NoteDisplay extends Rectangle {
	id: string;
	note: Note;
	stat: boolean = false;
	// position is in grid position, not absolute pixels
	//   x: number;
	//   y: number
	//   width: number;
	//   height: number;
	constructor({
		x,
		y,
		width,
		height,
		note,
		stat = false,
	}: {
		x: number;
		y: number;
		width: number;
		height: number;
		note: Note;
		stat?: boolean;
	}) {
		super({ x, y, width, height });
		this.id = note.id;
		this.note = note;
		this.stat = stat;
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
