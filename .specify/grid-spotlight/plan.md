# Grid Spotlight Implementation Plan

## Technology Stack
- **Framework**: React with TypeScript
- **Rendering**: SVG (existing EditorBackground component)
- **State Management**: Zustand (existing EditorGridStore)
- **Styling**: CSS-in-JS with inline styles
- **Performance**: React useMemo and useCallback for optimization

## Architecture Overview

### Component Modifications
1. **EditorBackground** - Add spotlight masking/gradient logic
2. **EditorGridStore** - Add mouse position tracking state
3. **Editor Container** - Add mouse event listeners

### Key Data Structures
```
Mouse Position: { x: number, y: number }
Spotlight Config: {
  radius: number,      // Radius of visible spotlight (pixels)
  falloffRadius: number, // Gradient falloff distance
  hardEdge: boolean     // Optional: sharp vs smooth edge
}
```

### Implementation Strategy

#### Phase 1: Infrastructure
- Add mouse position state to EditorGridStore
- Add spotlight configuration to EditorGridStore
- Implement mouse event tracking hook

#### Phase 2: Core Spotlight Effect
- Create SVG radial gradient mask based on mouse position
- Integrate mask into EditorBackground rendering
- Implement gradient falloff for smooth edges

#### Phase 3: Polish and Optimization
- Add configurable spotlight parameters
- Optimize rendering performance (memoization, debouncing)
- Add smooth transitions and visual refinements
- Performance testing and optimization

## Code Organization
```
app/
  providers/
    grid-provider.tsx      - Add mouse position & spotlight state
  pages/editor/
    background.tsx         - Add spotlight rendering logic
    index.tsx             - Add mouse event listeners
  hooks/
    use-spotlight.ts      - New: Mouse tracking and spotlight calculation
```

## Performance Considerations
- Use useMemo for distance calculations
- Debounce or throttle mouse position updates if needed
- SVG gradient rendering should be GPU-accelerated
- Consider canvas fallback if SVG performance is insufficient

## Browser Compatibility
- Modern browsers with SVG radial gradient support
- Fallback: no spotlight effect on older browsers
