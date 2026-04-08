# Grid Spotlight Data Model

## State Management

### EditorGridStore Extensions
```typescript
interface EditorGridContextType {
  // ... existing fields ...

  // Spotlight state
  spotlightEnabled: boolean;
  setSpotlightEnabled: (enabled: boolean) => void;

  mousePosition: Vector2D | null;
  setMousePosition: (pos: Vector2D | null) => void;

  spotlightRadius: number;
  setSpotlightRadius: (radius: number) => void;

  spotlightFalloff: number;
  setSpotlightFalloff: (falloff: number) => void;
}

interface Vector2D {
  x: number;
  y: number;
}
```

## Configuration Object

### SpotlightConfig
```typescript
interface SpotlightConfig {
  enabled: boolean;
  radius: number;        // Default: 150 pixels
  falloff: number;       // Default: 50 pixels (gradient width)
  hardEdge: boolean;    // Default: false
}
```

## Rendering Data

### SVG Mask/Gradient
- RadialGradient element for opacity falloff
- Mask element to clip grid rendering
- Dynamic cx, cy attributes based on mouse position
- Dynamic r attribute based on spotlight radius

## Performance Optimizations

### Debouncing
- Mouse position updates: debounce or use RAF
- Spotlight radius/falloff changes: immediate application

### Memoization
- SVG gradient generation memoized on mouse position
- SVG mask path generation memoized on viewport size
