import { useState, useEffect, useCallback } from "react";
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

const DAYS_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAYS_FULL = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// Updated data model: difficulty at subtask level with `d` field, task has `allTeem` override
const INITIAL_ROUTINES = {
  morning: {
    label: "Morning", icon: "\u2600\uFE0F", time: "7:00 AM",
    tasks: [
      { name: "Wake up", allTeem: false, subtasks: [{n:"Get out of bed",m:2,d:"solo"},{n:"Stretch",m:2,d:"solo"},{n:"Use the bathroom",m:3,d:"solo"},{n:"Wash face",m:2,d:"solo"}], completed: 4, total: 4 },
      { name: "Get ready", allTeem: false, subtasks: [{n:"Brush teeth",m:3,d:"solo"},{n:"Comb hair",m:2,d:"solo"},{n:"Get dressed",m:5,d:"teem"},{n:"Put on shoes",m:2,d:"solo"}], completed: 2, total: 4 },
      { name: "Breakfast", allTeem: false, subtasks: [{n:"Sit at table",m:1,d:"solo"},{n:"Eat breakfast",m:15,d:"solo"},{n:"Clear plate",m:2,d:"solo"}], completed: 0, total: 3 },
      { name: "Head out", allTeem: true, subtasks: [{n:"Check backpack",m:3,d:"teem"},{n:"Grab lunch",m:2,d:"teem"},{n:"Jacket",m:1,d:"teem"},{n:"Say goodbye",m:1,d:"teem"}], completed: 0, total: 4 },
      { name: "Tidy room", allTeem: false, subtasks: [{n:"Make bed",m:3,d:"solo"},{n:"Pick up toys",m:5,d:"solo"},{n:"Put books away",m:3,d:"solo"}], completed: 0, total: 3 },
    ]
  },
  midday: {
    label: "Midday", icon: "\u{1F324}\uFE0F", time: "3:30 PM",
    tasks: [
      { name: "After school", allTeem: false, subtasks: [{n:"Unpack backpack",m:3,d:"solo"},{n:"Put away lunch box",m:2,d:"solo"},{n:"Change clothes",m:5,d:"solo"},{n:"Have a snack",m:10,d:"solo"}], completed: 0, total: 4 },
      { name: "Homework time", allTeem: false, subtasks: [{n:"Gather supplies",m:3,d:"teem"},{n:"Review assignments",m:5,d:"teem"},{n:"Work 20 min",m:20,d:"solo"},{n:"Take a break",m:5,d:"solo"}], completed: 0, total: 4 },
    ]
  },
  evening: {
    label: "Evening", icon: "\u{1F319}", time: "6:00 PM",
    tasks: [
      { name: "Dinner", allTeem: false, subtasks: [{n:"Wash hands",m:2,d:"solo"},{n:"Set table",m:3,d:"solo"},{n:"Eat together",m:20,d:"solo"},{n:"Clear plate",m:2,d:"solo"}], completed: 0, total: 4 },
      { name: "Wind down", allTeem: false, subtasks: [{n:"Pick up belongings",m:5,d:"solo"},{n:"Choose tomorrow's clothes",m:3,d:"solo"},{n:"Pack backpack",m:5,d:"solo"}], completed: 0, total: 3 },
    ]
  },
  night: {
    label: "Nighttime", icon: "\u{1F30C}", time: "8:00 PM",
    tasks: [
      { name: "Bedtime routine", allTeem: false, subtasks: [{n:"Bath or shower",m:15,d:"teem"},{n:"Brush teeth",m:3,d:"solo"},{n:"Pajamas",m:3,d:"solo"},{n:"Pick a story",m:2,d:"solo"}], completed: 0, total: 4 },
      { name: "Settle in", allTeem: false, subtasks: [{n:"Get into bed",m:2,d:"solo"},{n:"Lights dimmed",m:1,d:"solo"},{n:"Deep breaths",m:3,d:"solo"},{n:"Goodnight!",m:1,d:"solo"}], completed: 0, total: 4 },
    ]
  },
};

// Helper: get difficulty summary for a task
const getDifficultySummary = (task) => {
  if (task.allTeem) return { solo: 0, teem: task.subtasks.length, allTeem: true };
  const solo = task.subtasks.filter(s => s.d === "solo").length;
  const teem = task.subtasks.filter(s => s.d === "teem").length;
  return { solo, teem, allTeem: false };
};

// Helper: get effective difficulty for display
const getEffectiveDifficulty = (task, subtask) => {
  return task.allTeem ? "teem" : subtask.d;
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [saiaTip, setSaiaTip] = useState("");
  const [saiaTipLoading, setSaiaTipLoading] = useState(false);
  const [selectedDay, setSelectedDay] = useState(2); // Wednesday
  const [activeStu, setActiveStu] = useState(0);
  const [expandedBlock, setExpandedBlock] = useState("morning");
  const [editingTask, setEditingTask] = useState(null);
  const [editDraft, setEditDraft] = useState(null);

  const [taskLimitWarning, setTaskLimitWarning] = useState(null);
  const [limitAcknowledged, setLimitAcknowledged] = useState({});
  const [samName, setSamName] = useState("Sam");
  const [editingSamName, setEditingSamName] = useState(false);
  const [samNameInput, setSamNameInput] = useState("Sam");
  const [showSettings, setShowSettings] = useState(false);
  const [routines, setRoutines] = useState(INITIAL_ROUTINES);

  const addNewTask = (blockId) => {
    const block = routines[blockId];
    const newTask = {
      name: `New task ${block.tasks.length + 1}`,
      allTeem: false,
      subtasks: [{n:"Step 1",m:5,d:"solo"},{n:"Step 2",m:5,d:"solo"}],
      completed: 0,
      total: 2,
    };
    setRoutines(prev => ({
      ...prev,
      [blockId]: { ...prev[blockId], tasks: [...prev[blockId].tasks, newTask] }
    }));
  };

  const addTaskToBlock = (blockId) => {
    const block = routines[blockId];
    if (block.tasks.length >= 6 && !limitAcknowledged[blockId]) {
      setTaskLimitWarning(blockId);
      return;
    }
    addNewTask(blockId);
  };

  const forceAddTask = (blockId) => {
    addNewTask(blockId);
    setTaskLimitWarning(null);
  };

  const forceAddTaskPermanent = (blockId) => {
    addNewTask(blockId);
    setLimitAcknowledged(prev => ({ ...prev, [blockId]: true }));
    setTaskLimitWarning(null);
  };

  const updateTask = (blockId, tIdx, draft) => {
    setRoutines(prev => ({
      ...prev,
      [blockId]: {
        ...prev[blockId],
        tasks: prev[blockId].tasks.map((t, i) => {
          if (i !== tIdx) return t;
          return {
            ...t,
            name: draft.name,
            subtasks: draft.subtasks,
            total: draft.subtasks.length,
            completed: Math.min(t.completed, draft.subtasks.length),
          };
        })
      }
    }));
    setEditingTask(null);
    setEditDraft(null);
  };

  const deleteTask = (blockId, taskIndex) => {
    setRoutines(prev => ({
      ...prev,
      [blockId]: {
        ...prev[blockId],
        tasks: prev[blockId].tasks.filter((_, i) => i !== taskIndex)
      }
    }));
  };

  const stus = [
    { name: "Maya", age: 8 },
    { name: "Leo", age: 12 },
  ];
  const stu = stus[activeStu];

  const fetchSaiaTip = useCallback((signal) => {
    setSaiaTipLoading(true);
    setSaiaTip("");
    const blocks = Object.values(routines).map(b => ({
      label: b.label, time: b.time,
      tasks: b.tasks.map(t => ({ name: t.name, subtasks: t.subtasks })),
    }));
    fetch("/api/saia/tip", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stuName: stus[activeStu].name, blocks }),
      signal,
    }).then(res => {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      const read = () => reader.read().then(({ done, value }) => {
        if (done) { setSaiaTipLoading(false); return; }
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop();
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const payload = line.slice(6);
          if (payload === "[DONE]") { setSaiaTipLoading(false); return; }
          const { text } = JSON.parse(payload);
          if (text) setSaiaTip(prev => prev + text);
        }
        read();
      });
      read();
    }).catch(err => {
      if (err.name !== "AbortError") setSaiaTip("Unable to load tip right now.");
      setSaiaTipLoading(false);
    });
  }, [activeStu, routines]);

  useEffect(() => {
    const controller = new AbortController();
    fetchSaiaTip(controller.signal);
    return () => controller.abort();
  }, [fetchSaiaTip]);

  const todayBlocks = Object.entries(routines);
  const totalTasks = todayBlocks.reduce((sum, [, block]) => sum + block.tasks.length, 0);
  const completedTasks = todayBlocks.reduce((sum, [, block]) =>
    sum + block.tasks.filter(t => t.completed === t.total).length, 0
  );
  const totalSubtasks = todayBlocks.reduce((sum, [, block]) =>
    sum + block.tasks.reduce((s, t) => s + t.total, 0), 0
  );
  const completedSubtasks = todayBlocks.reduce((sum, [, block]) =>
    sum + block.tasks.reduce((s, t) => s + t.completed, 0), 0
  );
  const progressPct = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  // Count solo and teem subtasks across all blocks
  const allSoloCount = todayBlocks.reduce((sum, [, block]) =>
    sum + block.tasks.reduce((s, t) => {
      if (t.allTeem) return s;
      return s + t.subtasks.filter(st => st.d === "solo").length;
    }, 0), 0
  );
  const allTeemCount = todayBlocks.reduce((sum, [, block]) =>
    sum + block.tasks.reduce((s, t) => {
      if (t.allTeem) return s + t.subtasks.length;
      return s + t.subtasks.filter(st => st.d === "teem").length;
    }, 0), 0
  );

  return (
    <div style={{ minHeight: "100vh", background: COLORS.offWhite, fontFamily: "Figtree, system-ui, sans-serif", display: "flex" }}>
      {/* Sidebar */}
      <div style={{ width: 240, background: COLORS.teal, padding: "20px 0", display: "flex", flexDirection: "column", flexShrink: 0 }}>
        {/* Logo */}
        <div style={{ padding: "0 20px 20px", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid rgba(255,255,255,0.15)" }}>
          <img src="/logo.png" alt="Rooteem" style={{ width: 36, height: 36, objectFit: "contain" }} />
          <span style={{ color: COLORS.white, fontSize: 20, fontWeight: 600 }}>Rooteem</span>
        </div>

        {/* Stu Switcher */}
        <div style={{ padding: "16px 16px 12px" }}>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8 }}>Your Stus</div>
          {stus.map((s, i) => (
            <div
              key={i}
              onClick={() => setActiveStu(i)}
              style={{
                display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
                borderRadius: 10, cursor: "pointer", marginBottom: 4,
                background: activeStu === i ? "rgba(255,255,255,0.15)" : "transparent",
              }}
            >
              <div style={{
                width: 32, height: 32, borderRadius: "50%",
                background: activeStu === i ? COLORS.gold : "rgba(255,255,255,0.1)",
                color: activeStu === i ? COLORS.teal : "rgba(255,255,255,0.6)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 700, fontSize: 14
              }}>
                {s.name[0]}
              </div>
              <div>
                <div style={{ color: COLORS.white, fontSize: 14, fontWeight: activeStu === i ? 600 : 400 }}>{s.name}</div>
                <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 11 }}>Age {s.age}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Nav */}
        <div style={{ padding: "8px 16px", flex: 1 }}>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8 }}>Manage</div>
          {[
            { icon: "\u{1F4CB}", label: "Today's Routine", active: true },
            { icon: "\u{1F4C5}", label: "Weekly View", active: false, onClick: () => navigate("/sam/weekly") },
            { icon: "\u270F\uFE0F", label: "Edit Routines", active: false, onClick: () => navigate("/sam/tasks") },
            { icon: "\u{1F31F}", label: "Rewards", active: false, onClick: () => navigate("/sam/rewards") },
          ].map((item, i) => (
            <div
              key={i}
              onClick={item.onClick}
              style={{
                display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
                borderRadius: 10, cursor: "pointer", marginBottom: 2,
                background: item.active ? "rgba(255,255,255,0.12)" : "transparent",
                color: item.active ? COLORS.white : "rgba(255,255,255,0.6)",
                fontSize: 14, fontWeight: item.active ? 600 : 400,
              }}
            >
              <span style={{ fontSize: 16 }}>{item.icon}</span>
              {item.label}
            </div>
          ))}

          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", marginTop: 20, marginBottom: 8 }}>Premium</div>
          {[
            { icon: "\u{1F4CA}", label: "Analytics Dashboard" },
            { icon: "\u{1F517}", label: "Calendar Sync" },
            { icon: "\u{1F465}", label: "Share with Others" },
          ].map((item, i) => (
            <div
              key={i}
              style={{
                display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
                borderRadius: 10, marginBottom: 2,
                color: "rgba(255,255,255,0.35)", fontSize: 14,
                cursor: "default",
              }}
            >
              <span style={{ fontSize: 16 }}>{item.icon}</span>
              {item.label}
              <span style={{ marginLeft: "auto", background: "rgba(255,255,255,0.1)", padding: "2px 8px", borderRadius: 10, fontSize: 10, fontWeight: 600, color: "rgba(255,255,255,0.4)" }}>PRO</span>
            </div>
          ))}
        </div>

        {/* Sam footer with editable name & settings */}
        <div style={{ padding: "16px 20px", borderTop: "1px solid rgba(255,255,255,0.15)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", color: COLORS.white, fontWeight: 600, fontSize: 13 }}>{samName[0]}</div>
            <div style={{ flex: 1 }}>
              {editingSamName ? (
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <input
                    value={samNameInput}
                    onChange={(e) => setSamNameInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && samNameInput.trim()) {
                        setSamName(samNameInput.trim());
                        setEditingSamName(false);
                      }
                      if (e.key === "Escape") {
                        setSamNameInput(samName);
                        setEditingSamName(false);
                      }
                    }}
                    autoFocus
                    style={{
                      background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)",
                      borderRadius: 6, padding: "3px 8px", color: COLORS.white, fontSize: 13,
                      fontWeight: 600, fontFamily: "inherit", outline: "none", width: 100
                    }}
                  />
                  <button
                    onClick={() => { if (samNameInput.trim()) { setSamName(samNameInput.trim()); setEditingSamName(false); } }}
                    style={{ background: "none", border: "none", color: COLORS.gold, fontSize: 14, cursor: "pointer", padding: 2 }}
                  >{"\u2713"}</button>
                </div>
              ) : (
                <div
                  onClick={() => { setSamNameInput(samName); setEditingSamName(true); }}
                  style={{ color: COLORS.white, fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
                  title="Click to change your name"
                >
                  {samName} (You) <span style={{ fontSize: 10, color: "rgba(255,255,255,0.4)" }}>{"\u270F\uFE0F"}</span>
                </div>
              )}
              <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 11 }}>Setup Admin Manager</div>
            </div>

            {/* Settings gear */}
            <div
              onClick={() => setShowSettings(!showSettings)}
              style={{
                width: 28, height: 28, borderRadius: 8, cursor: "pointer",
                background: showSettings ? "rgba(255,255,255,0.15)" : "transparent",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 16, color: "rgba(255,255,255,0.6)"
              }}
              title="Settings"
            >{"\u2699\uFE0F"}</div>
          </div>

          {/* Settings dropdown */}
          {showSettings && (
            <div style={{
              marginTop: 10, background: "rgba(255,255,255,0.1)", borderRadius: 10, padding: "10px 12px"
            }}>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8 }}>Settings</div>
              {[
                { icon: "\u{1F464}", label: "Edit Profile" },
                { icon: "\u{1F514}", label: "Notifications" },
                { icon: "\u{1F3A8}", label: "Appearance" },
                { icon: "\u{1F512}", label: "Privacy" },
                { icon: "\u2753", label: "Help & Support" },
              ].map((item, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex", alignItems: "center", gap: 8, padding: "8px 8px",
                    borderRadius: 8, cursor: "pointer", color: "rgba(255,255,255,0.7)",
                    fontSize: 13, marginBottom: 2,
                  }}
                >
                  <span style={{ fontSize: 14 }}>{item.icon}</span>
                  {item.label}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, overflow: "auto" }}>
        {/* Top bar */}
        <div style={{ background: COLORS.white, padding: "16px 32px", borderBottom: `1px solid ${COLORS.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h1 style={{ fontSize: 22, color: COLORS.darkText, fontWeight: 700, margin: "0 0 2px" }}>
              {stu.name}'s Routine
            </h1>
            <p style={{ fontSize: 13, color: COLORS.lightText, margin: 0 }}>
              {DAYS_FULL[selectedDay]}, March 12, 2026
            </p>
          </div>

          {/* Day selector */}
          <div style={{ display: "flex", gap: 6 }}>
            {DAYS_SHORT.map((day, i) => (
              <button
                key={day}
                onClick={() => setSelectedDay(i)}
                style={{
                  width: 42, height: 42, borderRadius: 10, border: "none",
                  fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                  background: selectedDay === i ? COLORS.teal : COLORS.offWhite,
                  color: selectedDay === i ? COLORS.white : COLORS.lightText,
                }}
              >
                {day}
              </button>
            ))}
          </div>
        </div>

        {/* Progress banner */}
        <div style={{ padding: "20px 32px 0" }}>
          <div style={{ background: COLORS.white, borderRadius: 16, padding: "20px 24px", border: `1px solid ${COLORS.border}`, display: "flex", alignItems: "center", gap: 24 }}>
            {/* Progress circle */}
            <div style={{ position: "relative", width: 72, height: 72, flexShrink: 0 }}>
              <svg width="72" height="72" viewBox="0 0 72 72">
                <circle cx="36" cy="36" r="30" fill="none" stroke={COLORS.border} strokeWidth="6" />
                <circle cx="36" cy="36" r="30" fill="none" stroke={progressPct >= 100 ? COLORS.green : COLORS.teal}
                  strokeWidth="6" strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 30}`}
                  strokeDashoffset={`${2 * Math.PI * 30 * (1 - progressPct / 100)}`}
                  transform="rotate(-90 36 36)" />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 700, color: COLORS.teal }}>
                {progressPct}%
              </div>
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 16, fontWeight: 600, color: COLORS.darkText, marginBottom: 4 }}>
                {progressPct === 0 ? `${stu.name}'s day is just getting started` :
                 progressPct < 50 ? `${stu.name} is making progress!` :
                 progressPct < 100 ? `${stu.name} is doing great \u2014 almost there!` :
                 `Root! Root! ${stu.name} completed everything!`}
              </div>
              <div style={{ fontSize: 13, color: COLORS.lightText }}>
                {completedTasks} of {totalTasks} primary tasks complete &middot; {completedSubtasks} of {totalSubtasks} subtasks done
              </div>
            </div>

            {/* Quick stats — now counts subtask-level difficulties */}
            <div style={{ display: "flex", gap: 16, flexShrink: 0 }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.green }}>
                  {allSoloCount}
                </div>
                <div style={{ fontSize: 10, color: COLORS.lightText, fontWeight: 600 }}>Flying{"\n"}solo</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.gold }}>
                  {allTeemCount}
                </div>
                <div style={{ fontSize: 10, color: COLORS.lightText, fontWeight: 600 }}>Teem{"\n"}effort</div>
              </div>
            </div>
          </div>
        </div>

        {/* Time blocks */}
        <div style={{ padding: "20px 32px 32px" }}>
          {todayBlocks.map(([blockId, block]) => {
            const isExpanded = expandedBlock === blockId;
            const blockCompleted = block.tasks.filter(t => t.completed === t.total).length;
            const blockTotal = block.tasks.length;

            return (
              <div key={blockId} style={{ marginBottom: 12 }}>
                {/* Block header */}
                <div
                  onClick={() => setExpandedBlock(isExpanded ? null : blockId)}
                  style={{
                    display: "flex", alignItems: "center", gap: 12, padding: "14px 18px",
                    background: COLORS.white, borderRadius: isExpanded ? "14px 14px 0 0" : 14,
                    border: `1px solid ${COLORS.border}`,
                    borderBottom: isExpanded ? `1px solid ${COLORS.border}` : `1px solid ${COLORS.border}`,
                    cursor: "pointer",
                  }}
                >
                  <span style={{ fontSize: 24 }}>{block.icon}</span>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: 16, fontWeight: 600, color: COLORS.darkText }}>{block.label}</span>
                    <span style={{ fontSize: 13, color: COLORS.lightText, marginLeft: 8 }}>{block.time}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 13, color: blockCompleted === blockTotal && blockTotal > 0 ? COLORS.green : COLORS.lightText, fontWeight: 600 }}>
                      {blockCompleted}/{blockTotal} tasks
                    </span>
                    <span style={{ fontSize: 18, color: COLORS.warmGray, transform: isExpanded ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>{"\u25BC"}</span>
                  </div>
                </div>

                {/* Expanded tasks */}
                {isExpanded && (
                  <div style={{
                    background: COLORS.white, borderRadius: "0 0 14px 14px",
                    border: `1px solid ${COLORS.border}`, borderTop: "none",
                    padding: "8px 12px 12px"
                  }}>
                    {block.tasks.map((task, tIdx) => {
                      const isComplete = task.completed === task.total;
                      const isEditing = editingTask === `${blockId}-${tIdx}`;
                      const diffSummary = getDifficultySummary(task);
                      return (
                        <div
                          key={tIdx}
                          style={{
                            display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 8px",
                            borderBottom: tIdx < block.tasks.length - 1 ? `1px solid ${COLORS.border}` : "none",
                          }}
                        >
                          {/* Status indicator */}
                          <div style={{
                            width: 28, height: 28, borderRadius: 8, marginTop: 2, flexShrink: 0,
                            background: isComplete ? COLORS.green : `${COLORS.teal}15`,
                            border: `2px solid ${isComplete ? COLORS.green : COLORS.border}`,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            color: COLORS.white, fontSize: 14, fontWeight: 700,
                          }}>
                            {isComplete && "\u2713"}
                          </div>

                          {/* Task content */}
                          <div style={{ flex: 1 }}>
                            {isEditing && editDraft ? (
                              /* ── Edit mode ── */
                              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                                {/* Task name */}
                                <input
                                  value={editDraft.name}
                                  onChange={e => setEditDraft(d => ({ ...d, name: e.target.value }))}
                                  style={{
                                    fontSize: 15, fontWeight: 600, fontFamily: "inherit",
                                    border: `1px solid ${COLORS.teal}`, borderRadius: 8,
                                    padding: "6px 10px", outline: "none", color: COLORS.darkText,
                                    width: "100%", boxSizing: "border-box",
                                  }}
                                />
                                {/* Subtasks */}
                                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                  {editDraft.subtasks.map((st, sIdx) => (
                                    <div key={sIdx} style={{ display: "flex", gap: 6, alignItems: "center" }}>
                                      <input
                                        value={st.n}
                                        onChange={e => setEditDraft(d => ({
                                          ...d,
                                          subtasks: d.subtasks.map((s, i) => i === sIdx ? { ...s, n: e.target.value } : s)
                                        }))}
                                        placeholder="Step name"
                                        style={{
                                          flex: 1, fontSize: 12, fontFamily: "inherit",
                                          border: `1px solid ${COLORS.border}`, borderRadius: 6,
                                          padding: "4px 8px", outline: "none", color: COLORS.darkText,
                                        }}
                                      />
                                      <input
                                        type="number"
                                        min="1"
                                        value={st.m}
                                        onChange={e => setEditDraft(d => ({
                                          ...d,
                                          subtasks: d.subtasks.map((s, i) => i === sIdx ? { ...s, m: parseInt(e.target.value) || 1 } : s)
                                        }))}
                                        style={{
                                          width: 52, fontSize: 12, fontFamily: "inherit",
                                          border: `1px solid ${COLORS.border}`, borderRadius: 6,
                                          padding: "4px 6px", outline: "none", color: COLORS.darkText, textAlign: "center",
                                        }}
                                      />
                                      <span style={{ fontSize: 11, color: COLORS.lightText }}>min</span>
                                      <button
                                        onClick={() => setEditDraft(d => ({ ...d, subtasks: d.subtasks.filter((_, i) => i !== sIdx) }))}
                                        style={{ background: "none", border: "none", cursor: "pointer", fontSize: 14, color: COLORS.red, padding: "2px 4px", lineHeight: 1 }}
                                        title="Remove step"
                                      >✕</button>
                                    </div>
                                  ))}
                                </div>
                                {/* Add step */}
                                <button
                                  onClick={() => setEditDraft(d => ({ ...d, subtasks: [...d.subtasks, { n: "New step", m: 5, d: "solo" }] }))}
                                  style={{
                                    background: "none", border: `1px dashed ${COLORS.border}`, borderRadius: 8,
                                    padding: "6px", width: "100%", color: COLORS.teal, fontSize: 12,
                                    fontWeight: 500, cursor: "pointer", fontFamily: "inherit",
                                  }}
                                >+ Add step</button>
                                {/* Save / Cancel */}
                                <div style={{ display: "flex", gap: 8 }}>
                                  <button
                                    onClick={() => updateTask(blockId, tIdx, editDraft)}
                                    style={{
                                      background: COLORS.teal, color: COLORS.white, border: "none",
                                      borderRadius: 8, padding: "6px 16px", fontSize: 12, fontWeight: 600,
                                      cursor: "pointer", fontFamily: "inherit",
                                    }}
                                  >Save</button>
                                  <button
                                    onClick={() => { setEditingTask(null); setEditDraft(null); }}
                                    style={{
                                      background: COLORS.white, color: COLORS.lightText,
                                      border: `1px solid ${COLORS.border}`, borderRadius: 8,
                                      padding: "6px 16px", fontSize: 12, fontWeight: 600,
                                      cursor: "pointer", fontFamily: "inherit",
                                    }}
                                  >Cancel</button>
                                </div>
                              </div>
                            ) : (
                              /* ── View mode ── */
                              <>
                                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                                  <span style={{ fontSize: 15, fontWeight: 600, color: isComplete ? COLORS.green : COLORS.darkText }}>
                                    {task.name}
                                  </span>
                                  {diffSummary.allTeem ? (
                                    <span style={{ padding: "2px 8px", borderRadius: 10, fontSize: 10, fontWeight: 600, background: COLORS.goldLight, color: "#b8860b", display: "inline-flex", alignItems: "center", gap: 3 }}>
                                      {"\u{1F91D}"} Teem effort (all)
                                    </span>
                                  ) : diffSummary.teem === 0 ? (
                                    <span style={{ padding: "2px 8px", borderRadius: 10, fontSize: 10, fontWeight: 600, background: COLORS.greenPale, color: "#2d7a3a" }}>
                                      Flying solo
                                    </span>
                                  ) : diffSummary.solo === 0 ? (
                                    <span style={{ padding: "2px 8px", borderRadius: 10, fontSize: 10, fontWeight: 600, background: COLORS.goldLight, color: "#b8860b" }}>
                                      Teem effort
                                    </span>
                                  ) : (
                                    <>
                                      <span style={{ padding: "2px 6px", borderRadius: 10, fontSize: 10, fontWeight: 600, background: COLORS.greenPale, color: "#2d7a3a" }}>{diffSummary.solo} solo</span>
                                      <span style={{ padding: "2px 6px", borderRadius: 10, fontSize: 10, fontWeight: 600, background: COLORS.goldLight, color: "#b8860b" }}>{diffSummary.teem} teem</span>
                                    </>
                                  )}
                                </div>
                                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                  <div style={{ flex: 1, height: 6, borderRadius: 3, background: COLORS.border, overflow: "hidden" }}>
                                    <div style={{ height: "100%", borderRadius: 3, width: `${(task.completed / task.total) * 100}%`, background: isComplete ? COLORS.green : COLORS.teal, transition: "width 0.3s" }} />
                                  </div>
                                  <span style={{ fontSize: 12, color: COLORS.lightText, fontWeight: 500, whiteSpace: "nowrap" }}>{task.completed}/{task.total}</span>
                                </div>
                                <div style={{ fontSize: 11, color: COLORS.lightText, marginTop: 4 }}>
                                  {"\u23F1\uFE0F"} {task.subtasks.reduce((sum, s) => sum + s.m, 0)} min total
                                </div>
                                <div style={{ marginTop: 6, display: "flex", flexWrap: "wrap", gap: 4 }}>
                                  {task.subtasks.map((st, sIdx) => {
                                    const effectiveD = getEffectiveDifficulty(task, st);
                                    return (
                                      <span key={sIdx} style={{
                                        fontSize: 11, padding: "2px 8px", borderRadius: 6,
                                        background: sIdx < task.completed ? COLORS.greenPale : "#f5f5f5",
                                        color: sIdx < task.completed ? COLORS.green : COLORS.warmGray,
                                        fontWeight: sIdx < task.completed ? 600 : 400,
                                        display: "inline-flex", alignItems: "center", gap: 4,
                                        borderLeft: `3px solid ${effectiveD === "teem" ? COLORS.gold : COLORS.green}`,
                                      }}>
                                        {sIdx < task.completed ? "\u2713 " : ""}{st.n}
                                        <span style={{ fontSize: 9, padding: "0 4px", borderRadius: 4, fontWeight: 600, background: sIdx < task.completed ? COLORS.green : COLORS.tealPale, color: sIdx < task.completed ? COLORS.white : COLORS.teal }}>{st.m}m</span>
                                      </span>
                                    );
                                  })}
                                </div>
                              </>
                            )}
                          </div>

                          {/* Edit & Delete icons */}
                          <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                            <button
                              onClick={() => {
                                if (isEditing) {
                                  setEditingTask(null);
                                  setEditDraft(null);
                                } else {
                                  setEditingTask(`${blockId}-${tIdx}`);
                                  setEditDraft({ name: task.name, subtasks: task.subtasks.map(s => ({ ...s })) });
                                }
                              }}
                              title="Edit task"
                              style={{
                                background: "none", border: "none", borderRadius: 6,
                                padding: "4px 6px", cursor: "pointer", fontSize: 16, color: COLORS.warmGray,
                                lineHeight: 1
                              }}
                            >{"\u270F\uFE0F"}</button>
                            <button
                              onClick={() => deleteTask(blockId, tIdx)}
                              title="Remove task"
                              style={{
                                background: "none", border: "none", borderRadius: 6,
                                padding: "4px 6px", cursor: "pointer", fontSize: 16, color: COLORS.warmGray,
                                lineHeight: 1
                              }}
                            >{"\u{1F5D1}\uFE0F"}</button>
                          </div>
                        </div>
                      );
                    })}

                    {/* 7-task limit warning */}
                    {taskLimitWarning === blockId && (
                      <div style={{
                        background: COLORS.goldLight, border: `1px solid ${COLORS.gold}`, borderRadius: 10,
                        padding: "14px 16px", marginTop: 8, display: "flex", alignItems: "flex-start", gap: 10
                      }}>
                        <span style={{ fontSize: 20, flexShrink: 0 }}>{"\u26A0\uFE0F"}</span>
                        <div style={{ flex: 1 }}>
                          <p style={{ fontSize: 13, fontWeight: 600, color: COLORS.darkText, margin: "0 0 4px" }}>
                            We recommend limiting this to 7 tasks to ensure {stu.name} stays on task.
                          </p>
                          <p style={{ fontSize: 13, color: COLORS.lightText, margin: "0 0 10px" }}>
                            Do you want to continue adding additional tasks?
                          </p>
                          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                            <button
                              onClick={() => forceAddTask(blockId)}
                              style={{
                                background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 8,
                                padding: "6px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit"
                              }}
                            >
                              Yes, add anyway
                            </button>
                            <button
                              onClick={() => forceAddTaskPermanent(blockId)}
                              style={{
                                background: COLORS.white, color: COLORS.teal, border: `1px solid ${COLORS.teal}`, borderRadius: 8,
                                padding: "6px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit"
                              }}
                            >
                              Got it, don't remind me again
                            </button>
                            <button
                              onClick={() => setTaskLimitWarning(null)}
                              style={{
                                background: COLORS.white, color: COLORS.darkText, border: `1px solid ${COLORS.border}`, borderRadius: 8,
                                padding: "6px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit"
                              }}
                            >
                              No, keep at 7
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Add task button */}
                    <button
                      onClick={() => addTaskToBlock(blockId)}
                      style={{
                        background: "none", border: `1px dashed ${COLORS.border}`, borderRadius: 10,
                        padding: "10px", width: "100%", color: COLORS.teal, fontSize: 13,
                        fontWeight: 500, cursor: "pointer", marginTop: 8, fontFamily: "inherit"
                      }}
                    >
                      + Add a task to {block.label}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Saia tip footer */}
        <div style={{ padding: "0 32px 32px" }}>
          <div style={{ background: COLORS.goldLight, borderRadius: 14, padding: "16px 20px", display: "flex", alignItems: "flex-start", gap: 14, border: `1px solid ${COLORS.gold}` }}>
            <div style={{ width: 36, height: 36, borderRadius: "50%", background: COLORS.gold, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 11, color: COLORS.teal, flexShrink: 0, marginTop: 2 }}>Saia</div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 14, color: COLORS.darkText, margin: "0 0 4px", lineHeight: 1.6 }}>
                {saiaTipLoading && !saiaTip
                  ? <span style={{ color: COLORS.warmGray, fontStyle: "italic" }}>Thinking of a tip for {stu.name}'s routine…</span>
                  : saiaTip || ""}
                {saiaTipLoading && saiaTip && <span style={{ opacity: 0.4 }}>▋</span>}
              </p>
            </div>
            <button
              onClick={() => fetchSaiaTip(new AbortController().signal)}
              disabled={saiaTipLoading}
              style={{ background: COLORS.white, border: `1px solid ${COLORS.gold}`, borderRadius: 8, padding: "6px 14px", fontSize: 12, fontWeight: 600, color: COLORS.teal, cursor: saiaTipLoading ? "default" : "pointer", fontFamily: "inherit", whiteSpace: "nowrap", opacity: saiaTipLoading ? 0.5 : 1 }}
            >
              Refresh
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
