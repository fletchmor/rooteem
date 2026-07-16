import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useRoutines, getTodayIndex, getWeekStart } from "./RoutinesContext";
import { useNavigate, useSearchParams } from "react-router-dom";
import { COLORS, DAYS as DAYS_SHORT, DAYS_FULL, BLOCK_META, getDifficultySummary, getEffectiveDifficulty, getTaskMinutes } from "./utils";
import PairDeviceModal from "./PairDeviceModal";


const Dashboard = () => {
  const navigate = useNavigate();
  const [saiaTip, setSaiaTip] = useState("");
  const [saiaTipLoading, setSaiaTipLoading] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const rawDay = parseInt(searchParams.get('day') ?? '', 10);
  const selectedDay = (Number.isFinite(rawDay) && rawDay >= 0 && rawDay <= 6)
    ? rawDay
    : getTodayIndex();
  const rawBlock = searchParams.get('block');
  const expandedBlock = rawBlock === 'none' ? null : ((rawBlock && rawBlock in BLOCK_META) ? rawBlock : 'morning');
  const rawWeek = searchParams.get('week');
  const activeWeekStartParam = (rawWeek && /^\d{4}-\d{2}-\d{2}$/.test(rawWeek))
    ? rawWeek
    : getWeekStart();
  const [editingTask, setEditingTask] = useState(null);
  const [editDraft, setEditDraft] = useState(null);

  const [taskLimitWarning, setTaskLimitWarning] = useState(null);
  const [limitAcknowledged, setLimitAcknowledged] = useState({});
  const [subtaskLimitWarning, setSubtaskLimitWarning] = useState(false);
  const [durationMissingWarning, setDurationMissingWarning] = useState(false);
  const [subtaskTypeMissingWarning, setSubtaskTypeMissingWarning] = useState(false);
  const [subtaskLimitAcknowledged, setSubtaskLimitAcknowledged] = useState(false);
  const [quickEditSubtask, setQuickEditSubtask] = useState(null);
  const [samName, setSamName] = useState("Sam");
  const [editingSamName, setEditingSamName] = useState(false);
  const [samNameInput, setSamNameInput] = useState("Sam");
  const [copyModeBlock, setCopyModeBlock] = useState(null);
  const [selectedForCopy, setSelectedForCopy] = useState(new Set());
  const [copyDestDays, setCopyDestDays] = useState(new Set());
  const [copyDestBlock, setCopyDestBlock] = useState(null);
  const [showPairModal, setShowPairModal] = useState(false);
  const { weekRoutines, setWeekRoutines, activeStu, setActiveStu, stus, createTask, updateTask: apiUpdateTask, deleteTask: apiDeleteTask, loading, activeWeekStart, setActiveWeekStart } = useRoutines();
  const dayKey = DAYS_SHORT[selectedDay];

  const selectedDate = (() => {
    const d = new Date(activeWeekStartParam + 'T00:00:00');
    d.setDate(d.getDate() + selectedDay);
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  })();

  const routines = useMemo(() => {
    const dayData = weekRoutines[dayKey] || {};
    return Object.fromEntries(
      Object.entries(BLOCK_META).map(([blockId, meta]) => [
        blockId,
        {
          ...meta,
          tasks: (dayData[blockId] || [])
            .map(task => ({ ...task, completed: 0, total: task.subtasks.length })),
        },
      ])
    );
  }, [weekRoutines, dayKey]);

  const addNewTask = async (blockId) => {
    const newIdx = (weekRoutines[dayKey]?.[blockId] || []).length;
    const newTask = {
      name: `New task ${newIdx + 1}`,
      allTeem: false,
      subtasks: [],
    };
    const task = await createTask(dayKey, blockId, newTask);
    if (task) {
      setEditingTask(`${blockId}-${task.id}`);
      setEditDraft({ name: task.name, duration: task.duration ?? "", subtasks: task.subtasks.map(s => ({ ...s })) });
      setSubtaskLimitWarning(false);
      setQuickEditSubtask(null);
    }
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

  const updateTask = (blockId, _tIdx, draft, taskId) => {
    if (draft.subtasks.length === 0 && !draft.duration) {
      setDurationMissingWarning(true);
      return;
    }
    setDurationMissingWarning(false);
    if (draft.subtasks.some(s => !s.d)) {
      setSubtaskTypeMissingWarning(true);
      return;
    }
    setSubtaskTypeMissingWarning(false);
    const subtaskSum = draft.subtasks.reduce((sum, s) => sum + (s.m || 0), 0);
    const duration = draft.subtasks.length > 0 ? (subtaskSum || null) : (draft.duration || null);
    setWeekRoutines(prev => {
      const block = (prev[dayKey]?.[blockId] || []).map(t =>
        t.id === taskId ? { ...t, name: draft.name, duration, subtasks: draft.subtasks } : t
      );
      return { ...prev, [dayKey]: { ...prev[dayKey], [blockId]: block } };
    });
    apiUpdateTask(taskId, { name: draft.name, duration, subtasks: draft.subtasks });
    setEditingTask(null);
    setEditDraft(null);
  };

  const deleteTask = (blockId, taskIndex, taskId) => {
    apiDeleteTask(taskId, dayKey, blockId);
  };

  const enterCopyMode = (blockId) => {
    setCopyModeBlock(blockId);
    setSelectedForCopy(new Set());
    setCopyDestDays(new Set());
    setCopyDestBlock(blockId);
    setEditingTask(null);
    setEditDraft(null);
  };

  const exitCopyMode = () => {
    setCopyModeBlock(null);
    setSelectedForCopy(new Set());
    setCopyDestDays(new Set());
    setCopyDestBlock(null);
  };

  const toggleCopySelect = (tIdx) => {
    setSelectedForCopy(prev => {
      const next = new Set(prev);
      if (next.has(tIdx)) next.delete(tIdx);
      else next.add(tIdx);
      return next;
    });
  };

  const executeCopy = async () => {
    if (!copyModeBlock) return;
    const srcBlock = routines[copyModeBlock];
    const tasksToCopy = srcBlock.tasks.filter((_, i) => selectedForCopy.has(i));
    try {
      for (const dayIdx of copyDestDays) {
        const destDayKey = DAYS_SHORT[dayIdx];
        for (const task of tasksToCopy) {
          await createTask(destDayKey, copyDestBlock, {
            name: task.name,
            subtasks: task.subtasks,
            allTeem: task.allTeem ?? false,
          });
        }
      }
    } finally {
      exitCopyMode();
    }
  };

  const stu = stus[activeStu];

  const routinesRef = useRef(routines);
  useEffect(() => { routinesRef.current = routines; }, [routines]);

  const fetchSaiaTip = useCallback((signal) => {
    if (!stu) return;
    setSaiaTipLoading(true);
    setSaiaTip("");
    const blocks = Object.values(routinesRef.current).map(b => ({
      label: b.label, time: b.time,
      tasks: b.tasks.map(t => ({ name: t.name, subtasks: t.subtasks })),
    }));
    const token = localStorage.getItem("rooteem_token");
    fetch("/api/saia/tip", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ stuName: stu.name, blocks }),
      signal,
    }).then(async res => {
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        console.error("Saia tip error:", res.status, body);
        setSaiaTip("Unable to load tip right now.");
        setSaiaTipLoading(false);
        return;
      }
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
          const parsed = JSON.parse(payload);
          if (parsed.error) { setSaiaTip("Unable to load tip right now."); setSaiaTipLoading(false); return; }
          if (parsed.text) setSaiaTip(prev => prev + parsed.text);
        }
        read();
      });
      read();
    }).catch(err => {
      if (err.name !== "AbortError") setSaiaTip("Unable to load tip right now.");
      setSaiaTipLoading(false);
    });
  }, [activeStu, stus]);

  useEffect(() => {
    const controller = new AbortController();
    fetchSaiaTip(controller.signal);
    return () => controller.abort();
  }, [fetchSaiaTip, selectedDay]);

  useEffect(() => {
    setActiveWeekStart(activeWeekStartParam);
  }, [activeWeekStartParam, setActiveWeekStart]);

  const todayBlocks = Object.entries(routines);
  const isWeekEmpty = Object.values(weekRoutines).length === 0 ||
    Object.values(weekRoutines).every(day =>
      Object.values(day).every(tasks => tasks.length === 0)
    );

  const getDayStats = (dk) => {
    const dayData = weekRoutines[dk] || {};
    const tasks = Object.values(dayData).flat();
    return {
      tasks: tasks.length,
      steps: tasks.reduce((s, t) => s + (t.subtasks?.length ?? 0), 0),
    };
  };

  const goToPrevWeek = () => {
    const d = new Date(activeWeekStartParam + 'T00:00:00');
    d.setDate(d.getDate() - 7);
    const newWeek = d.toISOString().slice(0, 10);
    setSearchParams(prev => { const n = new URLSearchParams(prev); n.set('week', newWeek); return n; });
  };

  const goToNextWeek = () => {
    const d = new Date(activeWeekStartParam + 'T00:00:00');
    d.setDate(d.getDate() + 7);
    const newWeek = d.toISOString().slice(0, 10);
    setSearchParams(prev => { const n = new URLSearchParams(prev); n.set('week', newWeek); return n; });
  };

  const isCurrentWeek = activeWeekStartParam === getWeekStart();

  if (loading) return (
    <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Figtree, system-ui, sans-serif", background: COLORS.offWhite }}>
      <span style={{ color: "#9aaba3", fontSize: 15 }}>Loading…</span>
    </div>
  );

  return (
    <div style={{ height: "100vh", overflow: "hidden", background: COLORS.offWhite, fontFamily: "Figtree, system-ui, sans-serif", display: "flex" }}>
      {/* Sidebar */}
      <div style={{ width: 240, background: COLORS.teal, padding: "20px 0", display: "flex", flexDirection: "column", flexShrink: 0, overflowY: "auto" }}>
        {/* Logo */}
        <div
          onClick={() => navigate("/sam")}
          style={{ padding: "0 20px 20px", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid rgba(255,255,255,0.15)", cursor: "pointer" }}
        >
          <img src="/Rooteem.png" alt="Rooteem" style={{ height: 36, width: "auto", mixBlendMode: "multiply" }} />
        </div>


        {/* Stu Switcher */}
        <div style={{ padding: "16px 16px 12px" }}>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8 }}>Your Stus</div>
          {stus.map((s, i) => (
            <div
              key={i}
              onClick={() => setActiveStu(i)}
              onMouseEnter={e => { if (activeStu !== i) e.currentTarget.style.background = "rgba(255,255,255,0.08)"; }}
              onMouseLeave={e => { if (activeStu !== i) e.currentTarget.style.background = "transparent"; }}
              style={{
                display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
                borderRadius: 10, cursor: "pointer", marginBottom: 4,
                background: activeStu === i ? "rgba(255,255,255,0.15)" : "transparent",
                transition: "background 0.15s",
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
            { icon: "\u{1F4CB}", img: "/routines.png", label: "Routines", active: true },
            { icon: "\u{1F4C5}", img: "/weeklyview.png", label: "Weekly View", active: false, onClick: () => navigate("/sam/weekly") },
            { icon: "\u{1F31F}", img: "/rewards.png", label: "Rewards", active: false, onClick: () => navigate("/sam/rewards") },
          ].map((item, i) => (
            <div
              key={i}
              onClick={item.onClick}
              onMouseEnter={e => { if (!item.active) { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; e.currentTarget.style.color = COLORS.white; } }}
              onMouseLeave={e => { if (!item.active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(255,255,255,0.6)"; } }}
              style={{
                display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
                borderRadius: 10, cursor: "pointer", marginBottom: 2,
                background: item.active ? "rgba(255,255,255,0.12)" : "transparent",
                color: item.active ? COLORS.white : "rgba(255,255,255,0.6)",
                fontSize: 14, fontWeight: item.active ? 600 : 400,
                transition: "background 0.15s, color 0.15s",
              }}
            >
              {item.img
                ? <img src={item.img} alt={item.label} style={{ width: 16, height: 16, objectFit: "contain", filter: "invert(1)", mixBlendMode: "screen" }} />
                : <span style={{ fontSize: 16 }}>{item.icon}</span>}
              {item.label}
            </div>
          ))}

          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", marginTop: 20, marginBottom: 8 }}>Coming Soon</div>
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
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, overflow: "auto" }}>
        {/* Top bar */}
        <div style={{ background: COLORS.white, padding: "16px 32px", borderBottom: `1px solid ${COLORS.border}` }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <h1 style={{ fontSize: 22, color: COLORS.darkText, fontWeight: 700, margin: "0 0 2px" }}>
                {stu.name}'s Routine
              </h1>
              <p style={{ fontSize: 13, color: COLORS.lightText, margin: 0 }}>
                {selectedDate}
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button
                onClick={() => setShowPairModal(true)}
                style={{
                  background: "transparent", border: `1px solid ${COLORS.teal}`, color: COLORS.teal,
                  borderRadius: 10, padding: "6px 14px", fontSize: 13, fontWeight: 600,
                  cursor: "pointer", fontFamily: "inherit", marginRight: 4,
                }}
              >
                Pair a device
              </button>
              <button
                onClick={goToPrevWeek}
                style={{
                  background: COLORS.offWhite, border: `1px solid ${COLORS.border}`,
                  borderRadius: 8, width: 32, height: 32, cursor: "pointer",
                  fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center",
                  fontFamily: "inherit",
                }}
              >‹</button>
              <div style={{ textAlign: "center", minWidth: 120 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.darkText }}>
                  Week of {new Date(activeWeekStartParam + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </div>
                {isCurrentWeek && (
                  <div style={{ fontSize: 10, color: COLORS.teal, fontWeight: 600 }}>This week</div>
                )}
              </div>
              <button
                onClick={goToNextWeek}
                style={{
                  background: COLORS.offWhite, border: `1px solid ${COLORS.border}`,
                  borderRadius: 8, width: 32, height: 32, cursor: "pointer",
                  fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center",
                  fontFamily: "inherit",
                }}
              >›</button>
            </div>
          </div>
        </div>

        {/* Week summary day selector */}
        <div style={{ padding: "20px 32px 0" }}>
          <div style={{ background: COLORS.white, borderRadius: 16, padding: "16px 20px", border: `1px solid ${COLORS.border}` }}>
            <div style={{ display: "flex", gap: 6 }}>
              {DAYS_SHORT.map((day, i) => {
                const stats = getDayStats(DAYS_SHORT[i]);
                const dayDate = new Date(activeWeekStartParam + 'T00:00:00');
                dayDate.setDate(dayDate.getDate() + i);
                const dateNum = dayDate.getDate();
                return (
                  <button
                    key={day}
                    onClick={() => {
                      setSearchParams(prev => { const n = new URLSearchParams(prev); n.set('day', String(i)); return n; });
                      setQuickEditSubtask(null);
                    }}
                    onMouseEnter={e => { if (selectedDay !== i) { e.currentTarget.style.background = `${COLORS.teal}22`; e.currentTarget.style.color = COLORS.teal; } }}
                    onMouseLeave={e => { if (selectedDay !== i) { e.currentTarget.style.background = COLORS.offWhite; e.currentTarget.style.color = COLORS.lightText; } }}
                    style={{
                      flex: 1, height: 68, borderRadius: 10, border: "none",
                      fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                      background: selectedDay === i ? COLORS.teal : COLORS.offWhite,
                      color: selectedDay === i ? COLORS.white : COLORS.lightText,
                      transition: "background 0.15s, color 0.15s",
                      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2,
                    }}
                  >
                    <span style={{ fontSize: 11, fontWeight: 600 }}>{day}</span>
                    <span style={{ fontSize: 15, fontWeight: 700 }}>{dateNum}</span>
                    <span style={{ fontSize: 10, opacity: selectedDay === i ? 0.85 : 0.7 }}>
                      {stats.tasks} task{stats.tasks !== 1 ? "s" : ""}
                    </span>
                    <span style={{ fontSize: 10, opacity: selectedDay === i ? 0.75 : 0.6 }}>
                      {stats.steps} step{stats.steps !== 1 ? "s" : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Time blocks */}
        <div style={{ padding: "20px 32px 32px" }}>
          {isWeekEmpty && (
            <div style={{
              background: COLORS.white, borderRadius: 14, border: `1px dashed ${COLORS.border}`,
              padding: "32px 24px", textAlign: "center", marginBottom: 16,
            }}>
              <p style={{ fontSize: 15, fontWeight: 600, color: COLORS.darkText, margin: "0 auto 6px" }}>
                No tasks for this week yet
              </p>
              <p style={{ fontSize: 13, color: COLORS.lightText, margin: "0 auto" }}>
                Expand a time block below and add tasks to set up {stu?.name}'s week.
              </p>
            </div>
          )}
          {todayBlocks.map(([blockId, block]) => {
            const isExpanded = expandedBlock === blockId;
            const blockCompleted = block.tasks.filter(t => t.completed === t.total).length;
            const blockTotal = block.tasks.length;

            return (
              <div key={blockId} style={{ marginBottom: 12 }}>
                {/* Block header */}
                <div
                  onClick={() => setSearchParams(prev => {
                    const n = new URLSearchParams(prev);
                    n.set('block', isExpanded ? 'none' : blockId);
                    return n;
                  })}
                  onMouseEnter={e => { e.currentTarget.style.background = `${COLORS.teal}08`; const img = e.currentTarget.querySelector('.morning-icon'); if (img) img.style.opacity = '0.5'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = COLORS.white; const img = e.currentTarget.querySelector('.morning-icon'); if (img) img.style.opacity = '1'; }}
                  style={{
                    display: "flex", alignItems: "center", gap: 12, padding: "14px 18px",
                    background: COLORS.white, borderRadius: isExpanded ? "14px 14px 0 0" : 14,
                    border: `1px solid ${COLORS.border}`,
                    borderBottom: isExpanded ? `1px solid ${COLORS.border}` : `1px solid ${COLORS.border}`,
                    cursor: "pointer", transition: "background 0.15s",
                  }}
                >
                  {blockId === "morning"
                    ? <img src="/Larger-sun.png" alt="Morning" className="morning-icon" style={{ width: 28, height: 28, objectFit: "contain", transition: "opacity 0.15s", mixBlendMode: "multiply" }} />
                    : blockId === "midday"
                    ? <img src="/midday.png" alt="Midday" style={{ width: 28, height: 28, objectFit: "contain", mixBlendMode: "multiply" }} />
                    : blockId === "evening"
                    ? <img src="/evening.png" alt="Evening" style={{ width: 28, height: 28, objectFit: "contain", mixBlendMode: "multiply" }} />
                    : blockId === "night"
                    ? <img src="/moon.png" alt="Nighttime" style={{ width: 28, height: 28, objectFit: "contain", mixBlendMode: "multiply" }} />
                    : <span style={{ fontSize: 24 }}>{block.icon}</span>
                  }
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
                      const isEditing = editingTask === `${blockId}-${task.id}`;
                      const diffSummary = getDifficultySummary(task);
                      return (
                        <div
                          key={tIdx}
                          style={{
                            display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 8px",
                            borderBottom: tIdx < block.tasks.length - 1 ? `1px solid ${COLORS.border}` : "none",
                          }}
                        >
                          {/* Copy mode checkbox — shown only when this block is in copy mode */}
                          {copyModeBlock === blockId ? (
                            <div
                              onClick={() => toggleCopySelect(tIdx)}
                              style={{
                                width: 24, height: 24, borderRadius: 6, marginTop: 4, flexShrink: 0,
                                border: `2px solid ${selectedForCopy.has(tIdx) ? COLORS.teal : COLORS.border}`,
                                background: selectedForCopy.has(tIdx) ? COLORS.teal : "transparent",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                color: COLORS.white, fontSize: 14, fontWeight: 700, cursor: "pointer",
                              }}
                            >
                              {selectedForCopy.has(tIdx) && "\u2713"}
                            </div>
                          ) : (
                            /* Status indicator (default) */
                            <div style={{
                              width: 28, height: 28, borderRadius: 8, marginTop: 2, flexShrink: 0,
                              background: `${COLORS.teal}15`,
                              border: `2px solid ${COLORS.border}`,
                              display: "flex", alignItems: "center", justifyContent: "center",
                              color: COLORS.white, fontSize: 14, fontWeight: 700,
                            }} />
                          )}

                          {/* Task content */}
                          <div style={{ flex: 1 }}>
                            {isEditing && editDraft ? (
                              /* ── Edit mode ── */
                              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                                {/* Task name + time */}
                                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                                  <input
                                    value={editDraft.name}
                                    onChange={e => setEditDraft(d => ({ ...d, name: e.target.value }))}
                                    style={{
                                      flex: 1, fontSize: 15, fontWeight: 600, fontFamily: "inherit",
                                      border: `1px solid ${COLORS.teal}`, borderRadius: 8,
                                      padding: "6px 10px", outline: "none", color: COLORS.darkText,
                                      boxSizing: "border-box",
                                    }}
                                  />
                                  {editDraft.subtasks.length > 0 ? (
                                    <span style={{
                                      fontSize: 12, fontWeight: 600, color: COLORS.teal,
                                      background: COLORS.tealPale, borderRadius: 6,
                                      padding: "4px 9px", flexShrink: 0,
                                    }}>
                                      {editDraft.subtasks.reduce((sum, s) => sum + (s.m || 0), 0)}m
                                    </span>
                                  ) : (
                                    <>
                                      <input
                                        type="number"
                                        min="1"
                                        placeholder="min"
                                        value={editDraft.duration || ""}
                                        onChange={e => {
                                          setDurationMissingWarning(false);
                                          setEditDraft(d => ({ ...d, duration: e.target.value === "" ? "" : parseInt(e.target.value) }));
                                        }}
                                        onBlur={e => {
                                          const val = parseInt(e.target.value);
                                          if (e.target.value !== "" && (!val || val < 1)) setEditDraft(d => ({ ...d, duration: 1 }));
                                        }}
                                        style={{
                                          width: 64, fontSize: 13, fontFamily: "inherit",
                                          border: `1px solid ${COLORS.border}`, borderRadius: 8,
                                          padding: "6px 8px", outline: "none", color: COLORS.darkText,
                                          textAlign: "center", flexShrink: 0,
                                        }}
                                      />
                                      <span style={{ fontSize: 11, color: COLORS.lightText, flexShrink: 0 }}>min</span>
                                      {durationMissingWarning && (
                                        <span style={{ fontSize: 11, color: "#e07b39", fontWeight: 600, whiteSpace: "nowrap" }}>
                                          Please add a duration
                                        </span>
                                      )}
                                    </>
                                  )}
                                </div>
                                {/* Subtasks */}
                                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                  {editDraft.subtasks.map((st, sIdx) => (
                                    <div key={sIdx} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                                      <div style={{ flex: 1, display: "flex", alignItems: "center", border: `1px solid ${COLORS.border}`, borderRadius: 6, overflow: "hidden" }}>
                                        <button
                                          onClick={() => setEditDraft(d => {
                                            const subs = [...d.subtasks];
                                            [subs[sIdx - 1], subs[sIdx]] = [subs[sIdx], subs[sIdx - 1]];
                                            return { ...d, subtasks: subs };
                                          })}
                                          disabled={sIdx === 0}
                                          style={{ background: "none", border: "none", borderRight: `1px solid ${COLORS.border}`, cursor: sIdx === 0 ? "default" : "pointer", fontSize: 11, color: sIdx === 0 ? COLORS.border : COLORS.warmGray, padding: "4px 5px", lineHeight: 1 }}
                                          title="Move up"
                                        >▲</button>
                                        <button
                                          onClick={() => setEditDraft(d => {
                                            const subs = [...d.subtasks];
                                            [subs[sIdx], subs[sIdx + 1]] = [subs[sIdx + 1], subs[sIdx]];
                                            return { ...d, subtasks: subs };
                                          })}
                                          disabled={sIdx === editDraft.subtasks.length - 1}
                                          style={{ background: "none", border: "none", borderRight: `1px solid ${COLORS.border}`, cursor: sIdx === editDraft.subtasks.length - 1 ? "default" : "pointer", fontSize: 11, color: sIdx === editDraft.subtasks.length - 1 ? COLORS.border : COLORS.warmGray, padding: "4px 5px", lineHeight: 1 }}
                                          title="Move down"
                                        >▼</button>
                                        <input
                                          value={st.n}
                                          onChange={e => setEditDraft(d => ({
                                            ...d,
                                            subtasks: d.subtasks.map((s, i) => i === sIdx ? { ...s, n: e.target.value } : s)
                                          }))}
                                          placeholder="Step name"
                                          style={{
                                            flex: 1, fontSize: 12, fontFamily: "inherit",
                                            border: "none", padding: "4px 8px", outline: "none", color: COLORS.darkText,
                                          }}
                                        />
                                      </div>
                                      <input
                                        type="number"
                                        min="1"
                                        value={st.m}
                                        onChange={e => setEditDraft(d => ({
                                          ...d,
                                          subtasks: d.subtasks.map((s, i) => i === sIdx ? { ...s, m: e.target.value === '' ? '' : parseInt(e.target.value) } : s)
                                        }))}
                                        onBlur={e => {
                                          const val = parseInt(e.target.value);
                                          if (!val || val < 1) setEditDraft(d => ({
                                            ...d,
                                            subtasks: d.subtasks.map((s, i) => i === sIdx ? { ...s, m: 1 } : s)
                                          }));
                                        }}
                                        style={{
                                          width: 52, fontSize: 12, fontFamily: "inherit",
                                          border: `1px solid ${COLORS.border}`, borderRadius: 6,
                                          padding: "4px 6px", outline: "none", color: COLORS.darkText, textAlign: "center",
                                        }}
                                      />
                                      <span style={{ fontSize: 11, color: COLORS.lightText }}>min</span>
                                      <button
                                        onClick={() => setEditDraft(d => ({ ...d, subtasks: d.subtasks.filter((_, i) => i !== sIdx) }))}
                                        onMouseEnter={e => { e.currentTarget.style.color = "#b91c1c"; e.currentTarget.style.background = "#fee2e2"; e.currentTarget.style.borderRadius = "4px"; }}
                                        onMouseLeave={e => { e.currentTarget.style.color = COLORS.red; e.currentTarget.style.background = "none"; }}
                                        style={{ background: "none", border: "none", cursor: "pointer", fontSize: 14, color: COLORS.red, padding: "2px 4px", lineHeight: 1, transition: "color 0.15s, background 0.15s" }}
                                        title="Remove step"
                                      >✕</button>
                                    </div>
                                    {/* Solo / Teem picker */}
                                    <div style={{ display: "flex", gap: 6, paddingLeft: 2 }}>
                                      {[{ val: "solo", label: "Flying Solo", active: COLORS.green, activeBg: COLORS.greenPale, activeText: "#2d7a3a" }, { val: "teem", label: "Teem Effort", active: COLORS.gold, activeBg: COLORS.goldLight, activeText: "#b8860b" }].map(opt => (
                                        <button
                                          key={opt.val}
                                          onClick={() => { setSubtaskTypeMissingWarning(false); setEditDraft(d => ({ ...d, subtasks: d.subtasks.map((s, i) => i === sIdx ? { ...s, d: opt.val } : s) })); }}
                                          style={{
                                            fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 8, cursor: "pointer", fontFamily: "inherit",
                                            border: st.d === opt.val ? "none" : `1px solid ${COLORS.border}`,
                                            background: st.d === opt.val ? opt.activeBg : COLORS.offWhite,
                                            color: st.d === opt.val ? opt.activeText : COLORS.lightText,
                                            transition: "all 0.15s",
                                          }}
                                        >{opt.label}</button>
                                      ))}
                                      {!st.d && subtaskTypeMissingWarning && (
                                        <span style={{ fontSize: 11, color: "#e07b39", fontWeight: 600, alignSelf: "center" }}>Required</span>
                                      )}
                                    </div>
                                    </div>
                                  ))}
                                </div>
                                {/* Subtask limit warning */}
                                {subtaskLimitWarning && (
                                  <div style={{ background: COLORS.goldLight, border: `1px solid ${COLORS.gold}`, borderRadius: 8, padding: "12px 14px", display: "flex", alignItems: "flex-start", gap: 8 }}>
                                    <span style={{ fontSize: 16, flexShrink: 0 }}>⚠️</span>
                                    <div style={{ flex: 1 }}>
                                      <p style={{ fontSize: 12, fontWeight: 600, color: COLORS.darkText, margin: "0 0 3px" }}>We recommend keeping it to 7 steps so {stu.name} doesn't feel overwhelmed.</p>
                                      <p style={{ fontSize: 12, color: COLORS.lightText, margin: "0 0 8px" }}>Want to add more anyway?</p>
                                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                        <button onClick={() => { setEditDraft(d => ({ ...d, subtasks: [...d.subtasks, { n: "New step", m: 5, d: null }] })); setSubtaskLimitWarning(false); }} style={{ background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 6, padding: "5px 12px", fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>Yes, add a step</button>
                                        <button onClick={() => { setEditDraft(d => ({ ...d, subtasks: [...d.subtasks, { n: "New step", m: 5, d: null }] })); setSubtaskLimitAcknowledged(true); setSubtaskLimitWarning(false); }} style={{ background: COLORS.white, color: COLORS.teal, border: `1px solid ${COLORS.teal}`, borderRadius: 6, padding: "5px 12px", fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>Got it, don't remind me</button>
                                        <button onClick={() => setSubtaskLimitWarning(false)} style={{ background: COLORS.white, color: COLORS.darkText, border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: "5px 12px", fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>No, keep at 7</button>
                                      </div>
                                    </div>
                                  </div>
                                )}
                                {/* Add step */}
                                <button
                                  onClick={() => {
                                    if (editDraft.subtasks.length >= 6 && !subtaskLimitAcknowledged) {
                                      setSubtaskLimitWarning(true);
                                      return;
                                    }
                                    setEditDraft(d => ({ ...d, subtasks: [...d.subtasks, { n: "New step", m: 5, d: null }] }));
                                  }}
                                  onMouseEnter={e => { e.currentTarget.style.background = `${COLORS.teal}10`; e.currentTarget.style.borderColor = COLORS.teal; }}
                                  onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.borderColor = COLORS.border; }}
                                  style={{
                                    background: "none", border: `1px dashed ${COLORS.border}`, borderRadius: 8,
                                    padding: "6px", width: "100%", color: COLORS.teal, fontSize: 12,
                                    fontWeight: 500, cursor: "pointer", fontFamily: "inherit", transition: "background 0.15s, border-color 0.15s",
                                  }}
                                >+ Add step</button>
                              </div>
                            ) : (
                              /* ── View mode ── */
                              <>
                                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                                  {(() => {
                                    const mins = task.subtasks.length > 0
                                      ? task.subtasks.reduce((sum, s) => sum + (s.m || 0), 0)
                                      : task.duration;
                                    return mins ? (
                                      <span style={{
                                        fontSize: 11, fontWeight: 600, color: COLORS.teal,
                                        background: COLORS.tealPale, borderRadius: 6,
                                        padding: "2px 7px", flexShrink: 0,
                                      }}>
                                        {mins}m
                                      </span>
                                    ) : null;
                                  })()}
                                  <span style={{ fontSize: 15, fontWeight: 600, color: COLORS.darkText }}>
                                    {task.name}
                                  </span>
                                  {task.subtasks.length > 0 && (
                                    diffSummary.allTeem ? (
                                      <span style={{ padding: "2px 8px", borderRadius: 10, fontSize: 10, fontWeight: 600, background: COLORS.goldLight, color: "#b8860b", display: "inline-flex", alignItems: "center", gap: 3 }}>
                                        {"\u{1F91D}"} Teem Effort (all)
                                      </span>
                                    ) : diffSummary.teem === 0 ? (
                                      <span style={{ padding: "2px 8px", borderRadius: 10, fontSize: 10, fontWeight: 600, background: COLORS.greenPale, color: "#2d7a3a" }}>
                                        Flying Solo
                                      </span>
                                    ) : diffSummary.solo === 0 ? (
                                      <span style={{ padding: "2px 8px", borderRadius: 10, fontSize: 10, fontWeight: 600, background: COLORS.goldLight, color: "#b8860b" }}>
                                        Teem Effort
                                      </span>
                                    ) : (
                                      <>
                                        <span style={{ padding: "2px 6px", borderRadius: 10, fontSize: 10, fontWeight: 600, background: COLORS.greenPale, color: "#2d7a3a" }}>{diffSummary.solo} Solo</span>
                                        <span style={{ padding: "2px 6px", borderRadius: 10, fontSize: 10, fontWeight: 600, background: COLORS.goldLight, color: "#b8860b" }}>{diffSummary.teem} Teem</span>
                                      </>
                                    )
                                  )}
                                </div>
                                {task.subtasks.length > 0 ? (
                                  <>
                                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                      <div style={{ flex: 1, height: 6, borderRadius: 3, background: COLORS.border, overflow: "hidden" }}>
                                        <div style={{ height: "100%", borderRadius: 3, width: `${(task.completed / task.total) * 100}%`, background: COLORS.teal, transition: "width 0.3s" }} />
                                      </div>
                                      <span style={{ fontSize: 12, color: COLORS.lightText, fontWeight: 500, whiteSpace: "nowrap" }}>{task.completed}/{task.total}</span>
                                    </div>
                                    <div style={{ fontSize: 11, color: COLORS.lightText, marginTop: 4 }}>
                                      {"\u23F1\uFE0F"} {getTaskMinutes(task)} min total
                                    </div>
                                  </>
                                ) : (
                                  <div style={{ fontSize: 11, color: COLORS.warmGray, marginTop: 2, fontStyle: "italic" }}>
                                    No steps — click edit to add some
                                  </div>
                                )}
                                {task.subtasks.length > 0 && <div style={{ marginTop: 6 }}>
                                  <div style={{ fontSize: 10, color: COLORS.teal, textTransform: "uppercase", fontWeight: 700, letterSpacing: "0.5px", marginBottom: 4 }}>Steps:</div>
                                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                                    {task.subtasks.map((st, sIdx) => {
                                      const isQuickEditing = quickEditSubtask && quickEditSubtask.blockId === blockId && quickEditSubtask.taskId === task.id && quickEditSubtask.sIdx === sIdx;
                                      if (isQuickEditing) {
                                        return (
                                          <div key={sIdx} style={{ background: COLORS.white, border: `1.5px solid ${COLORS.teal}`, borderRadius: 7, padding: "6px 8px" }}>
                                            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                                              <input
                                                value={quickEditSubtask.name}
                                                onChange={e => setQuickEditSubtask(q => ({ ...q, name: e.target.value }))}
                                                style={{ flex: 1, border: `1px solid ${COLORS.border}`, borderRadius: 5, padding: "3px 7px", fontSize: 11, fontFamily: "inherit", outline: "none", color: COLORS.darkText }}
                                                autoFocus
                                              />
                                              <input
                                                type="number"
                                                min="1"
                                                max="99"
                                                value={quickEditSubtask.minutes}
                                                onChange={e => setQuickEditSubtask(q => ({ ...q, minutes: e.target.value === '' ? '' : parseInt(e.target.value) }))}
                                                onBlur={e => {
                                                  const v = Math.min(99, Math.max(1, parseInt(e.target.value) || 1));
                                                  setQuickEditSubtask(q => ({ ...q, minutes: v }));
                                                }}
                                                style={{ width: 38, border: `1px solid ${COLORS.border}`, borderRadius: 5, padding: "3px 5px", fontSize: 11, textAlign: "center", fontFamily: "inherit", outline: "none" }}
                                              />
                                              <span style={{ fontSize: 10, color: COLORS.lightText }}>min</span>
                                              <button
                                                onClick={() => {
                                                  if (!quickEditSubtask.name.trim()) return;
                                                  const minutes = typeof quickEditSubtask.minutes === "number" ? quickEditSubtask.minutes : 1;
                                                  const qTask = weekRoutines[dayKey]?.[quickEditSubtask.blockId]?.find(t => t.id === quickEditSubtask.taskId);
                                                  if (!qTask) { setQuickEditSubtask(null); return; }
                                                  const newSubtasks = qTask.subtasks.map((s, si) =>
                                                    si !== quickEditSubtask.sIdx ? s : { ...s, n: quickEditSubtask.name.trim(), m: minutes }
                                                  );
                                                  setWeekRoutines(prev => ({
                                                    ...prev,
                                                    [dayKey]: {
                                                      ...prev[dayKey],
                                                      [quickEditSubtask.blockId]: prev[dayKey][quickEditSubtask.blockId].map(t =>
                                                        t.id !== quickEditSubtask.taskId ? t : { ...t, subtasks: newSubtasks }
                                                      ),
                                                    },
                                                  }));
                                                  apiUpdateTask(quickEditSubtask.taskId, { subtasks: newSubtasks });
                                                  setQuickEditSubtask(null);
                                                }}
                                                style={{ background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 5, padding: "3px 8px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}
                                              >✓</button>
                                              <button
                                                onClick={() => setQuickEditSubtask(null)}
                                                style={{ background: COLORS.offWhite, color: COLORS.warmGray, border: `1px solid ${COLORS.border}`, borderRadius: 5, padding: "3px 8px", fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}
                                              >✕</button>
                                            </div>
                                          </div>
                                        );
                                      }
                                      return (
                                        <div
                                          key={sIdx}
                                          onClick={() => {
                                            if (quickEditSubtask && quickEditSubtask.name.trim()) {
                                              const minutes = typeof quickEditSubtask.minutes === "number" ? quickEditSubtask.minutes : 1;
                                              const prevTask = weekRoutines[dayKey]?.[quickEditSubtask.blockId]?.find(t => t.id === quickEditSubtask.taskId);
                                              if (prevTask) {
                                                const newSubtasks = prevTask.subtasks.map((s, si) =>
                                                  si !== quickEditSubtask.sIdx ? s : { ...s, n: quickEditSubtask.name.trim(), m: minutes }
                                                );
                                                setWeekRoutines(prev => ({
                                                  ...prev,
                                                  [dayKey]: {
                                                    ...prev[dayKey],
                                                    [quickEditSubtask.blockId]: prev[dayKey][quickEditSubtask.blockId].map(t =>
                                                      t.id !== quickEditSubtask.taskId ? t : { ...t, subtasks: newSubtasks }
                                                    ),
                                                  },
                                                }));
                                                apiUpdateTask(quickEditSubtask.taskId, { subtasks: newSubtasks });
                                              }
                                            }
                                            setQuickEditSubtask({ blockId, taskId: task.id, sIdx, name: st.n, minutes: st.m });
                                          }}
                                          onMouseEnter={e => {
                                            e.currentTarget.style.borderColor = COLORS.teal;
                                            e.currentTarget.querySelector('.subtask-pencil-hint').style.opacity = '1';
                                          }}
                                          onMouseLeave={e => {
                                            e.currentTarget.style.borderColor = '#c8ddd6';
                                            e.currentTarget.querySelector('.subtask-pencil-hint').style.opacity = '0';
                                          }}
                                          style={{ display: "flex", alignItems: "center", gap: 6, background: "#f0f7f4", border: "1px solid #c8ddd6", borderRadius: 7, padding: "5px 8px", cursor: "pointer", transition: "border-color 0.15s" }}
                                        >
                                          <div style={{ width: 14, height: 14, border: `1.5px solid ${COLORS.teal}`, borderRadius: 3, flexShrink: 0 }} />
                                          <span style={{ flex: 1, fontSize: 11, fontWeight: 500, color: COLORS.darkText }}>{st.n}</span>
                                          <span style={{ background: COLORS.teal, color: "#fff", borderRadius: 4, padding: "1px 6px", fontSize: 10, fontWeight: 600 }}>{st.m}m</span>
                                          <span className="subtask-pencil-hint" style={{ fontSize: 10, color: COLORS.warmGray, opacity: 0 }}>✎</span>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>}
                              </>
                            )}
                          </div>

                          {/* Edit icons — pencil in view mode, ✓/✕ in edit mode */}
                          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 4 }}>
                            {isEditing ? (
                              <>
                                <div style={{ display: "flex", gap: 6, width: "100%" }}>
                                  <button
                                    onClick={() => updateTask(blockId, tIdx, editDraft, task.id)}
                                    title="Save"
                                    onMouseEnter={e => { e.currentTarget.style.opacity = "0.85"; }}
                                    onMouseLeave={e => { e.currentTarget.style.opacity = "1"; }}
                                    style={{ flex: 1, background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 6, padding: "4px 10px", cursor: "pointer", fontSize: 16, fontWeight: 700, lineHeight: 1, transition: "opacity 0.15s" }}
                                  >✓</button>
                                  <button
                                    onClick={() => { setEditingTask(null); setEditDraft(null); setDurationMissingWarning(false); setSubtaskTypeMissingWarning(false); }}
                                    title="Cancel"
                                    onMouseEnter={e => { e.currentTarget.style.background = COLORS.offWhite; }}
                                    onMouseLeave={e => { e.currentTarget.style.background = "none"; }}
                                    style={{ flex: 1, background: "none", color: COLORS.warmGray, border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: "4px 10px", cursor: "pointer", fontSize: 16, lineHeight: 1, transition: "background 0.15s" }}
                                  >✕</button>
                                </div>
                                <button
                                  onClick={() => { deleteTask(blockId, tIdx, task.id); setEditingTask(null); setEditDraft(null); setDurationMissingWarning(false); setSubtaskTypeMissingWarning(false); }}
                                  onMouseEnter={e => { e.currentTarget.style.background = "#fee2e2"; e.currentTarget.style.borderColor = COLORS.red; e.currentTarget.style.color = "#b91c1c"; }}
                                  onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.borderColor = COLORS.red; e.currentTarget.style.color = COLORS.red; }}
                                  style={{ width: "100%", background: "none", border: `1px solid ${COLORS.red}`, borderRadius: 20, padding: "4px 12px", fontSize: 11, fontWeight: 600, color: COLORS.red, cursor: "pointer", fontFamily: "inherit", transition: "background 0.15s, color 0.15s, border-color 0.15s" }}
                                >Remove Task</button>
                              </>
                            ) : copyModeBlock !== blockId ? (
                              <button
                                onClick={() => {
                                  setEditingTask(`${blockId}-${task.id}`);
                                  setEditDraft({ name: task.name, duration: task.duration ?? "", subtasks: task.subtasks.map(s => ({ ...s })) });
                                  setSubtaskLimitWarning(false);
                                  setQuickEditSubtask(null);
                                }}
                                title="Edit task"
                                onMouseEnter={e => { e.currentTarget.style.background = `${COLORS.teal}18`; e.currentTarget.style.color = COLORS.teal; }}
                                onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = COLORS.warmGray; }}
                                style={{ background: "none", border: "none", borderRadius: 6, padding: "4px 6px", cursor: "pointer", fontSize: 16, color: COLORS.warmGray, lineHeight: 1, transition: "background 0.15s, color 0.15s" }}
                              >{"\u270F\uFE0F"}</button>
                            ) : null}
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
                    {copyModeBlock !== blockId && (
                      <button
                        onClick={() => addTaskToBlock(blockId)}
                        onMouseEnter={e => { e.currentTarget.style.background = `${COLORS.teal}10`; e.currentTarget.style.borderColor = COLORS.teal; }}
                        onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.borderColor = COLORS.border; }}
                        style={{
                          background: "none", border: `1px dashed ${COLORS.border}`, borderRadius: 10,
                          padding: "10px", width: "100%", color: COLORS.teal, fontSize: 13,
                          fontWeight: 500, cursor: "pointer", marginTop: 8, fontFamily: "inherit",
                          transition: "background 0.15s, border-color 0.15s",
                        }}
                      >
                        + Add a task to {block.label}
                      </button>
                    )}

                    {/* Copy tasks button — hidden while in copy mode for this block */}
                    {copyModeBlock !== blockId && (
                      <button
                        onClick={() => enterCopyMode(blockId)}
                        onMouseEnter={e => { e.currentTarget.style.background = `${COLORS.teal}10`; e.currentTarget.style.borderColor = COLORS.teal; e.currentTarget.style.color = COLORS.teal; }}
                        onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.color = COLORS.lightText; }}
                        style={{
                          background: "none", border: `1px dashed ${COLORS.border}`, borderRadius: 10,
                          padding: "10px", width: "100%", color: COLORS.lightText, fontSize: 13,
                          fontWeight: 500, cursor: "pointer", marginTop: 8, fontFamily: "inherit",
                          transition: "background 0.15s, border-color 0.15s, color 0.15s",
                        }}
                      >
                        Copy tasks to another day
                      </button>
                    )}

                    {/* Copy mode destination picker */}
                    {copyModeBlock === blockId && (
                      <div style={{ marginTop: 16, padding: "16px", background: `${COLORS.teal}08`, borderRadius: 10, border: `1px solid ${COLORS.teal}30` }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.teal, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 10 }}>
                          Copy to…
                        </div>

                        {/* Day selector — multi-select */}
                        <div style={{ fontSize: 11, color: COLORS.lightText, fontWeight: 600, marginBottom: 6 }}>Days</div>
                        <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 12 }}>
                          {DAYS_SHORT.map((day, i) => {
                            const isSelected = copyDestDays.has(i);
                            return (
                              <button
                                key={day}
                                onClick={() => setCopyDestDays(prev => {
                                  const wasSelected = prev.has(i);
                                  if (wasSelected && prev.size === 1) return prev; // keep at least one
                                  const next = new Set(prev);
                                  if (wasSelected) next.delete(i);
                                  else next.add(i);
                                  return next;
                                })}
                                style={{
                                  padding: "5px 10px", borderRadius: 8, border: "none",
                                  fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                                  background: isSelected ? COLORS.teal : COLORS.offWhite,
                                  color: isSelected ? COLORS.white : COLORS.lightText,
                                  transition: "background 0.15s, color 0.15s",
                                }}
                              >
                                {day}
                              </button>
                            );
                          })}
                        </div>

                        {/* Block selector */}
                        <div style={{ fontSize: 11, color: COLORS.lightText, fontWeight: 600, marginBottom: 6 }}>Block</div>
                        <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 14 }}>
                          {Object.entries(BLOCK_META).map(([bId, bMeta]) => (
                            <button
                              key={bId}
                              onClick={() => setCopyDestBlock(bId)}
                              style={{
                                padding: "5px 10px", borderRadius: 8, border: "none",
                                fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                                background: copyDestBlock === bId ? COLORS.teal : COLORS.offWhite,
                                color: copyDestBlock === bId ? COLORS.white : COLORS.lightText,
                                transition: "background 0.15s, color 0.15s",
                              }}
                            >
                              {bId === "morning" ? <img src="/Larger-sun.png" alt="" style={{ width: 14, height: 14, objectFit: "contain", verticalAlign: "middle", mixBlendMode: "multiply" }} /> : bId === "midday" ? <img src="/midday.png" alt="" style={{ width: 14, height: 14, objectFit: "contain", verticalAlign: "middle", mixBlendMode: "multiply" }} /> : bId === "evening" ? <img src="/evening.png" alt="" style={{ width: 14, height: 14, objectFit: "contain", verticalAlign: "middle", mixBlendMode: "multiply" }} /> : bId === "night" ? <img src="/moon.png" alt="" style={{ width: 14, height: 14, objectFit: "contain", verticalAlign: "middle", mixBlendMode: "multiply" }} /> : bMeta.icon} {bMeta.label}
                            </button>
                          ))}
                        </div>

                        {/* Action buttons */}
                        <div style={{ display: "flex", gap: 8 }}>
                          <button
                            onClick={executeCopy}
                            disabled={selectedForCopy.size === 0}
                            style={{
                              background: selectedForCopy.size === 0 ? COLORS.border : COLORS.teal,
                              color: COLORS.white, border: "none", borderRadius: 8,
                              padding: "8px 16px", fontSize: 13, fontWeight: 600,
                              cursor: selectedForCopy.size === 0 ? "default" : "pointer",
                              fontFamily: "inherit", transition: "background 0.15s",
                            }}
                          >
                            Copy {selectedForCopy.size > 0 ? `${selectedForCopy.size} task${selectedForCopy.size > 1 ? "s" : ""}` : "tasks"}
                          </button>
                          <button
                            onClick={exitCopyMode}
                            style={{
                              background: "none", color: COLORS.lightText,
                              border: `1px solid ${COLORS.border}`, borderRadius: 8,
                              padding: "8px 16px", fontSize: 13, fontWeight: 600,
                              cursor: "pointer", fontFamily: "inherit",
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Confirm Week */}
        <div style={{ padding: "0 32px 16px", display: "flex", justifyContent: "center" }}>
          <button
            onClick={() => navigate('/sam/preview')}
            style={{
              background: COLORS.teal,
              color: COLORS.white,
              border: "none",
              borderRadius: 12,
              padding: "14px 48px",
              fontSize: 15,
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: "inherit",
              letterSpacing: "0.3px",
            }}
          >
            Preview Stu's View →
          </button>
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

      {showPairModal && stu && (
        <PairDeviceModal
          stuId={stu.id}
          stuName={stu.name}
          onClose={() => setShowPairModal(false)}
        />
      )}
    </div>
  );
};

export default Dashboard;
