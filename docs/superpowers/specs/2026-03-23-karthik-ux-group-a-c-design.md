# Karthik UX Feedback — Group A & C Design

**Date:** 2026-03-23
**Scope:** 4 UX improvements to the SAM dashboard (dashboard.jsx + new StuSelector component)
**Source:** Karthik UI/UX feedback session

---

## Overview

Four targeted UX improvements to the SAM (Setup Admin Manager) dashboard, addressing discoverability and interaction clarity issues identified by Karthik.

1. **Stu Selector Landing Page** — first screen after login shows Stu cards
2. **Day Selector Placement** — move day buttons into the progress banner section
3. **Subtask Visibility** — labeled rows, clickable for inline quick-edit
4. **Edit Mode Cleanup** — pencil → ✓/✕ icons, delete only in edit mode

No backend changes required. All state is local + `RoutinesContext`.

---

## 1. Stu Selector Landing Page

### Problem
After login, the dashboard drops directly into a single Stu's routine. Sam has no explicit moment to choose which Stu to configure, and the sidebar Stu switcher is easy to miss.

### Design
- New route `/sam` renders a `StuSelector` component (new file: `frontend/src/sam/StuSelector.jsx`)
- Login success redirects to `/sam` instead of `/sam/dashboard`
- Each card shows: Stu name, age, and `"{taskCount} tasks today"`
- Clicking a card sets `activeStu` in `RoutinesContext` and navigates to `/sam/dashboard`
- The sidebar Stu switcher in the dashboard remains unchanged

### "Today" task count — data access
`weekRoutines` in `RoutinesContext` is scoped to the active Stu. `allRoutines` (the full `{ [stuName]: { [dayKey]: { [blockId]: Task[] } } }` structure) is **already the top-level state variable in the provider** (`const [allRoutines, setAllRoutines] = useState(...)` at line 64 of `RoutinesContext.jsx`) but is not currently in the context value.

**Required change to `RoutinesContext.jsx`:** add `allRoutines` to the existing context value object — do not remove or change any existing keys:

```js
<RoutinesContext.Provider value={{
  weekRoutines,
  setWeekRoutines,
  activeStu,
  setActiveStu,
  stus: STUS,
  allRoutines,   // ← add this one key; all others unchanged
}}>
```

`StuSelector` computes task count per Stu:
```js
const todayKey = DAYS[getTodayIndex()];
const taskCount = Object.values(allRoutines[stu.name]?.[todayKey] ?? {}).flat().length;
```

**Imports for `StuSelector.jsx`:**
```js
import { useNavigate } from "react-router-dom";
import { useRoutines, getTodayIndex } from "./RoutinesContext";
import { DAYS } from "./utils";
```
Note: `dashboard.jsx` imports the same export as `DAYS_SHORT` (an alias), but the underlying export name from `utils.js` is `DAYS`. Use `DAYS` directly in `StuSelector.jsx` — do not use the `DAYS_SHORT` alias.

### Top bar
`StuSelector` renders its own minimal top bar: logo + the static string `"Sam (You)"`. This is always static text — it does not read from dashboard's local `samName` state (which lives only inside `Dashboard.jsx` and is not in context).

### Layout
`SamLayout` in `App.tsx` is `<RoutinesProvider><Outlet /></RoutinesProvider>` — it renders no sidebar or nav. The sidebar lives entirely inside `Dashboard.jsx`. `StuSelector` renders standalone. No suppression logic needed.

### Empty state
`STUS` is hardcoded in `RoutinesContext.jsx`. No empty state needed.

### Authentication
No route-level auth guard in `App.tsx`. Direct navigation to `/sam/dashboard` still works (defaults to `activeStu` index 0).

### Routing change (`App.tsx`)
The parent layout route has no `path` itself. `/sam` as a direct child does not conflict with `/sam/dashboard` in React Router v6:

Add only the `/sam` route — all other existing routes stay unchanged. The full `SamLayout` block after the change:

```jsx
<Route element={<SamLayout />}>
  <Route path="/sam" element={<StuSelector />} />      {/* new */}
  <Route path="/sam/welcome" element={<WelcomeScreen />} />
  <Route path="/sam/wizard" element={<GuidedWizard />} />
  <Route path="/sam/dashboard" element={<Dashboard />} />
  <Route path="/sam/tasks" element={<TaskEditor />} />
  <Route path="/sam/weekly" element={<WeeklyView />} />
  <Route path="/sam/rewards" element={<RewardsConfig />} />
</Route>
```

`Login.tsx`: change `navigate('/sam/dashboard')` → `navigate('/sam')`.

---

## 2. Day Selector Placement

### Problem
The day-of-week selector sits in the top bar alongside the page title, which Karthik missed on first use.

### Design
- Remove the day selector `div` from the top bar (currently the second child of the `padding: "16px 32px"` flex container). Top bar becomes: Stu name title + date string only.
- In the progress banner card (line ~404), the current outer div has `display: "flex", alignItems: "center"` and three direct children: SVG circle div, `flex: 1` text div, quick-stats div.
  - **Restructure:** wrap those three existing children in a new inner `<div style={{ display: "flex", alignItems: "center", gap: 24 }}>`, then add the day selector as a second child of the outer div below it
  - Final styles:
    - **Outer div**: keep `padding: "20px 24px"`, `border`, `borderRadius: 16`, `background`; change to `display: "flex", flexDirection: "column", gap: 0` — remove `alignItems: "center"` and `gap: 24` (those move to the inner wrapper). No additional gap between the inner wrapper row and the day selector row — the `borderTop` + `paddingTop: 12` on the day selector child provides the visual separation.
    - **Inner wrapper**: `display: "flex", alignItems: "center", gap: 24`
    - **Day selector child**: `borderTop: \`1px solid ${COLORS.border}\`, paddingTop: 12, display: "flex", gap: 6`
- Day buttons rendered exactly as-is — no style changes to the buttons
- When the day selector fires `setSelectedDay(i)`, also call `setQuickEditSubtask(null)` to close any open subtask quick-edit (prevents stale blockId/tIdx/sIdx from corrupting a different day's data)

Edit `dashboard.jsx` only. No new components.

---

## 3. Subtask Visibility

### Problem
Subtask chips are muted, not labeled, and not obviously clickable.

### Design

**View mode — subtask list:**
- Replace the `display: "flex", flexWrap: "wrap"` chip container with a `flexDirection: "column", gap: 4` list
- Above the list: `"Steps:"` label — `fontSize: 10, color: COLORS.teal, textTransform: "uppercase", fontWeight: 700, letterSpacing: "0.5px", marginBottom: 4`
- Each subtask row:
  ```
  display: "flex", alignItems: "center", gap: 6,
  background: "#f0f7f4", border: "1px solid #c8ddd6",
  borderRadius: 7, padding: "5px 8px", cursor: "pointer"
  ```
  Children:
  - Unchecked box: `width: 14, height: 14, border: "1.5px solid " + COLORS.teal, borderRadius: 3, flexShrink: 0`
  - Step name: `flex: 1, fontSize: 11, fontWeight: 500, color: COLORS.darkText`
  - Minutes badge: `background: COLORS.teal, color: "#fff", borderRadius: 4, padding: "1px 6px", fontSize: 10, fontWeight: 600`
  - Pencil hint `<span>`: `fontSize: 10, color: COLORS.warmGray` — use a `ref` or target via `e.currentTarget` on the row

**Hover state for pencil hint** — follow the same imperative pattern used throughout `dashboard.jsx` (direct DOM mutation, no React state):
```jsx
onMouseEnter={e => {
  e.currentTarget.querySelector('.subtask-pencil-hint').style.opacity = '1';
}}
onMouseLeave={e => {
  e.currentTarget.querySelector('.subtask-pencil-hint').style.opacity = '0';
}}
```
Add `className="subtask-pencil-hint"` and `style={{ opacity: 0 }}` to the pencil hint `<span>`.

**Note on scope:** Subtask rows in view mode are clickable. Subtask rows inside full edit mode render using the existing arrow/input/delete structure — not as these view-mode rows. The two modes cannot be active simultaneously.

**Inline quick-edit (on subtask row click in view mode):**
- Clicking sets `quickEditSubtask` to `{ blockId, tIdx, sIdx, name, minutes }` where:
  - `blockId`: `"morning" | "midday" | "evening" | "night"`
  - `tIdx`: index of the parent task in `weekRoutines[dayKey][blockId]`
  - `sIdx`: index of the subtask within `task.subtasks`
  - `name`, `minutes`: mutable draft values
- The row replaces itself in-place with: name text input + minutes number input + ✓ save + ✕ cancel (snap, no animation)
- Only one subtask in quick-edit at a time

**Switching between subtasks:**
Standard browser behavior: blur fires on the focused input before the click handler of a newly clicked element. By the time the click handler runs, minutes have already been auto-corrected via `onBlur`. The only invalid state at click time is empty name:
- If `quickEditSubtask.name.trim() === ""`: keep current row open, do not open new one
- Otherwise: save current row, open new row

**Save path (✓ and auto-save on switch):**
```js
setWeekRoutines(prev => ({
  ...prev,
  [dayKey]: {
    ...prev[dayKey],
    [quickEditSubtask.blockId]: prev[dayKey][quickEditSubtask.blockId].map((task, ti) =>
      ti !== quickEditSubtask.tIdx ? task : {
        ...task,
        subtasks: task.subtasks.map((st, si) =>
          si !== quickEditSubtask.sIdx ? st : {
            ...st,
            n: quickEditSubtask.name.trim(),
            m: typeof quickEditSubtask.minutes === "number" ? quickEditSubtask.minutes : 1,
          }
        ),
      }
    ),
  },
}));
setQuickEditSubtask(null);
```
Read `quickEditSubtask.minutes` from state (post-blur corrected value). Do not re-read from the DOM input.

**✕ cancel:** `setQuickEditSubtask(null)` — no state write.

**Validation:**
- Name: `trim().length > 0` required; empty keeps row open silently
- Minutes: integer 1–99; `onBlur` corrects invalid values: `< 1` or non-numeric → `1`; `> 99` → `99` (use `Math.min(99, Math.max(1, parseInt(e.target.value) || 1))`)

**State:**
```js
const [quickEditSubtask, setQuickEditSubtask] = useState(null);
// null | { blockId: "morning"|"midday"|"evening"|"night", tIdx: number, sIdx: number, name: string, minutes: number|'' }
```

**Interaction with full edit mode:**
Opening full task edit mode (`setEditingTask(...)`) must also call `setQuickEditSubtask(null)`. The reverse does not apply — subtask view-mode rows are only rendered when `!isEditing`, so clicking one while a task is in full edit mode is structurally impossible.

---

## 4. Edit Mode Cleanup

### Problem
Pencil persists when editing; Save/Cancel at the bottom are redundant; trash icon clutters view mode.

### Design

**Icon container (currently around lines 716–748):**

Replace the entire icon container with a conditional block. In **view mode** (`!isEditing`): render only the pencil button. The trash icon button is **removed from JSX entirely** (not conditionally hidden). In **edit mode** (`isEditing`): render two icon buttons instead of the pencil. Structure:

```jsx
<div style={{ display: "flex", gap: 6, marginTop: 4 }}>
  {isEditing ? (
    <>
      <button onClick={() => updateTask(blockId, tIdx, editDraft)} style={...teal save style...}>✓</button>
      <button onClick={() => { setEditingTask(null); setEditDraft(null); }} style={...grey cancel style...}>✕</button>
    </>
  ) : (
    <button onClick={() => { setEditingTask(...); setEditDraft(...); }} style={...pencil style...}>✏️</button>
    // trash button removed entirely
  )}
</div>
```

- ✓ save calls `updateTask(blockId, tIdx, editDraft)`. `updateTask` already calls `setEditingTask(null)` and `setEditDraft(null)` internally — do not add redundant cleanup after the call.
  Style: `background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 6, padding: "4px 8px", fontSize: 16, cursor: "pointer"`
- ✕ cancel calls `setEditingTask(null); setEditDraft(null)`.
  Style: `background: COLORS.offWhite, color: COLORS.warmGray, border: \`1px solid ${COLORS.border}\`, borderRadius: 6, padding: "4px 8px", fontSize: 16, cursor: "pointer"`

**Bottom Save/Cancel buttons inside edit form:**
Remove the `display: "flex", gap: 8` div (lines ~634–656 inside the edit form flex column) containing the Save and Cancel buttons. These are inside the edit form content area — distinct from the icon container above. No other code paths call these handlers.

**"Remove task" underlined text:**
- The edit form flex column currently has this order of children: name input → subtasks list → subtask limit warning → `+ Add step` button → Save/Cancel row (being removed)
- After removing Save/Cancel, add `"Remove task"` as the new last child of that flex column (after `+ Add step`)
- The subtask limit warning is conditional and can appear/disappear between the subtask list and the `+ Add step` button — `"Remove task"` stays after `+ Add step` regardless of warning visibility
- Style: `fontSize: 12, color: COLORS.red, textDecoration: "underline", cursor: "pointer", textAlign: "right", marginTop: 4`
- On click: `deleteTask(blockId, tIdx); setEditingTask(null); setEditDraft(null)` — explicit cleanup is required because `deleteTask` does not clear editing state
- Only rendered when `isEditing === true`

---

## Data Flow

| Change | State impact |
|---|---|
| Stu selector | `allRoutines` (existing state var) added to context value |
| Day selector move | No state change — DOM restructuring only |
| Subtask quick-edit | New `quickEditSubtask` local state in `dashboard.jsx`; saves via `setWeekRoutines` |
| Edit mode cleanup | Conditional render on `isEditing`; no new state |

---

## Files to Change

| File | Change |
|---|---|
| `frontend/src/sam/RoutinesContext.jsx` | Add `allRoutines` to context value |
| `frontend/src/sam/StuSelector.jsx` | **New file** |
| `frontend/src/App.tsx` | Add `/sam` route inside `SamLayout` |
| `frontend/src/pages/Login.tsx` | Change redirect to `/sam` |
| `frontend/src/sam/dashboard.jsx` | Day selector move, subtask visibility, edit mode cleanup |

---

## Out of Scope

| Item | Status |
|---|---|
| Right-click micro-actions | Separate spec (Group C item 2) |
| Button hover states | Already implemented |
| 7-task and 7-subtask limit warnings | Already implemented |
| Drag-and-drop reordering | Deferred by user |
| Mobile/responsive layout | App is desktop-only at this stage |
