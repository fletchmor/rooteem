import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useRoutines, getTodayIndex } from "./RoutinesContext";
import { DAYS, DAYS_FULL } from "./utils";

const BLOCK_ORDER = ["morning", "midday", "evening", "night"];

const BLOCK_LABELS = {
  morning: "Morning",
  midday: "Midday",
  evening: "Evening",
  night: "Night",
};

const ICONS = {
  morning: "/Larger-sun.png",
  midday: "/midday.png",
  evening: "/evening.png",
  night: "/moon.png",
};

const GREETINGS = {
  morning: "Good Morning",
  midday: "Good Afternoon",
  evening: "Good Evening",
  night: "Good Night",
};

const formatStartTime = (t) => {
  if (!t) return null;
  const [h, m] = t.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${String(hour).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`;
};

const getTimeOfDay = (hours) => {
  if (hours >= 5 && hours < 12) return "morning";
  if (hours >= 12 && hours < 17) return "midday";
  if (hours >= 17 && hours < 21) return "evening";
  return "night";
};

const CONFETTI_COLORS = ["#6E8E7F", "#fac36e", "#94c08e", "#e17055", "#74b9ff", "#fd79a8", "#a29bfe", "#00cec9"];

const PreviewPage = () => {
  const navigate = useNavigate();
  const { weekRoutines } = useRoutines();
  const [now, setNow] = useState(new Date());
  const [screen, setScreen] = useState("clock");
  const [activeBlock, setActiveBlock] = useState(() => getTimeOfDay(new Date().getHours()));
  const [confirmed, setConfirmed] = useState(false);
  const [completedTasks, setCompletedTasks] = useState(new Set());
  const [particles, setParticles] = useState([]);
  const screenRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleCheck = (taskId, e) => {
    e.stopPropagation();
    const isCompleting = !completedTasks.has(taskId);
    setCompletedTasks(prev => {
      const next = new Set(prev);
      isCompleting ? next.add(taskId) : next.delete(taskId);
      return next;
    });

    if (isCompleting) {
      const sRect = screenRef.current?.getBoundingClientRect();
      const cx = sRect ? sRect.left + sRect.width / 2 : window.innerWidth / 2;
      const cy = sRect ? sRect.top + sRect.height / 2 : window.innerHeight / 2;

      const newParticles = Array.from({ length: 40 }, (_, i) => {
        const angle = (i / 40) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
        const dist = 150 + Math.random() * 260;
        return {
          key: `${Date.now()}-${i}`,
          cx, cy,
          tx: Math.cos(angle) * dist,
          ty: Math.sin(angle) * dist,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          size: 5 + Math.random() * 3,
          round: Math.random() > 0.5,
        };
      });

      setParticles(prev => [...prev, ...newParticles]);
      setTimeout(() => {
        setParticles(prev => prev.filter(p => !newParticles.some(np => np.key === p.key)));
      }, 2300);
    }
  };

  const todayIdx = getTodayIndex();
  const todayKey = DAYS[todayIdx];
  const todayFull = DAYS_FULL[todayIdx].toUpperCase();

  const timeOfDay = getTimeOfDay(now.getHours());
  const greeting = GREETINGS[timeOfDay];
  const icon = ICONS[timeOfDay];

  const rawHours = now.getHours();
  const displayHour = rawHours % 12 || 12;
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const ampm = rawHours >= 12 ? "PM" : "AM";
  const timeStr = `${displayHour}:${minutes}`;

  const monthDay = now.toLocaleDateString("en-US", { month: "long", day: "numeric" });
  const year = now.getFullYear();

  const todayRoutine = weekRoutines[todayKey] ?? {};
  const blockTasks = todayRoutine[activeBlock] ?? [];

  return (
    <div style={{
      minHeight: "100vh",
      background: "var(--cream-light, #fdf6ef)",
      fontFamily: "Figtree, system-ui, sans-serif",
      padding: "32px 24px",
    }}>
      <style>{`
        @keyframes confetti-pop {
          0%   { transform: translate(-50%, -50%) scale(1.2); opacity: 1; }
          100% { transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(0); opacity: 0; }
        }
      `}</style>

      {/* Full-screen confetti particles */}
      {particles.map(p => (
        <div
          key={p.key}
          style={{
            position: "fixed",
            left: p.cx,
            top: p.cy,
            width: p.size,
            height: p.size,
            borderRadius: p.round ? "50%" : "2px",
            background: p.color,
            "--tx": `${p.tx}px`,
            "--ty": `${p.ty}px`,
            animationName: "confetti-pop",
            animationDuration: "2.2s",
            animationTimingFunction: "cubic-bezier(0.05, 0.85, 0.2, 1)",
            animationFillMode: "forwards",
            pointerEvents: "none",
            zIndex: 9999,
          }}
        />
      ))}
      {/* Back link */}
      <a
        href="/sam/dashboard"
        onClick={(e) => { e.preventDefault(); navigate("/sam/dashboard"); }}
        style={{
          fontSize: 14, color: "#636e72", textDecoration: "none",
          cursor: "pointer", display: "inline-block", marginBottom: 24,
        }}
      >
        ← Back
      </a>

      {/* Page heading */}
      <h1 style={{
        fontSize: 22, fontWeight: 700, color: "#2d3436",
        marginBottom: 32, textAlign: "center",
      }}>
        Preview: What Stu Sees This Week
      </h1>

      {/* Device frame */}
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <div style={{
          background: "#1a1a1a",
          borderRadius: 16,
          padding: 14,
          boxShadow: "0 8px 40px rgba(0,0,0,0.4)",
        }}>
          {/* Screen area */}
          <div
            ref={screenRef}
            style={{
              background: "#f0f0f0",
              borderRadius: 6,
              height: 420,
              overflow: "hidden",
              position: "relative",
              cursor: screen === "clock" ? "pointer" : "default",
            }}
            onClick={screen === "clock" ? () => setScreen("tasks") : undefined}
          >
            {screen === "clock" ? (
              /* ── SCREEN 1: LIVE CLOCK ── */
              <div style={{
                height: "100%",
                padding: "20px 28px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                boxSizing: "border-box",
              }}>
                {/* Hint text */}
                <div style={{ textAlign: "center" }}>
                  <span style={{ fontSize: 12, color: "#aaa" }}>
                    tap anywhere on the screen to see your tasks
                  </span>
                </div>

                {/* Top row: greeting left, icon right */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontSize: 28, fontWeight: 600, color: "#1a1a1a", lineHeight: 1.2 }}>
                      {greeting}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#555", letterSpacing: "0.8px", marginTop: 6 }}>
                      {todayFull}
                    </div>
                  </div>
                  <img
                    src={icon}
                    alt={timeOfDay}
                    style={{ width: 80, height: 80, objectFit: "contain", mixBlendMode: "multiply" }}
                  />
                </div>

                {/* Center: huge time */}
                <div style={{
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "center",
                  gap: 8,
                }}>
                  <span style={{
                    fontSize: 110,
                    fontWeight: 700,
                    color: "#1a1a1a",
                    lineHeight: 1,
                    letterSpacing: "-3px",
                  }}>
                    {timeStr}
                  </span>
                  <span style={{ fontSize: 32, fontWeight: 400, color: "#888", marginBottom: 12 }}>
                    {ampm}
                  </span>
                </div>

                {/* Bottom row: date left, year right */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                  <span style={{ fontSize: 22, fontWeight: 500, color: "#1a1a1a" }}>{monthDay}</span>
                  <span style={{ fontSize: 22, fontWeight: 700, color: "#1a1a1a" }}>{year}</span>
                </div>
              </div>
            ) : (
              /* ── SCREEN 2: SPLIT PANEL TASK LIST ── */
              <div style={{ height: "100%", display: "flex" }}>
                {/* Left panel: persistent clock summary */}
                <div
                  onClick={() => setScreen("clock")}
                  style={{
                    width: "38%",
                    background: "#e8e8e8",
                    padding: "20px 18px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    cursor: "pointer",
                    boxSizing: "border-box",
                    flexShrink: 0,
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
                    <img
                      src={icon}
                      alt={timeOfDay}
                      style={{ width: 68, height: 68, objectFit: "contain", mixBlendMode: "multiply" }}
                    />
                    <div style={{ fontSize: 20, fontWeight: 600, color: "#1a1a1a" }}>{greeting}</div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "#555", letterSpacing: "0.8px" }}>
                      {todayFull}
                    </div>
                  </div>
                  <div>
                    <div style={{ display: "flex", alignItems: "flex-end", gap: 6 }}>
                      <span style={{ fontSize: 40, fontWeight: 700, color: "#1a1a1a", lineHeight: 1 }}>
                        {timeStr}
                      </span>
                      <span style={{ fontSize: 16, fontWeight: 400, color: "#888", marginBottom: 4 }}>
                        {ampm}
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}>
                      <span style={{ fontSize: 13, color: "#1a1a1a" }}>{monthDay}</span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: "#1a1a1a" }}>{year}</span>
                    </div>
                  </div>
                </div>

                {/* Right panel: task list */}
                <div style={{
                  flex: 1,
                  background: "#f0f0f0",
                  padding: "16px 18px",
                  overflow: "auto",
                  boxSizing: "border-box",
                }}>
                  <div style={{ fontSize: 17, fontWeight: 700, color: "#1a1a1a", marginBottom: 14, textAlign: "center" }}>
                    Today's Tasks
                  </div>

                  {/* Block tabs */}
                  <div style={{
                    display: "flex",
                    gap: 0,
                    marginBottom: 16,
                    background: "white",
                    borderRadius: 24,
                    border: "1px solid #e0e0e0",
                    padding: "4px",
                  }}>
                    {BLOCK_ORDER.map(block => (
                      <button
                        key={block}
                        onClick={(e) => { e.stopPropagation(); setActiveBlock(block); }}
                        style={{
                          flex: 1,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 5,
                          padding: "6px 10px",
                          borderRadius: 20,
                          border: "none",
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer",
                          fontFamily: "inherit",
                          background: activeBlock === block ? "#6E8E7F" : "transparent",
                          color: activeBlock === block ? "#fff" : "#888",
                          transition: "background 0.15s, color 0.15s",
                        }}
                      >
                        <img
                          src={ICONS[block]}
                          alt={block}
                          style={{
                            width: 14, height: 14, objectFit: "contain",
                            mixBlendMode: "multiply",
                            opacity: activeBlock === block ? 1 : 0.6,
                          }}
                        />
                        {BLOCK_LABELS[block]}
                      </button>
                    ))}
                  </div>

                  {/* Task rows */}
                  {blockTasks.length === 0 ? (
                    <div style={{ fontSize: 14, color: "#aaa", padding: "16px 0" }}>
                      No tasks for this block
                    </div>
                  ) : (
                    blockTasks.map((task, idx) => (
                      <div
                        key={task.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          borderBottom: "1px solid #d0d0d0",
                          padding: "10px 0",
                        }}
                      >
                        {task.startTime && (
                          <span style={{
                            fontSize: 12, color: "#888", fontWeight: 500,
                            minWidth: 62, flexShrink: 0, marginRight: 10,
                          }}>
                            {formatStartTime(task.startTime)}
                          </span>
                        )}
                        <span style={{ flex: 1, fontSize: 14, color: "#1a1a1a" }}>{task.name}</span>
                        <div
                          onClick={(e) => handleCheck(task.id, e)}
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: 6,
                            flexShrink: 0,
                            background: completedTasks.has(task.id) ? "#4A6B5A" : "#2d3a4a",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                            transition: "background 0.2s",
                          }}
                        >
                          <span style={{
                            color: completedTasks.has(task.id) ? "#fff" : "#7a8fa0",
                            fontSize: 16,
                            transition: "color 0.2s",
                          }}>✓</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Confirm Week button / coming soon */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 32 }}>
          {confirmed ? (
            <p style={{ fontSize: 15, color: "#2d3436", fontWeight: 500, margin: 0 }}>
              Coming soon — confirming weeks is on the way! 🚀
            </p>
          ) : (
            <button
              onClick={() => setConfirmed(true)}
              style={{
                background: "#6E8E7F",
                color: "#fff",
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
              Confirm Week
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PreviewPage;
