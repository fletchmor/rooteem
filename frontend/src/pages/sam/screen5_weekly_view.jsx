import { useState } from "react";
import { useNavigate } from "react-router-dom";

const COLORS = {
  teal: "#468f94",
  tealLight: "#5ba8ad",
  tealPale: "#e8f4f5",
  gold: "#fac36e",
  goldLight: "#fdf3e0",
  green: "#94c08e",
  greenPale: "#eef6ec",
  white: "#ffffff",
  offWhite: "#f8f6f1",
  darkText: "#2d3436",
  lightText: "#636e72",
  border: "#dfe6e9",
  warmGray: "#b2bec3",
  red: "#e17055",
  redPale: "#ffecea",
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAYS_FULL = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const BLOCK_META = {
  morning: { label: "Morning", icon: "\u2600\uFE0F", color: "#fff8e1" },
  midday: { label: "Midday", icon: "\u{1F324}\uFE0F", color: "#e8f5e9" },
  evening: { label: "Evening", icon: "\u{1F319}", color: "#e3f2fd" },
  night: { label: "Nighttime", icon: "\u{1F30C}", color: "#ede7f6" },
};

// Reusing the same data model from Screen 4 — subtask-level difficulty
const makeDefaultRoutine = () => ({
  morning: [
    { name: "Wake up", allTeem: false, subtasks: [{n:"Get out of bed",m:2,d:"solo"},{n:"Stretch",m:2,d:"solo"},{n:"Use the bathroom",m:3,d:"solo"},{n:"Wash face",m:2,d:"solo"}] },
    { name: "Get ready", allTeem: false, subtasks: [{n:"Brush teeth",m:3,d:"solo"},{n:"Comb hair",m:2,d:"solo"},{n:"Get dressed",m:5,d:"teem"},{n:"Put on shoes",m:2,d:"solo"}] },
    { name: "Breakfast", allTeem: false, subtasks: [{n:"Sit at table",m:1,d:"solo"},{n:"Eat breakfast",m:15,d:"solo"},{n:"Clear plate",m:2,d:"solo"}] },
    { name: "Head out", allTeem: true, subtasks: [{n:"Check backpack",m:3,d:"teem"},{n:"Grab lunch",m:2,d:"teem"},{n:"Jacket",m:1,d:"teem"},{n:"Say goodbye",m:1,d:"teem"}] },
  ],
  midday: [
    { name: "After school", allTeem: false, subtasks: [{n:"Unpack backpack",m:3,d:"solo"},{n:"Put away lunch box",m:2,d:"solo"},{n:"Change clothes",m:5,d:"solo"},{n:"Have a snack",m:10,d:"solo"}] },
    { name: "Homework time", allTeem: false, subtasks: [{n:"Gather supplies",m:3,d:"teem"},{n:"Review assignments",m:5,d:"teem"},{n:"Work 20 min",m:20,d:"solo"},{n:"Take a break",m:5,d:"solo"}] },
  ],
  evening: [
    { name: "Dinner", allTeem: false, subtasks: [{n:"Wash hands",m:2,d:"solo"},{n:"Set table",m:3,d:"solo"},{n:"Eat together",m:20,d:"solo"},{n:"Clear plate",m:2,d:"solo"}] },
    { name: "Wind down", allTeem: false, subtasks: [{n:"Pick up belongings",m:5,d:"solo"},{n:"Choose tomorrow's clothes",m:3,d:"solo"},{n:"Pack backpack",m:5,d:"solo"}] },
  ],
  night: [
    { name: "Bedtime routine", allTeem: false, subtasks: [{n:"Bath or shower",m:15,d:"teem"},{n:"Brush teeth",m:3,d:"solo"},{n:"Pajamas",m:3,d:"solo"},{n:"Pick a story",m:2,d:"solo"}] },
    { name: "Settle in", allTeem: false, subtasks: [{n:"Get into bed",m:2,d:"solo"},{n:"Lights dimmed",m:1,d:"solo"},{n:"Deep breaths",m:3,d:"solo"},{n:"Goodnight!",m:1,d:"solo"}] },
  ],
});

const initWeek = () => {
  const week = {};
  DAYS.forEach(d => { week[d] = makeDefaultRoutine(); });
  week["Sat"] = {
    morning: [
      { name: "Sleep in", allTeem: false, subtasks: [{n:"Rest",m:30,d:"solo"},{n:"Stretch",m:5,d:"solo"}] },
      { name: "Weekend breakfast", allTeem: true, subtasks: [{n:"Help cook",m:10,d:"teem"},{n:"Eat together",m:20,d:"teem"},{n:"Clean up",m:5,d:"teem"}] },
    ],
    midday: [
      { name: "Free play", allTeem: false, subtasks: [{n:"Choose activity",m:5,d:"solo"},{n:"Play",m:45,d:"solo"},{n:"Tidy up",m:5,d:"solo"}] },
      { name: "Math tutoring", allTeem: false, subtasks: [{n:"Review last week",m:5,d:"solo"},{n:"Practice problems",m:25,d:"teem"},{n:"Ask questions",m:10,d:"teem"}] },
    ],
    evening: [
      { name: "Family time", allTeem: false, subtasks: [{n:"Board game or movie",m:45,d:"solo"},{n:"Snack",m:10,d:"solo"}] },
    ],
    night: [
      { name: "Bedtime routine", allTeem: false, subtasks: [{n:"Bath or shower",m:15,d:"teem"},{n:"Brush teeth",m:3,d:"solo"},{n:"Pajamas",m:3,d:"solo"},{n:"Pick a story",m:2,d:"solo"}] },
    ],
  };
  week["Sun"] = {
    morning: [
      { name: "Sleep in", allTeem: false, subtasks: [{n:"Rest",m:30,d:"solo"},{n:"Stretch",m:5,d:"solo"}] },
      { name: "Weekend breakfast", allTeem: false, subtasks: [{n:"Eat together",m:20,d:"solo"},{n:"Clean up",m:5,d:"solo"}] },
    ],
    midday: [
      { name: "Free play", allTeem: false, subtasks: [{n:"Choose activity",m:5,d:"solo"},{n:"Play",m:60,d:"solo"},{n:"Tidy up",m:5,d:"solo"}] },
    ],
    evening: [
      { name: "Prep for the week", allTeem: false, subtasks: [{n:"Pick outfits",m:10,d:"solo"},{n:"Check school calendar",m:5,d:"teem"},{n:"Pack backpack",m:5,d:"solo"}] },
      { name: "Family time", allTeem: false, subtasks: [{n:"Board game or movie",m:45,d:"solo"},{n:"Snack",m:10,d:"solo"}] },
    ],
    night: [
      { name: "Bedtime routine", allTeem: false, subtasks: [{n:"Bath or shower",m:15,d:"teem"},{n:"Brush teeth",m:3,d:"solo"},{n:"Pajamas",m:3,d:"solo"},{n:"Pick a story",m:2,d:"solo"}] },
      { name: "Settle in", allTeem: false, subtasks: [{n:"Get into bed",m:2,d:"solo"},{n:"Lights dimmed",m:1,d:"solo"},{n:"Deep breaths",m:3,d:"solo"},{n:"Goodnight!",m:1,d:"solo"}] },
    ],
  };
  return week;
};

const getDifficultySummary = (task) => {
  if (task.allTeem) return { solo: 0, teem: task.subtasks.length, allTeem: true };
  const solo = task.subtasks.filter(s => s.d === "solo").length;
  const teem = task.subtasks.filter(s => s.d === "teem").length;
  return { solo, teem, allTeem: false };
};

const WeeklyView = () => {
  const navigate = useNavigate();
  const [weekRoutines, setWeekRoutines] = useState(initWeek);
  const [activeBlock, setActiveBlock] = useState("morning"); // which time block row to show
  const [viewMode, setViewMode] = useState("block"); // "block" = one block at a time, "overview" = all blocks condensed
  const [notification, setNotification] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null); // { day, block, taskIdx }
  const [quickAddDay, setQuickAddDay] = useState(null); // which day column has quick-add open
  const [quickAddName, setQuickAddName] = useState("");
  const [hoveredTask, setHoveredTask] = useState(null); // "day-block-idx"
  const [detailPopup, setDetailPopup] = useState(null); // { day, block, taskIdx }
  const [repeatingOpen, setRepeatingOpen] = useState(false); // expandable repeating tasks section

  // Find tasks/subtasks that repeat across multiple days
  const getRepeatingTasks = () => {
    const taskNameCounts = {}; // "task > subtask" => { count, days: Set }
    DAYS.forEach(day => {
      const routine = weekRoutines[day];
      Object.values(routine).forEach(tasks => {
        tasks.forEach(task => {
          // Count at task name level
          if (!taskNameCounts[task.name]) {
            taskNameCounts[task.name] = { count: 0, days: new Set() };
          }
          if (!taskNameCounts[task.name].days.has(day)) {
            taskNameCounts[task.name].count++;
            taskNameCounts[task.name].days.add(day);
          }
        });
      });
    });
    // Only return tasks appearing on 2+ days
    return Object.entries(taskNameCounts)
      .filter(([_, v]) => v.count >= 2)
      .sort((a, b) => b[1].count - a[1].count)
      .map(([name, v]) => ({ name, count: v.count, days: [...v.days] }));
  };

  const repeatingTasks = getRepeatingTasks();

  const showNotif = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 2500);
  };

  // Light editing: delete a task
  const deleteTask = (day, block, taskIdx) => {
    setWeekRoutines(prev => {
      const updated = { ...prev };
      updated[day] = { ...updated[day] };
      updated[day][block] = updated[day][block].filter((_, i) => i !== taskIdx);
      return updated;
    });
    setDeleteConfirm(null);
    showNotif("Task removed");
  };

  // Light editing: quick-add a task to a day/block
  const quickAdd = (day) => {
    if (!quickAddName.trim()) return;
    setWeekRoutines(prev => {
      const updated = { ...prev };
      updated[day] = { ...updated[day] };
      const blockTasks = updated[day][activeBlock] || [];
      updated[day][activeBlock] = [...blockTasks, {
        name: quickAddName.trim(),
        allTeem: false,
        subtasks: [{n:"Step 1", m:5, d:"solo"}],
      }];
      return updated;
    });
    showNotif(`Added "${quickAddName.trim()}" to ${DAYS_FULL[DAYS.indexOf(day)]}`);
    setQuickAddName("");
    setQuickAddDay(null);
  };

  // Computed: day stats
  const getDayStats = (day) => {
    const routine = weekRoutines[day];
    let totalTasks = 0, totalMin = 0, totalSolo = 0, totalTeem = 0;
    Object.values(routine).forEach(tasks => {
      totalTasks += tasks.length;
      tasks.forEach(t => {
        totalMin += t.subtasks.reduce((s, st) => s + st.m, 0);
        if (t.allTeem) { totalTeem += t.subtasks.length; }
        else {
          totalSolo += t.subtasks.filter(st => st.d === "solo").length;
          totalTeem += t.subtasks.filter(st => st.d === "teem").length;
        }
      });
    });
    return { totalTasks, totalMin, totalSolo, totalTeem };
  };

  // Week total stats
  const weekStats = DAYS.reduce((acc, day) => {
    const s = getDayStats(day);
    return {
      totalTasks: acc.totalTasks + s.totalTasks,
      totalMin: acc.totalMin + s.totalMin,
      totalSolo: acc.totalSolo + s.totalSolo,
      totalTeem: acc.totalTeem + s.totalTeem,
    };
  }, { totalTasks: 0, totalMin: 0, totalSolo: 0, totalTeem: 0 });

  return (
    <div style={{ minHeight: "100vh", background: COLORS.offWhite, fontFamily: "Figtree, system-ui, sans-serif" }}>
      {/* Notification */}
      {notification && (
        <div style={{
          position: "fixed", top: 20, left: "50%", transform: "translateX(-50%)", zIndex: 100,
          background: COLORS.teal, color: COLORS.white, padding: "10px 24px", borderRadius: 10,
          fontSize: 14, fontWeight: 600, boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
        }}>{notification}</div>
      )}

      {/* Header */}
      <div style={{ background: COLORS.white, borderBottom: `1px solid ${COLORS.border}`, padding: "16px 32px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button onClick={() => navigate("/sam/dashboard")} style={{
              background: "none", border: `1px solid ${COLORS.border}`, borderRadius: 8,
              padding: "6px 12px", cursor: "pointer", fontSize: 13, color: COLORS.lightText, fontFamily: "inherit"
            }}>{"\u2190"} Back to Dashboard</button>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: COLORS.darkText, margin: 0 }}>
                {"\u{1F4C5}"} Weekly View
              </h1>
              <p style={{ fontSize: 13, color: COLORS.lightText, margin: "2px 0 0" }}>
                Maya's routine at a glance &middot; Week of March 9, 2026
              </p>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {/* View toggle */}
            <div style={{ display: "flex", background: COLORS.offWhite, borderRadius: 10, padding: 3 }}>
              <button onClick={() => setViewMode("block")} style={{
                padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer",
                fontFamily: "inherit", border: "none",
                background: viewMode === "block" ? COLORS.teal : "transparent",
                color: viewMode === "block" ? COLORS.white : COLORS.lightText,
              }}>By time block</button>
              <button onClick={() => setViewMode("overview")} style={{
                padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer",
                fontFamily: "inherit", border: "none",
                background: viewMode === "overview" ? COLORS.teal : "transparent",
                color: viewMode === "overview" ? COLORS.white : COLORS.lightText,
              }}>Full overview</button>
            </div>

            {/* Edit in detail button */}
            <button style={{
              background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 10,
              padding: "8px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
              display: "flex", alignItems: "center", gap: 6
            }}>
              {"\u270F\uFE0F"} Edit in detail
            </button>
          </div>
        </div>

        {/* Week summary bar */}
        <div style={{
          display: "flex", gap: 20, marginTop: 16, padding: "12px 16px",
          background: COLORS.tealPale, borderRadius: 12
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 11, color: COLORS.lightText, fontWeight: 600 }}>Total tasks</span>
            <span style={{ fontSize: 16, fontWeight: 700, color: COLORS.teal }}>{weekStats.totalTasks}</span>
          </div>
          <div style={{ width: 1, background: COLORS.border }} />
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 11, color: COLORS.lightText, fontWeight: 600 }}>Total time</span>
            <span style={{ fontSize: 16, fontWeight: 700, color: COLORS.teal }}>
              {Math.floor(weekStats.totalMin / 60)}h {weekStats.totalMin % 60}m
            </span>
          </div>
          <div style={{ width: 1, background: COLORS.border }} />
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ padding: "2px 8px", borderRadius: 8, fontSize: 11, fontWeight: 600, background: COLORS.greenPale, color: "#2d7a3a" }}>
              {weekStats.totalSolo} solo steps
            </span>
            <span style={{ padding: "2px 8px", borderRadius: 8, fontSize: 11, fontWeight: 600, background: COLORS.goldLight, color: "#b8860b" }}>
              {weekStats.totalTeem} teem steps
            </span>
          </div>
          <div style={{ flex: 1 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 11, color: COLORS.lightText, fontWeight: 600 }}>Avg per day</span>
            <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.teal }}>
              {Math.floor(Math.round(weekStats.totalMin / 7) / 60) > 0 ? Math.floor(Math.round(weekStats.totalMin / 7) / 60) + "h " : ""}{Math.round(weekStats.totalMin / 7) % 60}m
            </span>
          </div>
        </div>

        {/* Time block tabs (only in "block" view mode) */}
        {viewMode === "block" && (
          <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
            {Object.entries(BLOCK_META).map(([blockId, meta]) => (
              <button
                key={blockId}
                onClick={() => setActiveBlock(blockId)}
                style={{
                  flex: 1, padding: "10px 0", borderRadius: 10, border: "none",
                  fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                  background: activeBlock === blockId ? COLORS.teal : COLORS.offWhite,
                  color: activeBlock === blockId ? COLORS.white : COLORS.lightText,
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                }}
              >
                <span style={{ fontSize: 16 }}>{meta.icon}</span> {meta.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Repeating tasks expandable section */}
      {repeatingTasks.length > 0 && (
        <div style={{ padding: "0 24px", marginTop: 12 }}>
          <div style={{
            background: COLORS.white, borderRadius: 14, border: `1px solid ${COLORS.border}`,
            overflow: "hidden"
          }}>
            <button
              onClick={() => setRepeatingOpen(!repeatingOpen)}
              style={{
                width: "100%", padding: "12px 18px", background: "none", border: "none",
                cursor: "pointer", fontFamily: "inherit",
                display: "flex", alignItems: "center", justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 16 }}>{"\uD83D\uDD01"}</span>
                <span style={{ fontSize: 14, fontWeight: 600, color: COLORS.darkText }}>
                  {repeatingTasks.length} repeating task{repeatingTasks.length !== 1 ? "s" : ""} this week
                </span>
                <span style={{
                  fontSize: 11, color: COLORS.lightText, fontWeight: 400
                }}>
                  Tasks that show up on multiple days
                </span>
              </div>
              <span style={{
                fontSize: 12, color: COLORS.teal, fontWeight: 600,
                transform: repeatingOpen ? "rotate(180deg)" : "rotate(0deg)",
                transition: "transform 0.2s",
              }}>{"\u25BC"}</span>
            </button>

            {repeatingOpen && (
              <div style={{ padding: "0 18px 14px", borderTop: `1px solid ${COLORS.border}` }}>
                {repeatingTasks.map((rt, idx) => (
                  <div key={idx} style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "10px 12px", borderRadius: 10, marginTop: 8,
                    background: COLORS.offWhite,
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 14, fontWeight: 600, color: COLORS.darkText }}>{rt.name}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{
                        padding: "3px 10px", borderRadius: 8, fontSize: 12, fontWeight: 700,
                        background: COLORS.tealPale, color: COLORS.teal,
                      }}>
                        {rt.count}x / week
                      </span>
                      <div style={{ display: "flex", gap: 3 }}>
                        {DAYS.map(d => (
                          <span key={d} style={{
                            width: 22, height: 22, borderRadius: 6, fontSize: 9, fontWeight: 600,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            background: rt.days.includes(d) ? COLORS.teal : COLORS.offWhite,
                            color: rt.days.includes(d) ? COLORS.white : COLORS.warmGray,
                            border: rt.days.includes(d) ? "none" : `1px solid ${COLORS.border}`,
                          }}>{d.charAt(0)}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteConfirm && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.3)", zIndex: 50,
          display: "flex", alignItems: "center", justifyContent: "center"
        }} onClick={() => setDeleteConfirm(null)}>
          <div style={{
            background: COLORS.white, borderRadius: 16, padding: "24px", maxWidth: 360,
            boxShadow: "0 8px 24px rgba(0,0,0,0.15)"
          }} onClick={e => e.stopPropagation()}>
            <p style={{ fontSize: 15, fontWeight: 600, color: COLORS.darkText, margin: "0 0 8px" }}>
              Remove this task?
            </p>
            <p style={{ fontSize: 13, color: COLORS.lightText, margin: "0 0 16px" }}>
              "{weekRoutines[deleteConfirm.day][deleteConfirm.block][deleteConfirm.taskIdx]?.name}" will be removed from {DAYS_FULL[DAYS.indexOf(deleteConfirm.day)]}'s {BLOCK_META[deleteConfirm.block].label}.
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => deleteTask(deleteConfirm.day, deleteConfirm.block, deleteConfirm.taskIdx)}
                style={{ background: COLORS.red, color: COLORS.white, border: "none", borderRadius: 8, padding: "8px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                Remove
              </button>
              <button onClick={() => setDeleteConfirm(null)}
                style={{ background: COLORS.white, color: COLORS.darkText, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "8px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Task detail popup */}
      {detailPopup && (() => {
        const task = weekRoutines[detailPopup.day]?.[detailPopup.block]?.[detailPopup.taskIdx];
        if (!task) return null;
        const diffSummary = getDifficultySummary(task);
        const totalMin = task.subtasks.reduce((s, st) => s + st.m, 0);
        return (
          <div style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.3)", zIndex: 50,
            display: "flex", alignItems: "center", justifyContent: "center"
          }} onClick={() => setDetailPopup(null)}>
            <div style={{
              background: COLORS.white, borderRadius: 16, padding: "24px", maxWidth: 420, width: "90%",
              boxShadow: "0 8px 24px rgba(0,0,0,0.15)"
            }} onClick={e => e.stopPropagation()}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, color: COLORS.darkText, margin: 0 }}>{task.name}</h3>
                  <p style={{ fontSize: 12, color: COLORS.lightText, margin: "2px 0 0" }}>
                    {DAYS_FULL[DAYS.indexOf(detailPopup.day)]} &middot; {BLOCK_META[detailPopup.block].icon} {BLOCK_META[detailPopup.block].label} &middot; {totalMin} min
                  </p>
                </div>
                <button onClick={() => setDetailPopup(null)} style={{ background: "none", border: "none", fontSize: 18, cursor: "pointer", color: COLORS.warmGray }}>{"\u2715"}</button>
              </div>

              {/* Difficulty summary */}
              <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
                {diffSummary.allTeem ? (
                  <span style={{ padding: "3px 10px", borderRadius: 10, fontSize: 11, fontWeight: 600, background: COLORS.goldLight, color: "#b8860b" }}>{"\u{1F91D}"} Teem effort (all)</span>
                ) : diffSummary.teem === 0 ? (
                  <span style={{ padding: "3px 10px", borderRadius: 10, fontSize: 11, fontWeight: 600, background: COLORS.greenPale, color: "#2d7a3a" }}>All flying solo</span>
                ) : (
                  <>
                    <span style={{ padding: "3px 8px", borderRadius: 10, fontSize: 11, fontWeight: 600, background: COLORS.greenPale, color: "#2d7a3a" }}>{diffSummary.solo} solo</span>
                    <span style={{ padding: "3px 8px", borderRadius: 10, fontSize: 11, fontWeight: 600, background: COLORS.goldLight, color: "#b8860b" }}>{diffSummary.teem} teem</span>
                  </>
                )}
              </div>

              {/* Subtask list */}
              <div style={{ fontSize: 11, color: COLORS.lightText, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8 }}>
                {task.subtasks.length} Steps
              </div>
              {task.subtasks.map((st, sIdx) => (
                <div key={sIdx} style={{
                  display: "flex", alignItems: "center", gap: 8, padding: "8px 10px",
                  borderRadius: 8, marginBottom: 3, background: "#f9f9f9",
                  borderLeft: `3px solid ${(task.allTeem || st.d === "teem") ? COLORS.gold : COLORS.green}`,
                }}>
                  <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.warmGray, width: 18, textAlign: "center" }}>{sIdx + 1}</span>
                  <span style={{ flex: 1, fontSize: 13, color: COLORS.darkText }}>{st.n}</span>
                  <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.teal, background: COLORS.tealPale, padding: "1px 6px", borderRadius: 4 }}>{st.m}m</span>
                  <span style={{
                    fontSize: 9, fontWeight: 600, padding: "2px 6px", borderRadius: 6,
                    background: (task.allTeem || st.d === "teem") ? COLORS.goldLight : COLORS.greenPale,
                    color: (task.allTeem || st.d === "teem") ? "#b8860b" : "#2d7a3a",
                  }}>{(task.allTeem || st.d === "teem") ? "Teem" : "Solo"}</span>
                </div>
              ))}

              <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                <button style={{
                  background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 10,
                  padding: "10px 20px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                  display: "flex", alignItems: "center", gap: 6
                }}>
                  {"\u270F\uFE0F"} Edit in detail view
                </button>
                <button onClick={() => {
                  setDeleteConfirm({ day: detailPopup.day, block: detailPopup.block, taskIdx: detailPopup.taskIdx });
                  setDetailPopup(null);
                }} style={{
                  background: COLORS.white, color: COLORS.red, border: `1px solid ${COLORS.red}`, borderRadius: 10,
                  padding: "10px 20px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit"
                }}>
                  {"\u{1F5D1}\uFE0F"} Remove
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MAIN GRID */}
      <div style={{ padding: "20px 24px" }}>
        {viewMode === "block" ? (
          /* === BLOCK VIEW: One time block across all 7 days === */
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 10 }}>
              {DAYS.map((day, dIdx) => {
                const tasks = weekRoutines[day][activeBlock] || [];
                const totalMin = tasks.reduce((s, t) => t.subtasks.reduce((ss, st) => ss + st.m, s), 0);
                const dayStats = getDayStats(day);
                const isToday = dIdx === 3; // Wed = "today" for demo

                return (
                  <div key={day} style={{
                    background: COLORS.white, borderRadius: 14,
                    border: isToday ? `2px solid ${COLORS.teal}` : `1px solid ${COLORS.border}`,
                    overflow: "hidden", display: "flex", flexDirection: "column",
                  }}>
                    {/* Day header */}
                    <div style={{
                      padding: "12px 14px 10px", borderBottom: `1px solid ${COLORS.border}`,
                      background: isToday ? COLORS.tealPale : "transparent"
                    }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 700, color: isToday ? COLORS.teal : COLORS.darkText }}>
                            {isToday ? `${DAYS_FULL[dIdx]} (Today)` : DAYS_FULL[dIdx]}
                          </div>
                          <div style={{ fontSize: 11, color: COLORS.lightText }}>
                            {tasks.length} tasks &middot; {totalMin}m
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Task list */}
                    <div style={{ padding: "8px 8px", flex: 1 }}>
                      {tasks.length === 0 && (
                        <div style={{ textAlign: "center", padding: "16px 0", fontSize: 12, color: COLORS.warmGray }}>
                          No tasks yet
                        </div>
                      )}
                      {tasks.map((task, tIdx) => {
                        const diff = getDifficultySummary(task);
                        const tMin = task.subtasks.reduce((s, st) => s + st.m, 0);
                        const hKey = `${day}-${activeBlock}-${tIdx}`;
                        const isHovered = hoveredTask === hKey;

                        return (
                          <div
                            key={tIdx}
                            onMouseEnter={() => setHoveredTask(hKey)}
                            onMouseLeave={() => setHoveredTask(null)}
                            onClick={() => setDetailPopup({ day, block: activeBlock, taskIdx: tIdx })}
                            style={{
                              padding: "8px 10px", borderRadius: 10, marginBottom: 6,
                              background: isHovered ? COLORS.tealPale : "#f9f9f9",
                              border: `1px solid ${isHovered ? COLORS.teal + "40" : "transparent"}`,
                              cursor: "pointer", transition: "all 0.15s",
                              position: "relative",
                            }}
                          >
                            <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.darkText, marginBottom: 4 }}>
                              {task.name}
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 4, flexWrap: "wrap" }}>
                              <span style={{ fontSize: 10, color: COLORS.lightText }}>
                                {task.subtasks.length} steps &middot; {tMin}m
                              </span>
                              {diff.allTeem ? (
                                <span style={{ fontSize: 9, padding: "1px 6px", borderRadius: 6, fontWeight: 600, background: COLORS.goldLight, color: "#b8860b" }}>
                                  Teem (all)
                                </span>
                              ) : diff.teem > 0 && diff.solo > 0 ? (
                                <>
                                  <span style={{ fontSize: 9, padding: "1px 5px", borderRadius: 6, fontWeight: 600, background: COLORS.greenPale, color: "#2d7a3a" }}>{diff.solo}S</span>
                                  <span style={{ fontSize: 9, padding: "1px 5px", borderRadius: 6, fontWeight: 600, background: COLORS.goldLight, color: "#b8860b" }}>{diff.teem}T</span>
                                </>
                              ) : diff.teem > 0 ? (
                                <span style={{ fontSize: 9, padding: "1px 6px", borderRadius: 6, fontWeight: 600, background: COLORS.goldLight, color: "#b8860b" }}>Teem</span>
                              ) : (
                                <span style={{ fontSize: 9, padding: "1px 6px", borderRadius: 6, fontWeight: 600, background: COLORS.greenPale, color: "#2d7a3a" }}>Solo</span>
                              )}
                            </div>

                            {/* Hover actions */}
                            {isHovered && (
                              <div style={{
                                position: "absolute", top: 4, right: 4, display: "flex", gap: 2
                              }}>
                                <button
                                  onClick={(e) => { e.stopPropagation(); setDeleteConfirm({ day, block: activeBlock, taskIdx: tIdx }); }}
                                  title="Remove"
                                  style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: "2px 5px", fontSize: 11, cursor: "pointer", color: COLORS.warmGray, lineHeight: 1 }}>
                                  {"\u{1F5D1}\uFE0F"}
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {/* Quick add */}
                      {quickAddDay === day ? (
                        <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
                          <input
                            autoFocus
                            value={quickAddName}
                            onChange={(e) => setQuickAddName(e.target.value)}
                            onKeyDown={(e) => { if (e.key === "Enter") quickAdd(day); if (e.key === "Escape") { setQuickAddDay(null); setQuickAddName(""); } }}
                            placeholder="Task name..."
                            style={{
                              flex: 1, fontSize: 12, border: `1px solid ${COLORS.teal}`, borderRadius: 6,
                              padding: "6px 8px", fontFamily: "inherit", outline: "none"
                            }}
                          />
                          <button onClick={() => quickAdd(day)} style={{
                            background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 6,
                            padding: "6px 10px", fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "inherit"
                          }}>{"\u2713"}</button>
                          <button onClick={() => { setQuickAddDay(null); setQuickAddName(""); }} style={{
                            background: COLORS.white, color: COLORS.warmGray, border: `1px solid ${COLORS.border}`, borderRadius: 6,
                            padding: "6px 8px", fontSize: 11, cursor: "pointer", fontFamily: "inherit"
                          }}>{"\u2715"}</button>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setQuickAddDay(day); setQuickAddName(""); }}
                          style={{
                            background: "none", border: `1px dashed ${COLORS.border}`, borderRadius: 8,
                            padding: "6px", width: "100%", color: COLORS.teal, fontSize: 11,
                            fontWeight: 500, cursor: "pointer", fontFamily: "inherit", marginTop: 2
                          }}
                        >+ Add</button>
                      )}
                    </div>

                    {/* Day total footer */}
                    <div style={{
                      padding: "8px 12px", borderTop: `1px solid ${COLORS.border}`,
                      display: "flex", justifyContent: "space-between", fontSize: 10, color: COLORS.lightText
                    }}>
                      <span>All blocks: {dayStats.totalTasks} tasks</span>
                      <span>{dayStats.totalMin}m total</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* === OVERVIEW MODE: All blocks condensed per day === */
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 10 }}>
            {DAYS.map((day, dIdx) => {
              const routine = weekRoutines[day];
              const dayStats = getDayStats(day);
              const isToday = dIdx === 3;

              return (
                <div key={day} style={{
                  background: COLORS.white, borderRadius: 14,
                  border: isToday ? `2px solid ${COLORS.teal}` : `1px solid ${COLORS.border}`,
                  overflow: "hidden"
                }}>
                  {/* Day header */}
                  <div style={{
                    padding: "12px 14px 10px", borderBottom: `1px solid ${COLORS.border}`,
                    background: isToday ? COLORS.tealPale : "transparent"
                  }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: isToday ? COLORS.teal : COLORS.darkText }}>
                      {isToday ? `${DAYS_FULL[dIdx]} (Today)` : DAYS_FULL[dIdx]}
                    </div>
                    <div style={{ fontSize: 11, color: COLORS.lightText }}>
                      {dayStats.totalTasks} tasks &middot; {Math.floor(dayStats.totalMin / 60)}h {dayStats.totalMin % 60}m
                    </div>
                  </div>

                  {/* Block sections */}
                  <div style={{ padding: "6px 8px" }}>
                    {Object.entries(BLOCK_META).map(([blockId, meta]) => {
                      const tasks = routine[blockId] || [];
                      if (tasks.length === 0) return null;
                      const blockMin = tasks.reduce((s, t) => t.subtasks.reduce((ss, st) => ss + st.m, s), 0);

                      return (
                        <div key={blockId} style={{ marginBottom: 8 }}>
                          {/* Block label */}
                          <div style={{
                            display: "flex", alignItems: "center", gap: 4, padding: "4px 6px",
                            fontSize: 10, fontWeight: 600, color: COLORS.lightText,
                            textTransform: "uppercase", letterSpacing: "0.3px"
                          }}>
                            <span style={{ fontSize: 12 }}>{meta.icon}</span> {meta.label}
                            <span style={{ marginLeft: "auto", fontWeight: 400 }}>{blockMin}m</span>
                          </div>

                          {/* Condensed task pills */}
                          {tasks.map((task, tIdx) => {
                            const diff = getDifficultySummary(task);
                            return (
                              <div
                                key={tIdx}
                                onClick={() => setDetailPopup({ day, block: blockId, taskIdx: tIdx })}
                                style={{
                                  display: "flex", alignItems: "center", gap: 4, padding: "5px 8px",
                                  borderRadius: 8, marginBottom: 2, cursor: "pointer",
                                  background: "#f9f9f9",
                                  borderLeft: `3px solid ${diff.allTeem || diff.teem > diff.solo ? COLORS.gold : COLORS.green}`,
                                  fontSize: 11, color: COLORS.darkText,
                                }}
                              >
                                <span style={{ flex: 1, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                  {task.name}
                                </span>
                                <span style={{ fontSize: 9, color: COLORS.lightText, whiteSpace: "nowrap" }}>
                                  {task.subtasks.reduce((s, st) => s + st.m, 0)}m
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Saia tip footer */}
      <div style={{ padding: "0 24px 24px" }}>
        <div style={{
          background: COLORS.goldLight, borderRadius: 14, padding: "14px 18px",
          display: "flex", alignItems: "center", gap: 12, border: `1px solid ${COLORS.gold}`
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: "50%", background: COLORS.gold,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 700, fontSize: 10, color: COLORS.teal, flexShrink: 0
          }}>Saia</div>
          <p style={{ fontSize: 13, color: COLORS.darkText, margin: 0, lineHeight: 1.5 }}>
            <strong>Tip:</strong> Click any task to see its details. Use the "+ Add" button under any day to quickly add a task, or switch to the detail editor for full control over subtasks and timing.
          </p>
        </div>
      </div>
    </div>
  );
};

export default WeeklyView;
