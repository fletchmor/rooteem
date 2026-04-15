export const COLORS = {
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

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const DAYS_FULL = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export const BLOCK_META = {
  morning: { label: "Morning",   icon: "\u2600\uFE0F",       time: "7:00 AM" },
  midday:  { label: "Midday",    icon: "\u{1F324}\uFE0F",    time: "3:30 PM" },
  evening: { label: "Evening",   icon: "\u{1F319}",          time: "6:00 PM" },
  night:   { label: "Nighttime", icon: "\u{1F30C}",          time: "8:00 PM" },
};

// Returns today's index into DAYS (0=Mon … 6=Sun), using the user's local timezone
export const getTodayIndex = () => (new Date().getDay() + 6) % 7;

// Returns the ISO date string (YYYY-MM-DD) of the Monday of the week containing `date`.
// Defaults to the current week.
export const getWeekStart = (date = new Date()) => {
  const d = new Date(date);
  const diff = (d.getDay() + 6) % 7; // days since Monday (Sun=0→6, Mon=1→0, ...)
  d.setDate(d.getDate() - diff);
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// Returns { solo, teem, allTeem } subtask counts for a task
export const getDifficultySummary = (task) => {
  if (task.allTeem) return { solo: 0, teem: task.subtasks.length, allTeem: true };
  const solo = task.subtasks.filter(s => s.d === "solo").length;
  const teem = task.subtasks.filter(s => s.d === "teem").length;
  return { solo, teem, allTeem: false };
};

// Returns the effective difficulty of a subtask, accounting for task-level allTeem override
export const getEffectiveDifficulty = (task, subtask) => task.allTeem ? "teem" : subtask.d;

// Total minutes for a single task
export const getTaskMinutes = (task) => task.subtasks.reduce((sum, s) => sum + s.m, 0);

// Total minutes across an array of tasks
export const getBlockMinutes = (tasks) => tasks.reduce((sum, t) => sum + getTaskMinutes(t), 0);
