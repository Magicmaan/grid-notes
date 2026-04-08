import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import Editor from "./editor";
import { ScrollTrigger } from "gsap/ScrollTrigger";
export default function NoteContent() {
	const ref = useRef<HTMLDivElement>(null);

	const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
		const target = e.currentTarget as HTMLDivElement;
		console.log("Scroll event:", target.scrollTop);
		const currentScrollY =
			getComputedStyle(target).getPropertyValue("--scroll-y");
		console.log("Current scrollY from CSS variable:", currentScrollY);
		if (isNaN(currentScrollY)) {
			console.warn("Invalid scrollY value, defaulting to 0");
			return;
		}
		console.log("Current scrollY:", currentScrollY);

		const scrollY = parseFloat(currentScrollY);

		const newScrollY = scrollY - e.deltaY;

		target.style.setProperty("--scroll-y", `${newScrollY}px`);

		e.preventDefault();
		e.stopPropagation();
	};

	return (
		<div
			ref={ref}
			className="bg-primary-100 w-full h-auto min-h-full! overflow-x-auto overflow-y-auto scroll-m-0 scroll-p-0 rounded-2xl translate-y-(--scroll-y) p-8 ([--scroll-y:192px]) transition-transform duration-300 ease-out"
			onWheel={onScroll}
			onScroll={(e) => e.preventDefault()}
			id="note-content"
		>
			<Editor />
		</div>
	);
}
