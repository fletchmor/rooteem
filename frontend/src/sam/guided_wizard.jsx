import { useState } from "react";
import { useNavigate } from "react-router-dom";

const COLORS = {
  teal: "#468f94",
  tealLight: "#5ba8ad",
  tealPale: "#e8f4f5",
  gold: "#fac36e",
  goldLight: "#fdf3e0",
  green: "#94c08e",
  greenAlt: "#93bf8e",
  greenPale: "#eef6ec",
  white: "#ffffff",
  offWhite: "#f8f6f1",
  darkText: "#2d3436",
  lightText: "#636e72",
  border: "#dfe6e9",
  warmGray: "#b2bec3",
  red: "#e17055",
  redPale: "#ffeaa7",
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const TIME_BLOCKS = [
  { id: "morning", label: "Morning", icon: "\u2600\uFE0F", description: "Rise & Shine — wake up through heading out", defaultTime: "7:00 AM" },
  { id: "midday", label: "Midday", icon: "\u{1F324}\uFE0F", description: "Afternoon tasks — school, work, or activities", defaultTime: "12:00 PM" },
  { id: "evening", label: "Evening", icon: "\u{1F319}", description: "Wind down — dinner, homework, bedtime prep", defaultTime: "5:00 PM" },
  { id: "night", label: "Nighttime", icon: "\u{1F30C}", description: "Bedtime routine — calm, quiet, rest", defaultTime: "8:00 PM" },
];

const SUGGESTED_TASKS = {
  morning: {
    "Wake up": { subtasks: ["Get out of bed", "Stretch or take a deep breath", "Use the bathroom", "Wash face"], difficulty: "independent" },
    "Get ready": { subtasks: ["Brush teeth", "Comb or style hair", "Get dressed", "Put on shoes"], difficulty: "independent" },
    "Breakfast": { subtasks: ["Sit at the table", "Eat breakfast", "Clear your plate", "Wipe the table"], difficulty: "independent" },
    "Head out": { subtasks: ["Check backpack", "Grab lunch / water bottle", "Put on jacket", "Say goodbye"], difficulty: "needs_help" },
  },
  midday: {
    "After school": { subtasks: ["Unpack backpack", "Put away lunch box", "Change clothes", "Have a snack"], difficulty: "independent" },
    "Homework time": { subtasks: ["Gather supplies", "Review assignments", "Work for 20 minutes", "Take a break"], difficulty: "needs_help" },
    "Chores": { subtasks: ["Tidy your room", "Put away laundry", "Help set the table"], difficulty: "independent" },
  },
  evening: {
    "Dinner": { subtasks: ["Wash hands", "Set the table", "Eat together", "Clear your plate"], difficulty: "independent" },
    "Wind down": { subtasks: ["Pick up toys or belongings", "Choose tomorrow's clothes", "Pack backpack"], difficulty: "independent" },
    "Screen-free time": { subtasks: ["Read a book", "Draw or color", "Play a quiet game", "Talk about your day"], difficulty: "independent" },
  },
  night: {
    "Bedtime routine": { subtasks: ["Take a bath or shower", "Brush teeth", "Put on pajamas", "Pick a story"], difficulty: "independent" },
    "Settle in": { subtasks: ["Get into bed", "Lights dimmed", "Deep breaths", "Goodnight!"], difficulty: "independent" },
  },
};

const GuidedWizard = () => {
  const navigate = useNavigate();
  const [wizardStep, setWizardStep] = useState("select_blocks");
  const [selectedDays, setSelectedDays] = useState(["Mon", "Tue", "Wed", "Thu", "Fri"]);
  const [selectedBlocks, setSelectedBlocks] = useState([]);
  const [currentBlockIndex, setCurrentBlockIndex] = useState(0);
  const [blockTimes, setBlockTimes] = useState({});
  const [tasks, setTasks] = useState({});
  const [expandedTask, setExpandedTask] = useState(null);

  const stuName = "Stu"; // Would come from registration

  const toggleDay = (day) => {
    setSelectedDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);
  };

  const toggleBlock = (blockId) => {
    setSelectedBlocks(prev => prev.includes(blockId) ? prev.filter(b => b !== blockId) : [...prev, blockId]);
  };

  const currentBlock = selectedBlocks[currentBlockIndex] ? TIME_BLOCKS.find(b => b.id === selectedBlocks[currentBlockIndex]) : null;

  const toggleTask = (blockId, taskName) => {
    setTasks(prev => {
      const blockTasks = prev[blockId] || {};
      if (blockTasks[taskName]) {
        const copy = { ...blockTasks };
        delete copy[taskName];
        return { ...prev, [blockId]: copy };
      } else {
        const suggested = SUGGESTED_TASKS[blockId][taskName];
        return {
          ...prev,
          [blockId]: {
            ...blockTasks,
            [taskName]: { ...suggested, enabled: true }
          }
        };
      }
    });
  };

  const toggleSubtask = (blockId, taskName, subtaskIndex) => {
    setTasks(prev => {
      const task = prev[blockId]?.[taskName];
      if (!task) return prev;
      const newSubtasks = [...task.subtasks];
      if (typeof newSubtasks[subtaskIndex] === "object") {
        newSubtasks[subtaskIndex] = { ...newSubtasks[subtaskIndex], disabled: !newSubtasks[subtaskIndex].disabled };
      } else {
        newSubtasks[subtaskIndex] = { text: newSubtasks[subtaskIndex], disabled: true };
      }
      return { ...prev, [blockId]: { ...prev[blockId], [taskName]: { ...task, subtasks: newSubtasks } } };
    });
  };

  const toggleDifficulty = (blockId, taskName) => {
    setTasks(prev => {
      const task = prev[blockId]?.[taskName];
      if (!task) return prev;
      return {
        ...prev,
        [blockId]: {
          ...prev[blockId],
          [taskName]: { ...task, difficulty: task.difficulty === "independent" ? "needs_help" : "independent" }
        }
      };
    });
  };

  const inputStyle = {
    padding: "10px 14px", borderRadius: 8, border: `1px solid ${COLORS.border}`,
    fontSize: 14, fontFamily: "inherit", outline: "none", boxSizing: "border-box"
  };

  // ===== STEP: SELECT TIME BLOCKS & DAYS =====
  if (wizardStep === "select_blocks") {
    return (
      <div style={{ minHeight: "100vh", background: COLORS.offWhite, fontFamily: "Figtree, system-ui, sans-serif" }}>
        {/* Header */}
        <div style={{ background: COLORS.teal, padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: COLORS.gold, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 16, color: COLORS.teal }}>R</div>
            <span style={{ color: COLORS.white, fontSize: 18, fontWeight: 600 }}>rooteem</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {[1, 2, 3].map(n => (
              <div key={n} style={{ width: 28, height: 6, borderRadius: 3, background: n <= 2 ? COLORS.gold : "rgba(255,255,255,0.25)" }} />
            ))}
            <span style={{ color: COLORS.gold, fontSize: 12, marginLeft: 6 }}>2 / 3</span>
          </div>
        </div>

        <div style={{ maxWidth: 520, margin: "0 auto", padding: "32px 24px" }}>
          {/* Saia intro */}
          <div style={{ display: "flex", gap: 14, marginBottom: 28, alignItems: "flex-start" }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", background: COLORS.gold, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14, color: COLORS.teal, flexShrink: 0 }}>Saia</div>
            <div style={{ background: COLORS.white, borderRadius: "4px 16px 16px 16px", padding: "16px 20px", border: `1px solid ${COLORS.border}`, flex: 1 }}>
              <p style={{ fontSize: 15, color: COLORS.darkText, margin: "0 0 4px", lineHeight: 1.6 }}>
                Let's build {stuName}'s routine together! First, tell me which parts of the day you'd like to set up, and which days of the week.
              </p>
              <p style={{ fontSize: 13, color: COLORS.warmGray, margin: 0, fontStyle: "italic" }}>
                Start with just one or two blocks — you can always add more later.
              </p>
            </div>
          </div>

          {/* Days of week */}
          <div style={{ marginBottom: 28 }}>
            <label style={{ fontSize: 14, fontWeight: 600, color: COLORS.darkText, marginBottom: 10, display: "block" }}>
              Which days should this routine run?
            </label>
            <div style={{ display: "flex", gap: 8 }}>
              {DAYS.map(day => (
                <button
                  key={day}
                  onClick={() => toggleDay(day)}
                  style={{
                    width: 48, height: 48, borderRadius: 12, border: "none", fontSize: 13, fontWeight: 600,
                    cursor: "pointer", fontFamily: "inherit",
                    background: selectedDays.includes(day) ? COLORS.teal : COLORS.white,
                    color: selectedDays.includes(day) ? COLORS.white : COLORS.lightText,
                    boxShadow: selectedDays.includes(day) ? `0 2px 8px rgba(70,143,148,0.3)` : "0 1px 3px rgba(0,0,0,0.08)",
                  }}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          {/* Time blocks */}
          <div style={{ marginBottom: 28 }}>
            <label style={{ fontSize: 14, fontWeight: 600, color: COLORS.darkText, marginBottom: 10, display: "block" }}>
              Which parts of the day do you want to build?
            </label>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {TIME_BLOCKS.map(block => {
                const selected = selectedBlocks.includes(block.id);
                return (
                  <div
                    key={block.id}
                    onClick={() => toggleBlock(block.id)}
                    style={{
                      display: "flex", alignItems: "center", gap: 14, padding: "16px 18px",
                      borderRadius: 14, cursor: "pointer", transition: "all 0.15s",
                      background: selected ? COLORS.tealPale : COLORS.white,
                      border: `2px solid ${selected ? COLORS.teal : COLORS.border}`,
                    }}
                  >
                    <span style={{ fontSize: 28 }}>{block.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 16, fontWeight: 600, color: selected ? COLORS.teal : COLORS.darkText }}>{block.label}</div>
                      <div style={{ fontSize: 13, color: COLORS.lightText }}>{block.description}</div>
                    </div>
                    <div style={{
                      width: 24, height: 24, borderRadius: 6, border: `2px solid ${selected ? COLORS.teal : COLORS.border}`,
                      background: selected ? COLORS.teal : "transparent",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: COLORS.white, fontSize: 14, fontWeight: 700
                    }}>
                      {selected && "\u2713"}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => {
              if (selectedBlocks.length > 0) {
                setCurrentBlockIndex(0);
                // Auto-select all suggested tasks for the first block
                const firstBlockId = selectedBlocks[0];
                const suggested = SUGGESTED_TASKS[firstBlockId] || {};
                const autoTasks = {};
                Object.entries(suggested).forEach(([name, data]) => {
                  autoTasks[name] = { ...data, enabled: true };
                });
                setTasks(prev => ({ ...prev, [firstBlockId]: autoTasks }));
                setWizardStep("build_block");
              }
            }}
            disabled={selectedBlocks.length === 0}
            style={{
              background: selectedBlocks.length > 0 ? COLORS.teal : COLORS.border,
              color: COLORS.white, border: "none", borderRadius: 12,
              padding: "16px 32px", fontSize: 16, fontWeight: 600, cursor: selectedBlocks.length > 0 ? "pointer" : "default",
              width: "100%", boxShadow: selectedBlocks.length > 0 ? "0 4px 16px rgba(70,143,148,0.25)" : "none"
            }}
          >
            {selectedBlocks.length === 0 ? "Select at least one time block" : `Let's build ${selectedBlocks.length === 1 ? "it" : "them"} \u2192`}
          </button>
        </div>
      </div>
    );
  }

  // ===== STEP: BUILD EACH BLOCK =====
  if (wizardStep === "build_block" && currentBlock) {
    const blockId = currentBlock.id;
    const suggestedForBlock = SUGGESTED_TASKS[blockId] || {};
    const selectedTasks = tasks[blockId] || {};
    const totalSubtasks = Object.values(selectedTasks).reduce((sum, t) => {
      const active = t.subtasks.filter(s => typeof s === "string" || !s.disabled);
      return sum + active.length;
    }, 0);

    return (
      <div style={{ minHeight: "100vh", background: COLORS.offWhite, fontFamily: "Figtree, system-ui, sans-serif" }}>
        {/* Header */}
        <div style={{ background: COLORS.teal, padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: COLORS.gold, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 16, color: COLORS.teal }}>R</div>
            <span style={{ color: COLORS.white, fontSize: 18, fontWeight: 600 }}>rooteem</span>
          </div>
          <span style={{ color: COLORS.gold, fontSize: 13 }}>
            {currentBlock.icon} {currentBlock.label} &middot; Block {currentBlockIndex + 1} of {selectedBlocks.length}
          </span>
        </div>

        <div style={{ maxWidth: 560, margin: "0 auto", padding: "24px 24px" }}>
          {/* Saia suggestion bubble */}
          <div style={{ display: "flex", gap: 12, marginBottom: 24, alignItems: "flex-start" }}>
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: COLORS.gold, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 12, color: COLORS.teal, flexShrink: 0 }}>Saia</div>
            <div style={{ background: COLORS.white, borderRadius: "4px 14px 14px 14px", padding: "14px 18px", border: `1px solid ${COLORS.border}`, flex: 1 }}>
              <p style={{ fontSize: 14, color: COLORS.darkText, margin: 0, lineHeight: 1.6 }}>
                Here are some suggested tasks for <strong>{currentBlock.label}</strong>. I've pre-selected them for you — deselect anything that doesn't fit {stuName}, or click a task to edit the subtasks.
              </p>
            </div>
          </div>

          {/* Block time setting */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <span style={{ fontSize: 32 }}>{currentBlock.icon}</span>
            <div style={{ flex: 1 }}>
              <h2 style={{ fontSize: 22, color: COLORS.teal, fontWeight: 700, margin: 0 }}>{currentBlock.label}</h2>
              <p style={{ fontSize: 13, color: COLORS.lightText, margin: 0 }}>{currentBlock.description}</p>
            </div>
            <div>
              <label style={{ fontSize: 11, color: COLORS.lightText, fontWeight: 600, display: "block", marginBottom: 4 }}>Starts at</label>
              <input
                type="text"
                value={blockTimes[blockId] || currentBlock.defaultTime}
                onChange={e => setBlockTimes(prev => ({ ...prev, [blockId]: e.target.value }))}
                style={{ ...inputStyle, width: 100, textAlign: "center" }}
              />
            </div>
          </div>

          {/* Task cards */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
            {Object.entries(suggestedForBlock).map(([taskName, taskData]) => {
              const isSelected = !!selectedTasks[taskName];
              const isExpanded = expandedTask === `${blockId}-${taskName}`;
              const activeTask = selectedTasks[taskName] || taskData;

              return (
                <div key={taskName} style={{
                  background: COLORS.white, borderRadius: 14,
                  border: `2px solid ${isSelected ? COLORS.teal : COLORS.border}`,
                  overflow: "hidden", transition: "all 0.15s"
                }}>
                  {/* Task header */}
                  <div
                    style={{
                      display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", cursor: "pointer",
                    }}
                  >
                    {/* Checkbox */}
                    <div
                      onClick={(e) => { e.stopPropagation(); toggleTask(blockId, taskName); }}
                      style={{
                        width: 24, height: 24, borderRadius: 6,
                        border: `2px solid ${isSelected ? COLORS.teal : COLORS.border}`,
                        background: isSelected ? COLORS.teal : "transparent",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color: COLORS.white, fontSize: 14, fontWeight: 700, cursor: "pointer", flexShrink: 0
                      }}
                    >
                      {isSelected && "\u2713"}
                    </div>

                    {/* Task name */}
                    <div style={{ flex: 1, cursor: isSelected ? "pointer" : "default" }} onClick={() => isSelected && setExpandedTask(isExpanded ? null : `${blockId}-${taskName}`)}>
                      <div style={{ fontSize: 15, fontWeight: 600, color: isSelected ? COLORS.darkText : COLORS.lightText }}>
                        {taskName}
                      </div>
                      <div style={{ fontSize: 12, color: COLORS.warmGray }}>
                        {activeTask.subtasks.length} subtask{activeTask.subtasks.length !== 1 ? "s" : ""}
                        {isSelected && " \u00B7 tap to edit"}
                      </div>
                    </div>

                    {/* Difficulty tag */}
                    {isSelected && (
                      <div
                        onClick={(e) => { e.stopPropagation(); toggleDifficulty(blockId, taskName); }}
                        style={{
                          padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600, cursor: "pointer",
                          background: activeTask.difficulty === "independent" ? COLORS.greenPale : COLORS.goldLight,
                          color: activeTask.difficulty === "independent" ? "#2d7a3a" : "#b8860b",
                          border: `1px solid ${activeTask.difficulty === "independent" ? COLORS.green : COLORS.gold}`,
                          whiteSpace: "nowrap"
                        }}
                        title="Click to toggle"
                      >
                        {activeTask.difficulty === "independent" ? "\u{1F331} Stu can do this" : "\u{1F91D} Stu needs help"}
                      </div>
                    )}
                  </div>

                  {/* Expanded subtasks */}
                  {isSelected && isExpanded && (
                    <div style={{ padding: "0 16px 16px 52px", borderTop: `1px solid ${COLORS.border}`, paddingTop: 12 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.teal, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.3px" }}>
                        Subtasks (max 7)
                      </div>
                      {activeTask.subtasks.map((subtask, idx) => {
                        const text = typeof subtask === "string" ? subtask : subtask.text;
                        const disabled = typeof subtask === "object" && subtask.disabled;
                        return (
                          <div
                            key={idx}
                            onClick={() => toggleSubtask(blockId, taskName, idx)}
                            style={{
                              display: "flex", alignItems: "center", gap: 10, padding: "8px 0",
                              cursor: "pointer", opacity: disabled ? 0.4 : 1,
                              borderBottom: idx < activeTask.subtasks.length - 1 ? `1px solid ${COLORS.border}` : "none"
                            }}
                          >
                            <div style={{
                              width: 18, height: 18, borderRadius: 4,
                              border: `1.5px solid ${disabled ? COLORS.warmGray : COLORS.green}`,
                              background: disabled ? "transparent" : COLORS.green,
                              display: "flex", alignItems: "center", justifyContent: "center",
                              color: COLORS.white, fontSize: 11, fontWeight: 700
                            }}>
                              {!disabled && "\u2713"}
                            </div>
                            <span style={{
                              fontSize: 14, color: disabled ? COLORS.warmGray : COLORS.darkText,
                              textDecoration: disabled ? "line-through" : "none"
                            }}>
                              {text}
                            </span>
                          </div>
                        );
                      })}
                      <p style={{ fontSize: 11, color: COLORS.warmGray, margin: "10px 0 0", fontStyle: "italic" }}>
                        Click a subtask to remove it. You can add custom subtasks after setup.
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Task count summary */}
          <div style={{ background: COLORS.tealPale, borderRadius: 10, padding: "12px 16px", marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 13, color: COLORS.teal, fontWeight: 500 }}>
              {Object.keys(selectedTasks).length} primary task{Object.keys(selectedTasks).length !== 1 ? "s" : ""} &middot; {totalSubtasks} subtask{totalSubtasks !== 1 ? "s" : ""}
            </span>
            {totalSubtasks > 7 && (
              <span style={{ fontSize: 12, color: COLORS.red, fontWeight: 600 }}>
                Remember: max 7 subtasks per primary task
              </span>
            )}
          </div>

          {/* Navigation */}
          <div style={{ display: "flex", gap: 12 }}>
            <button
              onClick={() => {
                if (currentBlockIndex > 0) {
                  setCurrentBlockIndex(prev => prev - 1);
                  setExpandedTask(null);
                } else {
                  setWizardStep("select_blocks");
                }
              }}
              style={{
                background: COLORS.white, color: COLORS.lightText, border: `1px solid ${COLORS.border}`,
                borderRadius: 12, padding: "14px 20px", fontSize: 14, fontWeight: 600, cursor: "pointer", flex: 1
              }}
            >
              \u2190 Back
            </button>
            <button
              onClick={() => {
                setExpandedTask(null);
                if (currentBlockIndex < selectedBlocks.length - 1) {
                  const nextBlockId = selectedBlocks[currentBlockIndex + 1];
                  if (!tasks[nextBlockId]) {
                    const suggested = SUGGESTED_TASKS[nextBlockId] || {};
                    const autoTasks = {};
                    Object.entries(suggested).forEach(([name, data]) => {
                      autoTasks[name] = { ...data, enabled: true };
                    });
                    setTasks(prev => ({ ...prev, [nextBlockId]: autoTasks }));
                  }
                  setCurrentBlockIndex(prev => prev + 1);
                } else {
                  setWizardStep("review");
                }
              }}
              style={{
                background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 12,
                padding: "14px 20px", fontSize: 16, fontWeight: 600, cursor: "pointer", flex: 2,
                boxShadow: "0 4px 16px rgba(70,143,148,0.25)"
              }}
            >
              {currentBlockIndex < selectedBlocks.length - 1
                ? `Next: ${TIME_BLOCKS.find(b => b.id === selectedBlocks[currentBlockIndex + 1])?.label} \u2192`
                : "Review routine \u2192"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ===== STEP: REVIEW =====
  if (wizardStep === "review") {
    return (
      <div style={{ minHeight: "100vh", background: COLORS.offWhite, fontFamily: "Figtree, system-ui, sans-serif" }}>
        {/* Header */}
        <div style={{ background: COLORS.teal, padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: COLORS.gold, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 16, color: COLORS.teal }}>R</div>
            <span style={{ color: COLORS.white, fontSize: 18, fontWeight: 600 }}>rooteem</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {[1, 2, 3].map(n => (
              <div key={n} style={{ width: 28, height: 6, borderRadius: 3, background: COLORS.gold }} />
            ))}
            <span style={{ color: COLORS.gold, fontSize: 12, marginLeft: 6 }}>3 / 3</span>
          </div>
        </div>

        <div style={{ maxWidth: 560, margin: "0 auto", padding: "32px 24px" }}>
          {/* Saia celebration */}
          <div style={{ display: "flex", gap: 12, marginBottom: 28, alignItems: "flex-start" }}>
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: COLORS.gold, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 12, color: COLORS.teal, flexShrink: 0 }}>Saia</div>
            <div style={{ background: COLORS.white, borderRadius: "4px 14px 14px 14px", padding: "14px 18px", border: `1px solid ${COLORS.border}`, flex: 1 }}>
              <p style={{ fontSize: 15, color: COLORS.darkText, margin: 0, lineHeight: 1.6 }}>
                Here's {stuName}'s routine! Take a look — you can always come back and adjust things. When you're ready, save it and {stuName}'s device will sync.
              </p>
            </div>
          </div>

          <h2 style={{ fontSize: 22, color: COLORS.teal, fontWeight: 700, margin: "0 0 6px" }}>{stuName}'s Routine</h2>
          <p style={{ fontSize: 13, color: COLORS.lightText, margin: "0 0 20px" }}>
            {selectedDays.join(", ")}
          </p>

          {/* Routine summary by block */}
          {selectedBlocks.map(blockId => {
            const block = TIME_BLOCKS.find(b => b.id === blockId);
            const blockTasks = tasks[blockId] || {};
            return (
              <div key={blockId} style={{ marginBottom: 20 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                  <span style={{ fontSize: 22 }}>{block.icon}</span>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: COLORS.darkText, margin: 0 }}>{block.label}</h3>
                  <span style={{ fontSize: 13, color: COLORS.lightText }}>{blockTimes[blockId] || block.defaultTime}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6, paddingLeft: 8 }}>
                  {Object.entries(blockTasks).map(([taskName, taskData]) => (
                    <div key={taskName} style={{
                      background: COLORS.white, borderRadius: 10, padding: "12px 16px",
                      border: `1px solid ${COLORS.border}`, display: "flex", alignItems: "center", gap: 12
                    }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.darkText }}>{taskName}</div>
                        <div style={{ fontSize: 12, color: COLORS.lightText, marginTop: 2 }}>
                          {taskData.subtasks.filter(s => typeof s === "string" || !s.disabled).length} subtask{taskData.subtasks.filter(s => typeof s === "string" || !s.disabled).length !== 1 ? "s" : ""}
                        </div>
                      </div>
                      <div style={{
                        padding: "3px 8px", borderRadius: 12, fontSize: 10, fontWeight: 600,
                        background: taskData.difficulty === "independent" ? COLORS.greenPale : COLORS.goldLight,
                        color: taskData.difficulty === "independent" ? "#2d7a3a" : "#b8860b",
                      }}>
                        {taskData.difficulty === "independent" ? "Independent" : "Needs help"}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Save button */}
          <button
            onClick={() => setWizardStep("done")}
            style={{
              background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 12,
              padding: "18px 32px", fontSize: 17, fontWeight: 700, cursor: "pointer", width: "100%",
              boxShadow: "0 4px 20px rgba(70,143,148,0.3)", marginTop: 12
            }}
          >
            Save Routine \u2713
          </button>
          <button
            onClick={() => { setCurrentBlockIndex(0); setWizardStep("build_block"); }}
            style={{ background: "none", border: "none", color: COLORS.lightText, fontSize: 13, cursor: "pointer", display: "block", margin: "16px auto 0" }}
          >
            \u2190 Go back and edit
          </button>
        </div>
      </div>
    );
  }

  // ===== DONE =====
  if (wizardStep === "done") {
    return (
      <div style={{ minHeight: "100vh", background: `linear-gradient(180deg, ${COLORS.teal} 0%, ${COLORS.tealLight} 50%, ${COLORS.offWhite} 100%)`, fontFamily: "Figtree, system-ui, sans-serif", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center", padding: 40, maxWidth: 420 }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>{"\u{1F389}"}</div>
          <h2 style={{ fontSize: 28, color: COLORS.white, fontWeight: 700, margin: "0 0 12px" }}>
            Root! Root!
          </h2>
          <p style={{ fontSize: 17, color: "rgba(255,255,255,0.9)", lineHeight: 1.6, margin: "0 0 32px" }}>
            {stuName}'s routine is set! You've taken the first step toward building structure that fits — not fixes.
          </p>
          <div style={{ background: "rgba(255,255,255,0.95)", borderRadius: 16, padding: "24px", textAlign: "left", marginBottom: 24 }}>
            <h3 style={{ fontSize: 15, color: COLORS.teal, fontWeight: 700, margin: "0 0 12px" }}>What's next?</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { icon: "\u{1F4F1}", text: "Connect Stu's device to start using the routine" },
                { icon: "\u270F\uFE0F", text: "Fine-tune tasks and subtasks in the editor anytime" },
                { icon: "\u{1F4C5}", text: "Set different routines for different days" },
                { icon: "\u{1F31F}", text: "Set up simplified rewards for completed tasks" },
              ].map((item, i) => (
                <div key={i} style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <span style={{ fontSize: 18 }}>{item.icon}</span>
                  <span style={{ fontSize: 14, color: COLORS.darkText }}>{item.text}</span>
                </div>
              ))}
            </div>
          </div>
          <button
            onClick={() => navigate("/sam/dashboard")}
            style={{
              background: COLORS.gold, color: COLORS.darkText, border: "none", borderRadius: 12,
              padding: "16px 32px", fontSize: 16, fontWeight: 700, cursor: "pointer", width: "100%",
            }}
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return null;
};

export default GuidedWizard;
