import { useNavigate } from "react-router-dom";
import { useRoutines, getTodayIndex } from "./RoutinesContext";
import { DAYS, COLORS } from "./utils";

const StuSelector = () => {
  const navigate = useNavigate();
  const { stus, setActiveStu, allRoutines } = useRoutines();
  const todayKey = DAYS[getTodayIndex()];

  const handleSelect = (i) => {
    setActiveStu(i);
    navigate("/sam/dashboard");
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f5f7f5", fontFamily: "Figtree, system-ui, sans-serif" }}>
      {/* Top bar */}
      <div style={{ background: COLORS.white, borderBottom: `1px solid ${COLORS.border}`, padding: "14px 32px", display: "flex", alignItems: "center", gap: 10 }}>
        <img src="/logo.png" alt="Rooteem" style={{ width: 32, height: 32, objectFit: "contain" }} />
        <span style={{ fontSize: 18, fontWeight: 700, color: COLORS.darkText }}>Rooteem</span>
        <span style={{ marginLeft: "auto", fontSize: 13, color: COLORS.lightText }}>Sam (You)</span>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 600, margin: "60px auto", padding: "0 24px" }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: COLORS.darkText, margin: "0 0 6px" }}>
          Who are you setting up today?
        </h1>
        <p style={{ fontSize: 14, color: COLORS.lightText, margin: "0 0 32px" }}>
          Select a Stu to view and edit their routine.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {stus.map((stu, i) => {
            const taskCount = Object.values(allRoutines[stu.name]?.[todayKey] ?? {}).flat().length;
            return (
              <div
                key={i}
                onClick={() => handleSelect(i)}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 6px 24px rgba(58,138,112,0.18)"; e.currentTarget.style.borderColor = COLORS.teal; }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.06)"; e.currentTarget.style.borderColor = COLORS.border; }}
                style={{
                  background: COLORS.white, borderRadius: 16, padding: 24,
                  border: `2px solid ${COLORS.border}`,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.06)", cursor: "pointer",
                  transition: "box-shadow 0.15s, border-color 0.15s",
                }}
              >
                <div style={{
                  width: 52, height: 52, borderRadius: "50%", background: COLORS.teal,
                  color: COLORS.white, display: "flex", alignItems: "center", justifyContent: "center",
                  fontWeight: 700, fontSize: 20, marginBottom: 12,
                }}>
                  {stu.name[0]}
                </div>
                <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.darkText, marginBottom: 2 }}>{stu.name}</div>
                <div style={{ fontSize: 13, color: COLORS.lightText, marginBottom: 16 }}>Age {stu.age} · {taskCount} tasks today</div>
                <div style={{
                  background: COLORS.teal, color: COLORS.white, borderRadius: 8,
                  padding: "8px 16px", fontSize: 13, fontWeight: 600, textAlign: "center",
                }}>
                  Open Routine →
                </div>
              </div>
            );
          })}
        </div>

        <p style={{ textAlign: "center", marginTop: 28, fontSize: 12, color: COLORS.warmGray }}>
          You can switch between Stus at any time from the sidebar.
        </p>
      </div>
    </div>
  );
};

export default StuSelector;
