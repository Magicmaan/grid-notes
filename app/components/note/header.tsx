import { useRef } from "react";

export default function NoteHeader() {
	const ref = useRef<HTMLDivElement>(null);
	return (
		<div
			ref={ref}
			className="w-full bg-primary-100 h-1/3 rounded-2xl absolute flex flex-col -z-10 top-0"
		></div>
	);
}
