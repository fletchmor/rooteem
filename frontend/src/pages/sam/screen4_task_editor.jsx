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
  morning: { label: "Morning", icon: "\u2600\uFE0F", time: "7:00 AM" },
  midday: { label: "Midday", icon: "\u{1F324}\uFE0F", time: "3:30 PM" },
  evening: { label: "Evening", icon: "\u{1F319}", time: "6:00 PM" },
  night: { label: "Nighttime", icon: "\u{1F30C}", time: "8:00 PM" },
};

// Subtask data model: `d` for difficulty ("solo" or "teem"), task has `allTeem` override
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
  return week;
};

const getEffectiveDifficulty = (task, subtask) => task.allTeem ? "teem" : subtask.d;

const getDifficultySummary = (task) => {
  if (task.allTeem) return { solo: 0, teem: task.subtasks.length, allTeem: true };
  const solo = task.subtasks.filter(s => s.d === "solo").length;
  const teem = task.subtasks.filter(s => s.d === "teem").length;
  return { solo, teem, allTeem: false };
};

// Detect potential recurring tasks across the week
const findRecurringTasks = (weekRoutines) => {
  // Count how many days each task name appears
  const taskDayMap = {};
  DAYS.forEach(day => {
    const routine = weekRoutines[day];
    Object.values(routine).forEach(blockTasks => {
      blockTasks.forEach(task => {
        const key = task.name.toLowerCase().trim();
        if (!taskDayMap[key]) taskDayMap[key] = { name: task.name, days: new Set() };
        taskDayMap[key].days.add(day);
      });
    });
  });
  // Return tasks that appear on 2+ days (candidates for recurring)
  return Object.values(taskDayMap)
    .filter(t => t.days.size >= 2)
    .map(t => ({ name: t.name, days: [...t.days], count: t.days.size }));
};

const TaskEditor = () => {
  const navigate = useNavigate();
  const [selectedDay, setSelectedDay] = useState(0);
  const [activeBlock, setActiveBlock] = useState("morning");
  const [weekRoutines, setWeekRoutines] = useState(initWeek);
  const [editingTaskIdx, setEditingTaskIdx] = useState(null);
  const [editingSubtaskKey, setEditingSubtaskKey] = useState(null);
  const [taskLimitWarning, setTaskLimitWarning] = useState(false);
  const [limitAcknowledged, setLimitAcknowledged] = useState({});
  const [copyPromptStep, setCopyPromptStep] = useState(null); // null, "ask", "pickDays"
  const [copyTargetDays, setCopyTargetDays] = useState({});
  const [notification, setNotification] = useState(null);
  const [subtaskCopyPrompt, setSubtaskCopyPrompt] = useState(null);
  const [selectedCopySubs, setSelectedCopySubs] = useState({});
  const [copySubTarget, setCopySubTarget] = useState(null);
  const [subtaskLimitWarning, setSubtaskLimitWarning] = useState(null);
  const [subtaskLimitAcknowledged, setSubtaskLimitAcknowledged] = useState({});

  // NEW: Track which days Sam has finished editing
  const [completedDays, setCompletedDays] = useState({});
  // NEW: Week completion flow state
  const [weekCompleteStep, setWeekCompleteStep] = useState(null); // null, "celebrate", "recurring"
  const [recurringSelections, setRecurringSelections] = useState({}); // { taskName: true/false }

  const dayKey = DAYS[selectedDay];
  const dayRoutine = weekRoutines[dayKey];
  const blockTasks = dayRoutine[activeBlock] || [];
  const allDaysDone = DAYS.every(d => completedDays[d]);

  const updateBlock = (newTasks) => {
    setWeekRoutines(prev => ({
      ...prev,
      [dayKey]: { ...prev[dayKey], [activeBlock]: newTasks }
    }));
  };

  const showNotif = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 2500);
  };

  // Mark current day as done and move to next incomplete day (or show week complete)
  const markDayDone = () => {
    const newCompleted = { ...completedDays, [dayKey]: true };
    setCompletedDays(newCompleted);
    setCopyPromptStep(null);
    setEditingTaskIdx(null);
    setEditingSubtaskKey(null);

    // Check if all days are now done
    const allDone = DAYS.every(d => newCompleted[d]);
    if (allDone) {
      setWeekCompleteStep("celebrate");
      return;
    }

    // Auto-advance to next incomplete day
    const nextIncomplete = DAYS.findIndex((d, i) => i > selectedDay && !newCompleted[d]);
    if (nextIncomplete !== -1) {
      setSelectedDay(nextIncomplete);
      showNotif(`${DAYS_FULL[selectedDay]} is all set! Moving to ${DAYS_FULL[nextIncomplete]}.`);
    } else {
      // Wrap around to first incomplete
      const first = DAYS.findIndex(d => !newCompleted[d]);
      if (first !== -1) {
        setSelectedDay(first);
        showNotif(`${DAYS_FULL[selectedDay]} is all set! Moving to ${DAYS_FULL[first]}.`);
      }
    }
    setActiveBlock("morning");
  };

  // --- Task operations ---
  const addTask = () => {
    const ackKey = `${dayKey}-${activeBlock}`;
    if (blockTasks.length >= 6 && !limitAcknowledged[ackKey]) {
      setTaskLimitWarning(true);
      return;
    }
    updateBlock([...blockTasks, { name: "New task", allTeem: false, subtasks: [{n:"Step 1",m:5,d:"solo"}] }]);
    setEditingTaskIdx(blockTasks.length);
  };

  const forceAdd = () => {
    setTaskLimitWarning(false);
    updateBlock([...blockTasks, { name: "New task", allTeem: false, subtasks: [{n:"Step 1",m:5,d:"solo"}] }]);
    setEditingTaskIdx(blockTasks.length);
  };

  const forceAddPermanent = () => {
    const ackKey = `${dayKey}-${activeBlock}`;
    setLimitAcknowledged(prev => ({...prev, [ackKey]: true}));
    setTaskLimitWarning(false);
    updateBlock([...blockTasks, { name: "New task", allTeem: false, subtasks: [{n:"Step 1",m:5,d:"solo"}] }]);
    setEditingTaskIdx(blockTasks.length);
  };

  const deleteTask = (idx) => {
    updateBlock(blockTasks.filter((_, i) => i !== idx));
    if (editingTaskIdx === idx) setEditingTaskIdx(null);
  };

  const moveTask = (idx, direction) => {
    const newIdx = idx + direction;
    if (newIdx < 0 || newIdx >= blockTasks.length) return;
    const updated = [...blockTasks];
    [updated[idx], updated[newIdx]] = [updated[newIdx], updated[idx]];
    updateBlock(updated);
    if (editingTaskIdx === idx) setEditingTaskIdx(newIdx);
  };

  const updateTaskName = (idx, newName) => {
    const updated = [...blockTasks];
    updated[idx] = { ...updated[idx], name: newName };
    updateBlock(updated);
  };

  const toggleAllTeem = (idx) => {
    const updated = [...blockTasks];
    const task = { ...updated[idx] };
    task.allTeem = !task.allTeem;
    if (task.allTeem) {
      task.subtasks = task.subtasks.map(s => ({ ...s, d: "teem" }));
    }
    updated[idx] = task;
    updateBlock(updated);
  };

  const toggleSubtaskDifficulty = (taskIdx, subIdx) => {
    const task = blockTasks[taskIdx];
    if (task.allTeem) return;
    const updated = [...blockTasks];
    const t = { ...updated[taskIdx] };
    t.subtasks = [...t.subtasks];
    t.subtasks[subIdx] = { ...t.subtasks[subIdx], d: t.subtasks[subIdx].d === "solo" ? "teem" : "solo" };
    updated[taskIdx] = t;
    updateBlock(updated);
  };

  // --- Subtask operations ---
  const doAddSubtask = (taskIdx) => {
    const updated = [...blockTasks];
    const task = { ...updated[taskIdx] };
    const defaultD = task.allTeem ? "teem" : "solo";
    task.subtasks = [...task.subtasks, {n:"New step", m:5, d: defaultD}];
    updated[taskIdx] = task;
    updateBlock(updated);
    setEditingSubtaskKey(`${taskIdx}-${task.subtasks.length - 1}`);
  };

  const addSubtask = (taskIdx) => {
    const task = blockTasks[taskIdx];
    if (task.subtasks.length >= 6 && !subtaskLimitAcknowledged[taskIdx]) {
      setSubtaskLimitWarning(taskIdx);
      return;
    }
    doAddSubtask(taskIdx);
  };

  const forceAddSubtask = (taskIdx) => { doAddSubtask(taskIdx); setSubtaskLimitWarning(null); };
  const forceAddSubtaskPermanent = (taskIdx) => { doAddSubtask(taskIdx); setSubtaskLimitAcknowledged(prev => ({ ...prev, [taskIdx]: true })); setSubtaskLimitWarning(null); };

  const deleteSubtask = (taskIdx, subIdx) => {
    const updated = [...blockTasks];
    const task = { ...updated[taskIdx] };
    task.subtasks = task.subtasks.filter((_, i) => i !== subIdx);
    updated[taskIdx] = task;
    updateBlock(updated);
  };

  const updateSubtask = (taskIdx, subIdx, field, value) => {
    const updated = [...blockTasks];
    const task = { ...updated[taskIdx] };
    task.subtasks = [...task.subtasks];
    task.subtasks[subIdx] = { ...task.subtasks[subIdx], [field]: value };
    updated[taskIdx] = task;
    updateBlock(updated);
  };

  const moveSubtask = (taskIdx, subIdx, direction) => {
    const newIdx = subIdx + direction;
    const task = blockTasks[taskIdx];
    if (newIdx < 0 || newIdx >= task.subtasks.length) return;
    const updated = [...blockTasks];
    const t = { ...updated[taskIdx] };
    t.subtasks = [...t.subtasks];
    [t.subtasks[subIdx], t.subtasks[newIdx]] = [t.subtasks[newIdx], t.subtasks[subIdx]];
    updated[taskIdx] = t;
    updateBlock(updated);
  };

  // --- Smart subtask copy suggestions ---
  const SUBTASK_SUGGESTIONS = {
    "brush teeth": { block: "night", reason: "Brushing teeth is a great nighttime habit too!" },
    "wash face": { block: "night", reason: "Washing face before bed is a wonderful routine!" },
    "stretch": { block: "night", reason: "Stretching before bed can help Stu wind down!" },
    "deep breaths": { block: "morning", reason: "Deep breaths are a calming way to start the day!" },
    "pack backpack": { block: "morning", reason: "Some Stus prefer packing their backpack in the morning!" },
    "choose tomorrow's clothes": { block: "morning", reason: "Picking clothes can also work as a morning task!" },
    "have a snack": { block: "evening", reason: "A snack before dinner can help with focus!" },
    "tidy up": { block: "evening", reason: "A quick tidy-up before dinner keeps things cozy!" },
    "pick up toys": { block: "evening", reason: "An evening pick-up keeps the space ready for tomorrow!" },
  };

  const getSuggestions = (taskIdx) => {
    const task = blockTasks[taskIdx];
    const suggestions = [];
    task.subtasks.forEach((st, sIdx) => {
      const key = st.n.toLowerCase();
      Object.entries(SUBTASK_SUGGESTIONS).forEach(([match, info]) => {
        if (key.includes(match) && info.block !== activeBlock) {
          suggestions.push({ subIdx: sIdx, subtask: st, targetBlock: info.block, reason: info.reason });
        }
      });
    });
    return suggestions;
  };

  const showSubtaskCopyPrompt = (taskIdx) => {
    const suggestions = getSuggestions(taskIdx);
    setSubtaskCopyPrompt({ taskIdx, suggestions, noSuggestions: suggestions.length === 0 });
    setSelectedCopySubs({});
    setCopySubTarget(null);
  };

  const copySelectedSubtasks = () => {
    if (!copySubTarget) return;
    const task = blockTasks[subtaskCopyPrompt.taskIdx];
    const subsToAdd = Object.keys(selectedCopySubs).filter(k => selectedCopySubs[k]).map(k => ({ ...task.subtasks[parseInt(k)] }));
    if (subsToAdd.length === 0) return;
    const targetTasks = dayRoutine[copySubTarget] || [];
    setWeekRoutines(prev => ({
      ...prev,
      [dayKey]: { ...prev[dayKey], [copySubTarget]: [...targetTasks, { name: task.name, allTeem: task.allTeem, subtasks: subsToAdd }] }
    }));
    showNotif(`Added ${subsToAdd.map(s => s.n).join(", ")} to ${BLOCK_META[copySubTarget].label}!`);
    setSubtaskCopyPrompt(null);
  };

  // --- Copy day routine (triggered by "Done editing") ---
  const triggerCopyPrompt = () => {
    setCopyPromptStep("ask");
    setCopyTargetDays({});
  };

  const copyToSelectedDays = () => {
    const targets = Object.keys(copyTargetDays).filter(d => copyTargetDays[d]);
    if (targets.length === 0) return;
    setWeekRoutines(prev => {
      const updated = { ...prev };
      targets.forEach(d => { updated[d] = JSON.parse(JSON.stringify(prev[dayKey])); });
      return updated;
    });
    // Also mark the copied-to days as done
    const newCompleted = { ...completedDays, [dayKey]: true };
    targets.forEach(d => { newCompleted[d] = true; });
    setCompletedDays(newCompleted);
    setCopyPromptStep(null);
    setEditingTaskIdx(null);
    setEditingSubtaskKey(null);

    const names = targets.map(d => DAYS_FULL[DAYS.indexOf(d)]);
    showNotif(`Copied to ${names.join(", ")}!`);

    // Check if all days done
    const allDone = DAYS.every(d => newCompleted[d]);
    if (allDone) {
      setTimeout(() => setWeekCompleteStep("celebrate"), 800);
      return;
    }

    // Auto-advance to next incomplete day
    const nextIncomplete = DAYS.findIndex((d, i) => i > selectedDay && !newCompleted[d]);
    const target = nextIncomplete !== -1 ? nextIncomplete : DAYS.findIndex(d => !newCompleted[d]);
    if (target !== -1) {
      setTimeout(() => {
        setSelectedDay(target);
        setActiveBlock("morning");
      }, 600);
    }
  };

  // --- Computed ---
  const blockTaskCount = blockTasks.length;
  const blockTotalMin = blockTasks.reduce((sum, t) => sum + t.subtasks.reduce((s, st) => s + st.m, 0), 0);
  const completedDayCount = DAYS.filter(d => completedDays[d]).length;
  const recurringTasks = weekCompleteStep === "recurring" ? findRecurringTasks(weekRoutines) : [];

  return (
    <div style={{ minHeight: "100vh", background: COLORS.offWhite, fontFamily: "Figtree, system-ui, sans-serif" }}>
      {/* Notification toast */}
      {notification && (
        <div style={{
          position: "fixed", top: 20, left: "50%", transform: "translateX(-50%)", zIndex: 100,
          background: COLORS.teal, color: COLORS.white, padding: "10px 24px", borderRadius: 10,
          fontSize: 14, fontWeight: 600, boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
        }}>
          {notification}
        </div>
      )}

      {/* Header */}
      <div style={{ background: COLORS.white, borderBottom: `1px solid ${COLORS.border}`, padding: "16px 32px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button onClick={() => navigate("/sam/dashboard")} style={{
              background: "none", border: `1px solid ${COLORS.border}`, borderRadius: 8,
              padding: "6px 12px", cursor: "pointer", fontSize: 13, color: COLORS.lightText, fontFamily: "inherit"
            }}>
              {"\u2190"} Back to Dashboard
            </button>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: COLORS.darkText, margin: 0 }}>
                {"\u270F\uFE0F"} Edit Routines
              </h1>
              <p style={{ fontSize: 13, color: COLORS.lightText, margin: "2px 0 0" }}>
                {completedDayCount > 0
                  ? `${completedDayCount} of 7 days done \u2014 ${7 - completedDayCount === 0 ? "all set!" : `${7 - completedDayCount} to go`}`
                  : "Customize tasks, subtasks, times, and difficulty tags for each day"}
              </p>
            </div>
          </div>
        </div>

        {/* Day selector with completion indicators */}
        <div style={{ display: "flex", gap: 6, marginTop: 16 }}>
          {DAYS.map((day, i) => {
            const isDone = completedDays[day];
            const isActive = selectedDay === i;
            return (
              <button
                key={day}
                onClick={() => { setSelectedDay(i); setEditingTaskIdx(null); setEditingSubtaskKey(null); setCopyPromptStep(null); }}
                style={{
                  flex: 1, padding: "10px 0", borderRadius: 10, border: "none",
                  fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                  background: isActive ? COLORS.teal : isDone ? COLORS.greenPale : COLORS.offWhite,
                  color: isActive ? COLORS.white : isDone ? COLORS.green : COLORS.lightText,
                  position: "relative",
                }}
              >
                {isDone && !isActive && <span style={{ fontSize: 10, marginRight: 2 }}>{"\u2713"}</span>}
                {day}
              </button>
            );
          })}
        </div>
      </div>

      {/* WEEK COMPLETE OVERLAY */}
      {weekCompleteStep === "celebrate" && (
        <div style={{ padding: "40px 32px", textAlign: "center" }}>
          <div style={{
            background: COLORS.white, borderRadius: 20, padding: "40px", maxWidth: 500, margin: "0 auto",
            border: `2px solid ${COLORS.green}`, boxShadow: "0 8px 24px rgba(0,0,0,0.08)"
          }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>{"\u{1F389}\u{1F38A}"}</div>
            <h2 style={{ fontSize: 24, fontWeight: 700, color: COLORS.darkText, margin: "0 0 8px" }}>
              The whole week is set!
            </h2>
            <p style={{ fontSize: 15, color: COLORS.lightText, margin: "0 0 24px", lineHeight: 1.6 }}>
              Amazing work getting every day organized. One more thing before you go...
            </p>
            <button
              onClick={() => setWeekCompleteStep("recurring")}
              style={{
                background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 12,
                padding: "14px 32px", fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit"
              }}
            >
              Check for recurring tasks
            </button>
            <button
              onClick={() => { setWeekCompleteStep(null); showNotif("Week setup complete!"); }}
              style={{
                background: "none", border: "none", color: COLORS.lightText, fontSize: 13,
                cursor: "pointer", marginTop: 10, display: "block", margin: "10px auto 0", fontFamily: "inherit"
              }}
            >
              Skip for now
            </button>
          </div>
        </div>
      )}

      {/* RECURRING TASK PROMPT */}
      {weekCompleteStep === "recurring" && (
        <div style={{ padding: "40px 32px" }}>
          <div style={{
            background: COLORS.white, borderRadius: 20, padding: "32px", maxWidth: 560, margin: "0 auto",
            border: `2px solid ${COLORS.teal}`, boxShadow: "0 8px 24px rgba(0,0,0,0.08)"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <div style={{
                width: 36, height: 36, borderRadius: "50%", background: COLORS.gold,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 700, fontSize: 11, color: COLORS.teal, flexShrink: 0
              }}>Saia</div>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: COLORS.darkText, margin: 0 }}>
                  Do any of these happen every week?
                </h3>
                <p style={{ fontSize: 13, color: COLORS.lightText, margin: "2px 0 0" }}>
                  Mark tasks that repeat the same day and time each week, and we'll keep them on the schedule automatically.
                </p>
              </div>
            </div>

            {recurringTasks.length > 0 ? (
              <div>
                {recurringTasks.map((rt, idx) => {
                  const isSelected = recurringSelections[rt.name];
                  return (
                    <div
                      key={idx}
                      onClick={() => setRecurringSelections(prev => ({ ...prev, [rt.name]: !prev[rt.name] }))}
                      style={{
                        display: "flex", alignItems: "center", gap: 12, padding: "12px 14px",
                        borderRadius: 10, marginBottom: 6, cursor: "pointer",
                        background: isSelected ? COLORS.tealPale : "#f9f9f9",
                        border: isSelected ? `2px solid ${COLORS.teal}` : `2px solid transparent`,
                      }}
                    >
                      <div style={{
                        width: 22, height: 22, borderRadius: 6, flexShrink: 0,
                        background: isSelected ? COLORS.teal : COLORS.white,
                        border: `2px solid ${isSelected ? COLORS.teal : COLORS.border}`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color: COLORS.white, fontSize: 12, fontWeight: 700
                      }}>
                        {isSelected && "\u2713"}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.darkText }}>{rt.name}</div>
                        <div style={{ fontSize: 12, color: COLORS.lightText }}>
                          Appears on {rt.days.map(d => DAYS_FULL[DAYS.indexOf(d)]).join(", ")} ({rt.count} days)
                        </div>
                      </div>
                      <span style={{ fontSize: 18 }}>{"\u{1F501}"}</span>
                    </div>
                  );
                })}

                <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
                  <button
                    onClick={() => {
                      const marked = Object.keys(recurringSelections).filter(k => recurringSelections[k]);
                      setWeekCompleteStep(null);
                      if (marked.length > 0) {
                        showNotif(`Marked ${marked.length} task${marked.length > 1 ? "s" : ""} as recurring!`);
                      } else {
                        showNotif("Week setup complete!");
                      }
                    }}
                    style={{
                      background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 10,
                      padding: "12px 24px", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit"
                    }}
                  >
                    {Object.values(recurringSelections).some(Boolean) ? "Save recurring tasks" : "Done"}
                  </button>
                  <button
                    onClick={() => { setWeekCompleteStep(null); showNotif("Week setup complete!"); }}
                    style={{
                      background: COLORS.white, color: COLORS.darkText, border: `1px solid ${COLORS.border}`, borderRadius: 10,
                      padding: "12px 24px", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit"
                    }}
                  >
                    None of these repeat
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "20px 0" }}>
                <p style={{ fontSize: 14, color: COLORS.lightText }}>
                  No repeated tasks found across the week. You're all set!
                </p>
                <button
                  onClick={() => { setWeekCompleteStep(null); showNotif("Week setup complete!"); }}
                  style={{
                    background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 10,
                    padding: "12px 24px", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", marginTop: 10
                  }}
                >
                  Finish setup
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main content area — hidden during week complete flow */}
      {!weekCompleteStep && (
        <div style={{ display: "flex", padding: "20px 32px", gap: 20 }}>
          {/* Block selector sidebar */}
          <div style={{ width: 200, flexShrink: 0 }}>
            <div style={{ fontSize: 11, color: COLORS.lightText, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8 }}>Time Blocks</div>
            {Object.entries(BLOCK_META).map(([blockId, meta]) => {
              const tasks = dayRoutine[blockId] || [];
              const totalMin = tasks.reduce((sum, t) => sum + t.subtasks.reduce((s, st) => s + st.m, 0), 0);
              return (
                <div
                  key={blockId}
                  onClick={() => { setActiveBlock(blockId); setEditingTaskIdx(null); setEditingSubtaskKey(null); }}
                  style={{
                    display: "flex", alignItems: "center", gap: 10, padding: "12px 14px",
                    borderRadius: 12, cursor: "pointer", marginBottom: 4,
                    background: activeBlock === blockId ? COLORS.white : "transparent",
                    border: activeBlock === blockId ? `2px solid ${COLORS.teal}` : "2px solid transparent",
                  }}
                >
                  <span style={{ fontSize: 22 }}>{meta.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.darkText }}>{meta.label}</div>
                    <div style={{ fontSize: 11, color: COLORS.lightText }}>
                      {tasks.length} tasks &middot; {totalMin} min
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Day summary */}
            <div style={{
              marginTop: 16, padding: "14px", borderRadius: 12, background: COLORS.white,
              border: `1px solid ${COLORS.border}`
            }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.darkText, marginBottom: 6 }}>
                {DAYS_FULL[selectedDay]} Summary
              </div>
              {Object.entries(BLOCK_META).map(([blockId, meta]) => {
                const tasks = dayRoutine[blockId] || [];
                return (
                  <div key={blockId} style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: COLORS.lightText, padding: "3px 0" }}>
                    <span>{meta.icon} {meta.label}</span>
                    <span style={{ fontWeight: 600 }}>{tasks.length} tasks</span>
                  </div>
                );
              })}
              <div style={{ borderTop: `1px solid ${COLORS.border}`, marginTop: 6, paddingTop: 6, display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 700, color: COLORS.teal }}>
                <span>Total</span>
                <span>{Object.values(dayRoutine).flat().length} tasks</span>
              </div>
            </div>

            {/* Week progress */}
            <div style={{
              marginTop: 12, padding: "14px", borderRadius: 12,
              background: completedDayCount > 0 ? COLORS.greenPale : COLORS.white,
              border: `1px solid ${completedDayCount > 0 ? COLORS.green : COLORS.border}`
            }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.darkText, marginBottom: 4 }}>
                Week Progress
              </div>
              <div style={{ display: "flex", gap: 4, marginBottom: 6 }}>
                {DAYS.map(d => (
                  <div key={d} style={{
                    flex: 1, height: 6, borderRadius: 3,
                    background: completedDays[d] ? COLORS.green : COLORS.border,
                    transition: "background 0.3s"
                  }} />
                ))}
              </div>
              <div style={{ fontSize: 11, color: COLORS.lightText, fontWeight: 600 }}>
                {completedDayCount}/7 days done
              </div>
            </div>
          </div>

          {/* Task editing area */}
          <div style={{ flex: 1 }}>
            {/* Block header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 28 }}>{BLOCK_META[activeBlock].icon}</span>
                <div>
                  <h2 style={{ fontSize: 20, fontWeight: 700, color: COLORS.darkText, margin: 0 }}>
                    {BLOCK_META[activeBlock].label}
                  </h2>
                  <p style={{ fontSize: 13, color: COLORS.lightText, margin: "2px 0 0" }}>
                    {blockTaskCount} tasks &middot; {blockTotalMin} min total &middot; Starts at {BLOCK_META[activeBlock].time}
                  </p>
                </div>
              </div>
              {completedDays[dayKey] && (
                <span style={{
                  padding: "4px 12px", borderRadius: 10, fontSize: 12, fontWeight: 600,
                  background: COLORS.greenPale, color: COLORS.green
                }}>
                  {"\u2713"} Day marked done
                </span>
              )}
            </div>

            {/* 7-task limit warning */}
            {taskLimitWarning && (
              <div style={{
                background: COLORS.goldLight, border: `1px solid ${COLORS.gold}`, borderRadius: 12,
                padding: "14px 16px", marginBottom: 16, display: "flex", alignItems: "flex-start", gap: 10
              }}>
                <span style={{ fontSize: 20, flexShrink: 0 }}>{"\u26A0\uFE0F"}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 13, fontWeight: 600, color: COLORS.darkText, margin: "0 0 4px" }}>
                    We recommend limiting this to 7 tasks to ensure Stu stays on task.
                  </p>
                  <p style={{ fontSize: 13, color: COLORS.lightText, margin: "0 0 10px" }}>
                    Do you want to continue adding additional tasks?
                  </p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button onClick={forceAdd} style={{
                      background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 8,
                      padding: "6px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit"
                    }}>Yes, add anyway</button>
                    <button onClick={forceAddPermanent} style={{
                      background: COLORS.white, color: COLORS.teal, border: `1px solid ${COLORS.teal}`, borderRadius: 8,
                      padding: "6px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit"
                    }}>Got it, don't remind me again</button>
                    <button onClick={() => setTaskLimitWarning(false)} style={{
                      background: COLORS.white, color: COLORS.darkText, border: `1px solid ${COLORS.border}`, borderRadius: 8,
                      padding: "6px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit"
                    }}>No, keep at 7</button>
                  </div>
                </div>
              </div>
            )}

            {/* Task list */}
            {blockTasks.map((task, tIdx) => {
              const isEditing = editingTaskIdx === tIdx;
              const taskTotalMin = task.subtasks.reduce((sum, s) => sum + s.m, 0);
              const diffSummary = getDifficultySummary(task);

              return (
                <div key={tIdx} style={{
                  background: COLORS.white, borderRadius: 14, marginBottom: 10,
                  border: isEditing ? `2px solid ${COLORS.teal}` : `1px solid ${COLORS.border}`,
                  overflow: "hidden"
                }}>
                  {/* Task header row */}
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", cursor: "pointer" }}
                    onClick={() => setEditingTaskIdx(isEditing ? null : tIdx)}
                  >
                    {/* Reorder */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 2, flexShrink: 0 }}>
                      <button onClick={(e) => { e.stopPropagation(); moveTask(tIdx, -1); }} disabled={tIdx === 0}
                        style={{ background: "none", border: "none", fontSize: 10, cursor: tIdx === 0 ? "default" : "pointer", color: tIdx === 0 ? COLORS.border : COLORS.warmGray, padding: 0, lineHeight: 1 }}>{"\u25B2"}</button>
                      <button onClick={(e) => { e.stopPropagation(); moveTask(tIdx, 1); }} disabled={tIdx === blockTasks.length - 1}
                        style={{ background: "none", border: "none", fontSize: 10, cursor: tIdx === blockTasks.length - 1 ? "default" : "pointer", color: tIdx === blockTasks.length - 1 ? COLORS.border : COLORS.warmGray, padding: 0, lineHeight: 1 }}>{"\u25BC"}</button>
                    </div>

                    {/* Task number */}
                    <div style={{
                      width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                      background: COLORS.tealPale, display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 13, fontWeight: 700, color: COLORS.teal
                    }}>{tIdx + 1}</div>

                    {/* Task name */}
                    <div style={{ flex: 1 }}>
                      {isEditing ? (
                        <input value={task.name} onChange={(e) => updateTaskName(tIdx, e.target.value)} onClick={(e) => e.stopPropagation()}
                          style={{ fontSize: 15, fontWeight: 600, color: COLORS.darkText, border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: "4px 8px", fontFamily: "inherit", outline: "none", width: "100%" }} />
                      ) : (
                        <span style={{ fontSize: 15, fontWeight: 600, color: COLORS.darkText }}>{task.name}</span>
                      )}
                    </div>

                    {/* Difficulty summary */}
                    <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                      {diffSummary.allTeem ? (
                        <span style={{ padding: "3px 10px", borderRadius: 10, fontSize: 10, fontWeight: 600, background: COLORS.goldLight, color: "#b8860b", display: "flex", alignItems: "center", gap: 3 }}>
                          {"\u{1F91D}"} Teem effort (all)
                        </span>
                      ) : diffSummary.teem === 0 ? (
                        <span style={{ padding: "3px 10px", borderRadius: 10, fontSize: 10, fontWeight: 600, background: COLORS.greenPale, color: "#2d7a3a" }}>Flying solo</span>
                      ) : diffSummary.solo === 0 ? (
                        <span style={{ padding: "3px 10px", borderRadius: 10, fontSize: 10, fontWeight: 600, background: COLORS.goldLight, color: "#b8860b" }}>Teem effort</span>
                      ) : (
                        <>
                          <span style={{ padding: "3px 8px", borderRadius: 10, fontSize: 10, fontWeight: 600, background: COLORS.greenPale, color: "#2d7a3a" }}>{diffSummary.solo} solo</span>
                          <span style={{ padding: "3px 8px", borderRadius: 10, fontSize: 10, fontWeight: 600, background: COLORS.goldLight, color: "#b8860b" }}>{diffSummary.teem} teem</span>
                        </>
                      )}
                    </div>

                    <span style={{ fontSize: 12, color: COLORS.lightText, fontWeight: 500, whiteSpace: "nowrap" }}>{"\u23F1\uFE0F"} {taskTotalMin}m</span>
                    <span style={{ fontSize: 12, color: COLORS.warmGray }}>{task.subtasks.length} steps</span>

                    <button onClick={(e) => { e.stopPropagation(); deleteTask(tIdx); }} title="Remove task"
                      style={{ background: "none", border: "none", fontSize: 16, cursor: "pointer", color: COLORS.warmGray, padding: "2px 4px", lineHeight: 1 }}>{"\u{1F5D1}\uFE0F"}</button>

                    <span style={{ fontSize: 14, color: COLORS.warmGray, transform: isEditing ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>{"\u25BC"}</span>
                  </div>

                  {/* Expanded subtask editor */}
                  {isEditing && (
                    <div style={{ padding: "0 16px 16px", borderTop: `1px solid ${COLORS.border}` }}>

                      {/* Task-level "All Teem effort" toggle */}
                      <div style={{
                        margin: "12px 0", padding: "10px 14px", borderRadius: 10,
                        background: task.allTeem ? COLORS.goldLight : COLORS.offWhite,
                        border: `1px solid ${task.allTeem ? COLORS.gold : COLORS.border}`,
                        display: "flex", alignItems: "center", gap: 10, cursor: "pointer",
                      }} onClick={() => toggleAllTeem(tIdx)}>
                        <div style={{
                          width: 40, height: 22, borderRadius: 11, padding: 2, flexShrink: 0,
                          background: task.allTeem ? COLORS.gold : COLORS.warmGray,
                          transition: "background 0.2s", position: "relative",
                        }}>
                          <div style={{
                            width: 18, height: 18, borderRadius: "50%", background: COLORS.white,
                            transition: "transform 0.2s", transform: task.allTeem ? "translateX(18px)" : "translateX(0)",
                            boxShadow: "0 1px 3px rgba(0,0,0,0.2)"
                          }} />
                        </div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.darkText }}>Mark entire task as Teem effort</div>
                          <div style={{ fontSize: 11, color: COLORS.lightText }}>
                            {task.allTeem ? "All steps are set to Teem effort. Toggle off to set each step individually." : "Turn on to set every step to Teem effort at once"}
                          </div>
                        </div>
                        {task.allTeem && <span style={{ marginLeft: "auto", fontSize: 16 }}>{"\u{1F91D}"}</span>}
                      </div>

                      {/* Subtask list */}
                      <div style={{ marginTop: 8 }}>
                        <div style={{ fontSize: 11, color: COLORS.lightText, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8 }}>
                          Subtasks ({task.subtasks.length} steps{task.subtasks.length >= 7 ? " \u2014 7+ is a lot!" : ""})
                        </div>
                        {task.subtasks.map((st, sIdx) => {
                          const subKey = `${tIdx}-${sIdx}`;
                          const isEditingSub = editingSubtaskKey === subKey;
                          const effectiveD = getEffectiveDifficulty(task, st);
                          return (
                            <div key={sIdx} style={{
                              display: "flex", alignItems: "center", gap: 8, padding: "8px 10px",
                              borderRadius: 8, marginBottom: 4,
                              background: isEditingSub ? COLORS.tealPale : "#f9f9f9",
                              border: isEditingSub ? `1px solid ${COLORS.teal}30` : "1px solid transparent"
                            }}>
                              <div style={{ display: "flex", flexDirection: "column", gap: 1, flexShrink: 0 }}>
                                <button onClick={() => moveSubtask(tIdx, sIdx, -1)} disabled={sIdx === 0}
                                  style={{ background: "none", border: "none", fontSize: 8, cursor: sIdx === 0 ? "default" : "pointer", color: sIdx === 0 ? COLORS.border : COLORS.warmGray, padding: 0, lineHeight: 1 }}>{"\u25B2"}</button>
                                <button onClick={() => moveSubtask(tIdx, sIdx, 1)} disabled={sIdx === task.subtasks.length - 1}
                                  style={{ background: "none", border: "none", fontSize: 8, cursor: sIdx === task.subtasks.length - 1 ? "default" : "pointer", color: sIdx === task.subtasks.length - 1 ? COLORS.border : COLORS.warmGray, padding: 0, lineHeight: 1 }}>{"\u25BC"}</button>
                              </div>
                              <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.warmGray, width: 18, textAlign: "center", flexShrink: 0 }}>{sIdx + 1}</span>
                              <input value={st.n} onChange={(e) => updateSubtask(tIdx, sIdx, "n", e.target.value)} onFocus={() => setEditingSubtaskKey(subKey)}
                                style={{ flex: 1, fontSize: 13, color: COLORS.darkText, border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: "4px 8px", fontFamily: "inherit", outline: "none", background: COLORS.white }} />

                              {/* Per-subtask difficulty toggle */}
                              <button onClick={() => toggleSubtaskDifficulty(tIdx, sIdx)} title={task.allTeem ? "Task-level override is on" : "Click to toggle"}
                                style={{
                                  padding: "3px 8px", borderRadius: 8, fontSize: 10, fontWeight: 600, cursor: task.allTeem ? "default" : "pointer",
                                  border: "none", fontFamily: "inherit", whiteSpace: "nowrap", opacity: task.allTeem ? 0.5 : 1,
                                  background: effectiveD === "solo" ? COLORS.greenPale : COLORS.goldLight,
                                  color: effectiveD === "solo" ? "#2d7a3a" : "#b8860b",
                                }}>
                                {effectiveD === "solo" ? "\u{1F3C3} Solo" : "\u{1F91D} Teem"}
                              </button>

                              <div style={{ display: "flex", alignItems: "center", gap: 3, flexShrink: 0 }}>
                                <input type="text" inputMode="numeric" value={st.m} onClick={(e) => e.target.select()}
                                  onChange={(e) => { const val = e.target.value; if (val === "" || /^\d+$/.test(val)) updateSubtask(tIdx, sIdx, "m", val === "" ? "" : parseInt(val)); }}
                                  onBlur={(e) => { const val = parseInt(e.target.value); if (!val || val < 1) updateSubtask(tIdx, sIdx, "m", 1); }}
                                  style={{ width: 44, fontSize: 12, textAlign: "center", border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: "4px 4px", fontFamily: "inherit", outline: "none", background: COLORS.white, color: COLORS.teal, fontWeight: 600 }} />
                                <span style={{ fontSize: 11, color: COLORS.lightText }}>min</span>
                              </div>

                              <button onClick={() => deleteSubtask(tIdx, sIdx)} title="Remove step"
                                style={{ background: "none", border: "none", fontSize: 13, cursor: "pointer", color: COLORS.warmGray, padding: "2px", lineHeight: 1 }}>{"\u2715"}</button>
                            </div>
                          );
                        })}

                        {/* Subtask limit warning */}
                        {subtaskLimitWarning === tIdx && (
                          <div style={{ background: COLORS.goldLight, border: `1px solid ${COLORS.gold}`, borderRadius: 8, padding: "12px 14px", marginTop: 6, display: "flex", alignItems: "flex-start", gap: 8 }}>
                            <span style={{ fontSize: 16, flexShrink: 0 }}>{"\u26A0\uFE0F"}</span>
                            <div style={{ flex: 1 }}>
                              <p style={{ fontSize: 12, fontWeight: 600, color: COLORS.darkText, margin: "0 0 3px" }}>We recommend keeping it to 7 steps so Stu doesn't feel overwhelmed.</p>
                              <p style={{ fontSize: 12, color: COLORS.lightText, margin: "0 0 8px" }}>Want to add more anyway?</p>
                              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                <button onClick={() => forceAddSubtask(tIdx)} style={{ background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 6, padding: "5px 12px", fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>Yes, add a step</button>
                                <button onClick={() => forceAddSubtaskPermanent(tIdx)} style={{ background: COLORS.white, color: COLORS.teal, border: `1px solid ${COLORS.teal}`, borderRadius: 6, padding: "5px 12px", fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>Got it, don't remind me</button>
                                <button onClick={() => setSubtaskLimitWarning(null)} style={{ background: COLORS.white, color: COLORS.darkText, border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: "5px 12px", fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>No, keep at 7</button>
                              </div>
                            </div>
                          </div>
                        )}

                        <button onClick={() => addSubtask(tIdx)} style={{
                          background: "none", border: `1px dashed ${COLORS.border}`, borderRadius: 8,
                          padding: "8px", width: "100%", color: COLORS.teal, fontSize: 12,
                          fontWeight: 500, cursor: "pointer", marginTop: 4, fontFamily: "inherit"
                        }}>+ Add a step</button>
                      </div>

                      {/* Saia subtask copy suggestion */}
                      <div style={{ marginTop: 14, paddingTop: 12, borderTop: `1px solid ${COLORS.border}` }}>
                        {subtaskCopyPrompt && subtaskCopyPrompt.taskIdx === tIdx ? (
                          <div>
                            {subtaskCopyPrompt.noSuggestions ? (
                              <div style={{ background: COLORS.goldLight, borderRadius: 10, padding: "14px 16px", display: "flex", alignItems: "center", gap: 10, border: `1px solid ${COLORS.gold}` }}>
                                <div style={{ width: 28, height: 28, borderRadius: "50%", background: COLORS.gold, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 9, color: COLORS.teal, flexShrink: 0 }}>Saia</div>
                                <p style={{ fontSize: 13, color: COLORS.darkText, margin: 0 }}>These steps look good right where they are! No suggestions for now.</p>
                                <button onClick={() => setSubtaskCopyPrompt(null)} style={{ background: "none", border: "none", fontSize: 14, cursor: "pointer", color: COLORS.warmGray }}>{"\u2715"}</button>
                              </div>
                            ) : (
                              <div style={{ background: COLORS.goldLight, borderRadius: 12, padding: "16px", border: `1px solid ${COLORS.gold}` }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                                  <div style={{ width: 28, height: 28, borderRadius: "50%", background: COLORS.gold, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 9, color: COLORS.teal, flexShrink: 0 }}>Saia</div>
                                  <p style={{ fontSize: 14, fontWeight: 600, color: COLORS.darkText, margin: 0 }}>Some of these steps would be great at other times of day too!</p>
                                </div>
                                {subtaskCopyPrompt.suggestions.map((sug, sIdx) => (
                                  <div key={sIdx} onClick={() => { setSelectedCopySubs(prev => ({ ...prev, [sug.subIdx]: !prev[sug.subIdx] })); if (!copySubTarget) setCopySubTarget(sug.targetBlock); }}
                                    style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 8, marginBottom: 4, background: selectedCopySubs[sug.subIdx] ? COLORS.tealPale : COLORS.white, border: selectedCopySubs[sug.subIdx] ? `1px solid ${COLORS.teal}40` : `1px solid ${COLORS.border}`, cursor: "pointer" }}>
                                    <div style={{ width: 20, height: 20, borderRadius: 4, flexShrink: 0, background: selectedCopySubs[sug.subIdx] ? COLORS.teal : COLORS.white, border: `2px solid ${selectedCopySubs[sug.subIdx] ? COLORS.teal : COLORS.border}`, display: "flex", alignItems: "center", justifyContent: "center", color: COLORS.white, fontSize: 12, fontWeight: 700 }}>
                                      {selectedCopySubs[sug.subIdx] && "\u2713"}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                      <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.darkText }}>{sug.subtask.n}</div>
                                      <div style={{ fontSize: 11, color: COLORS.lightText }}>{BLOCK_META[sug.targetBlock].icon} {sug.reason}</div>
                                    </div>
                                  </div>
                                ))}
                                {Object.values(selectedCopySubs).some(Boolean) && (
                                  <div style={{ marginTop: 10 }}>
                                    <div style={{ fontSize: 11, color: COLORS.lightText, fontWeight: 600, marginBottom: 6 }}>Add to:</div>
                                    <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
                                      {Object.entries(BLOCK_META).map(([bId, meta]) => bId !== activeBlock && (
                                        <button key={bId} onClick={() => setCopySubTarget(bId)} style={{
                                          padding: "6px 12px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                                          background: copySubTarget === bId ? COLORS.teal : COLORS.white, color: copySubTarget === bId ? COLORS.white : COLORS.darkText,
                                          border: copySubTarget === bId ? `2px solid ${COLORS.teal}` : `1px solid ${COLORS.border}`, display: "flex", alignItems: "center", gap: 4
                                        }}><span style={{ fontSize: 14 }}>{meta.icon}</span> {meta.label}</button>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                                  <button onClick={copySelectedSubtasks} disabled={!Object.values(selectedCopySubs).some(Boolean) || !copySubTarget}
                                    style={{ background: (Object.values(selectedCopySubs).some(Boolean) && copySubTarget) ? COLORS.teal : COLORS.warmGray, color: COLORS.white, border: "none", borderRadius: 8, padding: "8px 16px", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                                    {copySubTarget ? `Add to ${BLOCK_META[copySubTarget].label} too` : "Select a time block"}
                                  </button>
                                  <button onClick={() => setSubtaskCopyPrompt(null)} style={{ background: COLORS.white, color: COLORS.darkText, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "8px 16px", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>No thanks</button>
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <button onClick={() => showSubtaskCopyPrompt(tIdx)} style={{
                            background: COLORS.goldLight, border: `1px solid ${COLORS.gold}`, borderRadius: 10,
                            padding: "10px 14px", width: "100%", cursor: "pointer", fontFamily: "inherit",
                            display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: COLORS.darkText
                          }}>
                            <div style={{ width: 24, height: 24, borderRadius: "50%", background: COLORS.gold, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 8, color: COLORS.teal, flexShrink: 0 }}>Saia</div>
                            <span>Some of these steps might work at other times of day too!</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Add task button */}
            <button onClick={addTask} style={{
              background: COLORS.white, border: `2px dashed ${COLORS.border}`, borderRadius: 14,
              padding: "16px", width: "100%", color: COLORS.teal, fontSize: 14,
              fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 6
            }}>+ Add a task to {BLOCK_META[activeBlock].label}</button>

            {/* Wizard-style copy prompt (after "Done editing") */}
            {copyPromptStep === "ask" && (
              <div style={{
                marginTop: 20, background: COLORS.tealPale, borderRadius: 14, padding: "20px 24px",
                border: `2px solid ${COLORS.teal}`, textAlign: "center"
              }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>{"\u{1F389}"}</div>
                <p style={{ fontSize: 16, fontWeight: 700, color: COLORS.darkText, margin: "0 0 4px" }}>
                  Nice work on {DAYS_FULL[selectedDay]}'s routine!
                </p>
                <p style={{ fontSize: 13, color: COLORS.lightText, margin: "0 0 16px" }}>
                  Should this routine be copied to another day in the week?
                </p>
                <div style={{ display: "flex", justifyContent: "center", gap: 10 }}>
                  <button onClick={() => setCopyPromptStep("pickDays")} style={{
                    background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 10,
                    padding: "10px 24px", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit"
                  }}>Yes, let me pick days</button>
                  <button onClick={() => markDayDone()} style={{
                    background: COLORS.white, color: COLORS.darkText, border: `1px solid ${COLORS.border}`, borderRadius: 10,
                    padding: "10px 24px", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit"
                  }}>No, just this day</button>
                </div>
              </div>
            )}

            {copyPromptStep === "pickDays" && (
              <div style={{
                marginTop: 20, background: COLORS.tealPale, borderRadius: 14, padding: "20px 24px",
                border: `2px solid ${COLORS.teal}`
              }}>
                <p style={{ fontSize: 15, fontWeight: 700, color: COLORS.darkText, margin: "0 0 4px" }}>
                  Copy {DAYS_FULL[selectedDay]}'s routine to:
                </p>
                <p style={{ fontSize: 13, color: COLORS.lightText, margin: "0 0 14px" }}>
                  Select one or more days. This will replace the existing routine on those days.
                </p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                  {DAYS.map((d, i) => {
                    if (i === selectedDay) return null;
                    const isSelected = copyTargetDays[d];
                    return (
                      <button key={d} onClick={() => setCopyTargetDays(prev => ({ ...prev, [d]: !prev[d] }))}
                        style={{
                          padding: "10px 18px", borderRadius: 10, fontSize: 13, fontWeight: 600,
                          cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s",
                          background: isSelected ? COLORS.teal : COLORS.white,
                          color: isSelected ? COLORS.white : COLORS.darkText,
                          border: isSelected ? `2px solid ${COLORS.teal}` : `2px solid ${COLORS.border}`,
                        }}>
                        {isSelected ? "\u2713 " : ""}{DAYS_FULL[i]}
                      </button>
                    );
                  })}
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button onClick={copyToSelectedDays}
                    disabled={Object.values(copyTargetDays).filter(Boolean).length === 0}
                    style={{
                      background: Object.values(copyTargetDays).filter(Boolean).length > 0 ? COLORS.teal : COLORS.warmGray,
                      color: COLORS.white, border: "none", borderRadius: 10,
                      padding: "10px 24px", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit"
                    }}>Copy routine</button>
                  <button onClick={() => markDayDone()} style={{
                    background: COLORS.white, color: COLORS.darkText, border: `1px solid ${COLORS.border}`, borderRadius: 10,
                    padding: "10px 24px", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit"
                  }}>Cancel</button>
                </div>
              </div>
            )}

            {/* Done editing button + Saia tip (only when not in copy flow) */}
            {!copyPromptStep && (
              <>
                <button onClick={triggerCopyPrompt} style={{
                  marginTop: 20, background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 14,
                  padding: "14px 24px", width: "100%", fontSize: 15, fontWeight: 700,
                  cursor: "pointer", fontFamily: "inherit"
                }}>
                  {"\u2713"} Done editing {DAYS_FULL[selectedDay]}
                </button>

                <div style={{
                  marginTop: 12, background: COLORS.goldLight, borderRadius: 14, padding: "14px 18px",
                  display: "flex", alignItems: "center", gap: 12, border: `1px solid ${COLORS.gold}`
                }}>
                  <div style={{ width: 32, height: 32, borderRadius: "50%", background: COLORS.gold, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 10, color: COLORS.teal, flexShrink: 0 }}>Saia</div>
                  <p style={{ fontSize: 13, color: COLORS.darkText, margin: 0, lineHeight: 1.5 }}>
                    <strong>Tip:</strong> Each step can be tagged as Flying solo or Teem effort.
                    Use the toggle at the top of a task to set all steps to Teem effort at once.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskEditor;
