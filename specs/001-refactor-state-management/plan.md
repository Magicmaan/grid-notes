# Implementation Plan: Note Drag and Snap Redesign

**Branch**: `001-refactor-state-management` | **Date**: 2026-04-11 | **Spec**: `/specs/001-refactor-state-management/spec.md`
**Input**: Redesign note dragging and snap behavior to eliminate stuck tracking and release/commit regressions while preserving canvas pan behavior.

## Summary

Replace fragmented note drag release logic with a single authoritative lifecycle and finalize path. The redesign preserves existing grid coordinate semantics and occupancy validation, while introducing deterministic drag ownership arbitration between note drag and canvas pan.

## Technical Context

**Language/Version**: TypeScript 5.9, React 19, Zustand 5, Electron renderer  
**Primary Dependencies**: `zustand`, `immer`, `react-router`  
**Storage**: In-memory editor store  
**Testing**: Diagnostics + lint + manual interaction matrix  
**Target Platform**: Electron desktop (Linux/macOS/Windows)  
**Project Type**: Desktop app (React renderer)  
**Performance Goals**: Drag preview updates at interaction-rate without introducing noticeable stutter under representative note counts  
**Constraints**: Preserve grid semantics and occupancy checks; no resize reintroduction; avoid note/canvas gesture collisions  
**Scale/Scope**: Note drag lifecycle, finalize path, and canvas-note input arbitration

## Scope Notes and Non-Goals

### In Scope

- Single-path note drag finalization (`commit` or `cancel`).
- Deterministic cleanup for each drag interaction (listeners, pointer refs, RAF, flags).
- Snap/commit correctness to grid coordinates with occupancy and bounds validation.
- Input ownership arbitration between note drag and canvas pan.
- Removal of stale visual transform behavior after drag completion.

### Out of Scope

- New persistence behavior.
- Feature expansion for note creation workflows.
- Gesture-based pinch zoom and inertial panning.
- UI redesign beyond interaction correctness.

## Constitution Check

`.specify/memory/constitution.md` remains a placeholder template with no enforceable principles.
Practical gates for this redesign:

- Gate A: Drag finalize executes exactly once per interaction.
- Gate B: Drag tracking always terminates on release/cancel/lost capture.
- Gate C: Commit/revert rules preserve grid occupancy and bounds constraints.
- Gate D: Note drag and canvas pan are mutually exclusive.

Status (pre-design): PASS.  
Status (post-design): PASS.

## Project Structure

### Documentation (this feature)

```text
specs/001-refactor-state-management/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── note-drag-interactions.md
└── tasks.md
```

### Source Code (repository root)

```text
app/
├── components/
│   ├── canvas/
│   │   └── grid.tsx
│   └── note/
│       ├── index.tsx
│       └── preview.tsx
└── providers/
    └── editor/
        ├── hooks/
        │   └── useUIStateSlice.ts
        └── slices/
            ├── elementsSlice.ts
            └── uiStateSlice.ts
```

**Structure Decision**: Keep redesign localized to note drag component, canvas arbitration, and existing editor store slices.

## Phase 0 Research Scope Completed

- Chosen: explicit note drag lifecycle state machine.
- Chosen: single finalize path for commit/cancel.
- Chosen: ownership arbitration to prevent note/canvas collision.

See `/specs/001-refactor-state-management/research.md`.

## Phase 1 Design Scope Completed

- Data model for drag session/finalize intent in `/specs/001-refactor-state-management/data-model.md`.
- Interaction contract in `/specs/001-refactor-state-management/contracts/note-drag-interactions.md`.
- Verification sequence in `/specs/001-refactor-state-management/quickstart.md`.

## Complexity Tracking

No constitution exception tracking required while constitution is still a template.

## Validation Plan

- Lint validation on touched files.
- Diagnostics validation on touched files.
- Manual interaction matrix:
  - release inside note bounds
  - release outside viewport
  - occupied drop
  - negative drop
  - lost capture/cancel
  - note-vs-canvas arbitration

## Rollback Criteria

Rollback redesign changes if either condition occurs:

1. Any interaction path still leaves drag tracking active after release/cancel.
2. Valid-drop commit success rate drops below 100% in manual matrix execution.

## Final Redesign Decisions and Root-Cause Notes

### Root Cause Summary

- Drag finalization logic was previously split across multiple release handlers, allowing divergent cleanup and occasional missing commit/reset behavior.
- Pointer ownership between note drag and canvas pan had incomplete release/cancel cleanup, enabling stale gesture state.
- Preview transform updates and persisted coordinate commits were not consistently separated, increasing risk of stale visual state.

### Implemented Decisions

- Consolidated all release paths into one idempotent `finalizeDrag` path in note preview.
- Standardized lifecycle phases to `idle -> pressed -> dragging -> finalizing -> idle`.
- Centralized drag cleanup for RAF, listeners, pointer refs, and UI drag flags.
- Added deterministic window fallback handlers (`pointerup`, `pointercancel`, `blur`) routed to the same finalize path.
- Preserved grid snap, occupancy rejection, and negative-coordinate rejection only in commit step.
- Hardened canvas pan ownership cleanup on pointer-up/lost-capture paths.

### Post-Implementation Validation Status

- Type diagnostics: pass on modified note and canvas files.
- Targeted lint: pass on modified note and canvas files.
- Manual interaction matrix: pending (tracked in tasks as T029).
