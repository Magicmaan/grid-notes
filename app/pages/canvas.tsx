import { useSpotlight } from "@/hooks/use-spotlight";
import { useRef } from "react";
import EditorGrid from "../components/canvas/grid";

export default function Canvas() {
	const containerRef = useRef<HTMLDivElement>(null);

	// Initialize spotlight effect with default configuration
	useSpotlight(containerRef, {
		enabled: true,
		radius: 150,
		falloff: 50,
	});

	return (
		<div ref={containerRef} className="flex-1 relative h-full overflow-hidden ">
			<EditorGrid></EditorGrid>
		</div>
	);
}
