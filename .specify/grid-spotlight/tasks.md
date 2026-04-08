# Grid Spotlight Feature Tasks

## Feature: Mouse-Following Grid Spotlight

Implement a spotlight effect for the editor grid that shows the grid only within a circular area around the mouse cursor. All cells outside the spotlight radius become invisible.

---

## Phase 1: Setup and Infrastructure

- [X] T001 Create Zustand store state extensions for spotlight in [app/providers/grid-provider.tsx](app/providers/grid-provider.tsx)
  - Add spotlightEnabled, mousePosition, spotlightRadius, spotlightFalloff state
  - Add setters for each property
  - Default values: radius=150, falloff=50

- [X] T002 Create mouse tracking hook [app/hooks/use-spotlight.ts](app/hooks/use-spotlight.ts)
  - Export hook function useSpotlight
  - Initialize with default spotlight config
  - Support dynamic radius/falloff updates

---

## Phase 2: Core Spotlight Effect

- [X] T003 [P] Implement mouse position tracking in [app/pages/editor/index.tsx](app/pages/editor/index.tsx)
  - Add mousemove event listener to editor container
  - Update mouse position in EditorGridStore
  - Handle mouse enter/leave events
  - File path: app/pages/editor/index.tsx

- [X] T004 [P] Add SVG radial gradient to EditorBackground component [app/pages/editor/background.tsx](app/pages/editor/background.tsx)
  - Create defs section with radialGradient element
  - Gradient centered on mouse position
  - Gradient from radius to falloff zone
  - Set gradient id for reuse

- [X] T005 [P] Integrate spotlight mask into EditorBackground grid rendering [app/pages/editor/background.tsx](app/pages/editor/background.tsx)
  - Apply mask to SVG cells
  - Use gradientUnits="userSpaceOnUse" for proper positioning
  - Update mask cx/cy based on mouse position
  - Update mask r based on spotlight radius

---

## Phase 3: User Story P1 - Mouse-Following Spotlight Visibility

**Story Goal**: Grid cells are only visible within a spotlight radius around the current mouse position.

**Independent Test Criteria**:
- [ ] Grid shows only within spotlight radius of mouse
- [ ] Spotlight follows mouse movement smoothly
- [ ] Grid disappears outside spotlight radius
- [ ] Spotlight works across entire viewport
- [ ] No performance degradation during rapid mouse movement

- [X] T006 [US1] Apply opacity falloff to spotlight gradient [app/pages/editor/background.tsx](app/pages/editor/background.tsx)
  - Use stop elements for smooth gradient transition
  - Inner radius: full opacity
  - Outer radius: zero opacity
  - Falloff gradient width configurable

- [X] T007 [US1] Implement mouse position clamping to viewport bounds [app/pages/editor/index.tsx](app/pages/editor/index.tsx)
  - Ensure mouse position stays within editor container
  - Handle edge cases when mouse is at viewport boundaries
  - Test with different viewport sizes

- [X] T008 [US1] Verify spotlight rendering performance [app/pages/editor/background.tsx](app/pages/editor/background.tsx)
  - Measure frame rate during mouse movement
  - Ensure 60fps rendering
  - Profile SVG gradient updates
  - Optimize if needed

---

## Phase 4: User Story P2 - Configurable Spotlight Parameters

**Story Goal**: Allow customization of spotlight radius and falloff behavior.

**Independent Test Criteria**:
- [ ] Spotlight radius is adjustable
- [ ] Falloff distance is adjustable
- [ ] Changes apply immediately
- [ ] Parameters persist across interactions
- [ ] Default values provide good visual balance

- [ ] T009 [US2] Add spotlight configuration props to EditorBackground [app/pages/editor/background.tsx](app/pages/editor/background.tsx)
  - Accept spotlightRadius prop
  - Accept spotlightFalloff prop
  - Accept spotlightEnabled prop
  - Prop validation and defaults

- [ ] T010 [US2] Create spotlight configuration UI component [app/components/spotlight-config.tsx](app/components/spotlight-config.tsx)
  - Range sliders for radius and falloff
  - Toggle for enabling/disabling spotlight
  - Real-time preview of changes
  - Display current values

- [ ] T011 [P] [US2] Expose configuration controls in Editor layout [app/pages/editor/index.tsx](app/pages/editor/index.tsx)
  - Mount spotlight config component
  - Connect to EditorGridStore
  - Pass config values to EditorBackground

- [ ] T012 [US2] Persist spotlight configuration to localStorage [app/pages/editor/index.tsx](app/pages/editor/index.tsx)
  - Save radius, falloff, enabled state on change
  - Load saved config on component mount
  - Handle missing localStorage (graceful fallback)

---

## Phase 5: User Story P3 - Visual Polish and Optimization

**Story Goal**: Ensure visual quality and performance of the spotlight effect.

**Independent Test Criteria**:
- [X] Spotlight has smooth gradient edges (no visible artifacts)
- [X] No jittering or flickering during mouse movement
- [X] Performance stable across different viewport sizes
- [X] Memory usage remains constant
- [X] Visual appearance matches design intent

- [X] T013 [US3] Optimize SVG gradient rendering with memoization [app/pages/editor/background.tsx](app/pages/editor/background.tsx)
  - Memoize gradient calculation based on mouse position
  - Memoize mask path calculation based on viewport
  - useCallback for event handlers
  - Avoid unnecessary re-renders

- [ ] T014 [US3] Add smooth transitions between spotlight states [app/pages/editor/background.tsx](app/pages/editor/background.tsx)
  - CSS transition for opacity changes
  - Smooth radius transitions when config changes
  - Optional: easing function for non-linear transitions

- [ ] T015 [US3] Handle edge cases and viewport changes [app/pages/editor/index.tsx](app/pages/editor/index.tsx)
  - Spotlight updates when viewport resizes
  - Spotlight behavior when window loses focus
  - Spotlight behavior when mouse leaves viewport
  - Proper cleanup of event listeners

- [X] T016 [US3] Performance testing and optimization [app/pages/editor/background.tsx](app/pages/editor/background.tsx)
  - Profile SVG rendering with DevTools
  - Measure paint times during mouse movement
  - Optimize if paint times exceed 16ms (60fps target)
  - Document performance benchmarks

---

## Phase 6: Polish & Cross-Cutting Concerns

- [ ] T017 Add TypeScript types for spotlight feature [app/types.ts](app/types.ts)
  - Export SpotlightConfig type
  - Export Vector2D type if not already present
  - Document type definitions with JSDoc

- [ ] T018 Add spotlight feature documentation [./SPOTLIGHT.md](./SPOTLIGHT.md)
  - Feature overview and motivation
  - Usage instructions
  - Configuration options reference
  - Performance considerations
  - Browser compatibility notes

- [ ] T019 Add unit tests for spotlight calculations [app/hooks/__tests__/use-spotlight.test.ts](app/hooks/__tests__/use-spotlight.test.ts)
  - Test mouse position tracking
  - Test gradient calculation
  - Test spotlight radius changes
  - Test edge case handling

- [ ] T020 Add integration test for spotlight rendering [app/__tests__/spotlight-integration.test.tsx](__tests__/spotlight-integration.test.tsx)
  - Test full spotlight flow
  - Test performance under rapid updates
  - Test configuration persistence

---

## Implementation Dependencies

```
Phase 1 (T001-T002) → Phase 2 (T003-T005) → Phase 3 (T006-T008)
                                             ↓
                                        Phase 4 (T009-T012)
                                             ↓
                                        Phase 5 (T013-T016)
                                             ↓
                                        Phase 6 (T017-T020)
```

**Critical Path**: T001 → T003 → T004 → T005 → T006 (forms working MVP)

**Parallelizable Tasks**: T003, T004, T005 (independent components); T009, T010, T011 (UI/config); T013-T016 (optimizations)

## Suggested MVP Scope

**Minimum Viable Product (Phase 1-3)**:
- Implement core spotlight effect (T001-T008)
- Result: Grid visible only around mouse cursor with smooth gradient falloff
- Estimated effort: 4-6 hours
- Ready for testing and user feedback

**Enhanced Version (Add Phase 4)**:
- Add configuration UI for radius and falloff
- Result: Users can customize spotlight effect to preference
- Estimated effort: +2-3 hours

**Production Ready (Add Phase 5-6)**:
- Optimize performance and polish visuals
- Add complete documentation and tests
- Estimated effort: +3-4 hours
