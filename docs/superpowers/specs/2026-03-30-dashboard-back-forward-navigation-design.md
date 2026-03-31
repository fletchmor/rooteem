# Dashboard Back/Forward Navigation — Design Spec

**Date:** 2026-03-30  
**Status:** Approved

## Problem

Two issues with browser back/forward on the Dashboard (`/sam/dashboard`):

1. **Blank white page on forward navigation.** When the user navigates back past `/sam/*` routes (e.g. to `/login` or `/`), `SamLayout` unmounts and `RoutinesContext` is destroyed. Pressing forward remounts them, but the Dashboard renders before stus have loaded. `fetchSaiaTip` immediately accesses `stus[activeStu].name` on an empty array, throws a TypeError, and React renders nothing — blank white page.

2. **State lost on remount.** `selectedDay` and `expandedBlock` are plain React state. Pressing back then forward resets the dashboard to today's date and the morning block regardless of where the user was.

## Solution

Two targeted changes, both in `dashboard.jsx`:

### 1. Loading guard

Pull `loading` from `useRoutines()`. At the top of the render (before any stus access), return a simple centered loading element when `loading` is true. This prevents any access to an empty stus array during the async fetch window.

```
if (loading) return <div style={{ ... }}>Loading…</div>
```

### 2. URL params for selectedDay and expandedBlock

Replace `useState` for `selectedDay` and `expandedBlock` with `useSearchParams` from React Router.

- URL shape: `/sam/dashboard?day=2&block=evening`
- On mount: parse `day` (integer, default = today's index) and `block` (string, default = `"morning"`) from params
- On change: call `setSearchParams` — this pushes a new history entry, so back/forward move through each state change
- All existing read sites (`selectedDay`, `expandedBlock`) work unchanged; only the `useState` declarations and their setters change

### Scope

- One file changed: `frontend/src/sam/dashboard.jsx`
- No changes to routing, RoutinesContext, or any other component
