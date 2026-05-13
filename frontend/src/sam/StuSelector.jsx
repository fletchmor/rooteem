import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRoutines, getTodayIndex, getWeekStart } from "./RoutinesContext";
import { DAYS, COLORS } from "./utils";
import { api } from "./api";

const StuSelector = () => {
  const navigate = useNavigate();
  const { stus, setStus, setActiveStu, allRoutines, loading } = useRoutines();
  const todayKey = DAYS[getTodayIndex()];
  const weekStart = getWeekStart();
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newAge, setNewAge] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSelect = (i) => {
    setActiveStu(i);
    navigate("/sam/dashboard");
  };

  const handleAddStu = async () => {
    if (!newName.trim() || !newAge) return;
    setSaving(true);
    try {
      const { stu } = await api.createStu(newName.trim(), Number(newAge));
      setStus(prev => [...prev, stu]);
      setAdding(false);
      setNewName("");
      setNewAge("");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Figtree, system-ui, sans-serif" }}>
        <span style={{ color: COLORS.lightText }}>Loading...</span>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f5f7f5", fontFamily: "Figtree, system-ui, sans-serif" }}>
      {/* Top bar */}
      <div style={{ background: COLORS.white, borderBottom: `1px solid ${COLORS.border}`, padding: "14px 32px", display: "flex", alignItems: "center", gap: 10 }}>
        <button
          onClick={() => { localStorage.removeItem("rooteem_token"); navigate("/login"); }}
          style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, color: COLORS.lightText, padding: 0, fontFamily: "inherit" }}
        >
          ← Back
        </button>
        <div onClick={() => navigate("/")} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", marginLeft: 16 }}>
          <img src="/Rooteem.png" alt="Rooteem" style={{ height: 32, width: "auto", mixBlendMode: "multiply" }} />
        </div>
        <span style={{ marginLeft: "auto", fontSize: 13, color: COLORS.lightText }}>Sam (You)</span>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 600, margin: "60px auto", padding: "0 24px" }}>

        {/* Welcome message */}
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: COLORS.darkText, margin: "0 0 16px" }}>
            Welcome Sam!
          </h2>
          <p style={{ fontSize: 14, color: COLORS.lightText, lineHeight: 1.75, margin: "0 0 12px" }}>
            At Rooteem, our philosophy is that life has a lot of moving parts. We want to help you create gentle,
            structured routines that make daily tasks feel manageable — for yourself and Stu.
          </p>
          <p style={{ fontSize: 14, color: COLORS.lightText, lineHeight: 1.75, margin: 0 }}>
            Through this set up we want to help you create tasks that focus on the small steps, celebrating
            momentum multiple times a day. The big wins will come and we will celebrate those too!
          </p>
        </div>

        <h1 style={{ fontSize: 24, fontWeight: 700, color: COLORS.darkText, margin: "0 0 6px" }}>
          Who are you setting up today?
        </h1>
        <p style={{ fontSize: 14, color: COLORS.lightText, margin: "0 0 32px" }}>
          Select a Stu to view and edit their routine.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {stus.map((stu, i) => {
            const taskCount = Object.values(allRoutines[stu.id]?.[weekStart]?.[todayKey] ?? {}).flat().length;
            return (
              <div
                key={stu.id}
                onClick={() => handleSelect(i)}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 6px 24px rgba(58,138,112,0.18)"; e.currentTarget.style.borderColor = COLORS.teal; }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.06)"; e.currentTarget.style.borderColor = COLORS.border; }}
                style={{
                  background: COLORS.white, borderRadius: 14, padding: "24px 20px",
                  border: `1.5px solid ${COLORS.border}`, cursor: "pointer",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.06)", transition: "all 0.15s",
                }}
              >
                <div style={{ fontSize: 28, marginBottom: 10 }}>🧒</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.darkText, marginBottom: 2 }}>{stu.name}</div>
                <div style={{ fontSize: 13, color: COLORS.lightText, marginBottom: 12 }}>Age {stu.age}</div>
                <div style={{ fontSize: 12, color: COLORS.teal, fontWeight: 600 }}>
                  {taskCount} task{taskCount !== 1 ? "s" : ""} today
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Stu */}
        {adding ? (
          <div style={{ marginTop: 16, display: "flex", gap: 8, alignItems: "center" }}>
            <input
              autoFocus
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") handleAddStu(); if (e.key === "Escape") setAdding(false); }}
              placeholder="Name"
              style={{ flex: 1, padding: "10px 12px", borderRadius: 8, border: `1px solid ${COLORS.border}`, fontFamily: "inherit", fontSize: 14, outline: "none" }}
            />
            <input
              value={newAge}
              onChange={e => setNewAge(e.target.value)}
              placeholder="Age"
              type="number"
              style={{ width: 70, padding: "10px 12px", borderRadius: 8, border: `1px solid ${COLORS.border}`, fontFamily: "inherit", fontSize: 14, outline: "none" }}
            />
            <button onClick={handleAddStu} disabled={saving}
              style={{ background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 8, padding: "10px 16px", fontFamily: "inherit", fontWeight: 600, cursor: saving ? "not-allowed" : "pointer", opacity: saving ? 0.7 : 1 }}>
              {saving ? "..." : "Add"}
            </button>
            <button onClick={() => { setAdding(false); setNewName(""); setNewAge(""); }}
              style={{ background: "none", border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "10px 16px", fontFamily: "inherit", cursor: "pointer" }}>
              Cancel
            </button>
          </div>
        ) : (
          <button onClick={() => setAdding(true)}
            style={{ marginTop: 16, background: "none", border: `1px dashed ${COLORS.border}`, borderRadius: 10, padding: "12px", width: "100%", color: COLORS.teal, fontFamily: "inherit", fontWeight: 500, cursor: "pointer", fontSize: 14 }}>
            + Add Stu
          </button>
        )}
      </div>
    </div>
  );
};

export default StuSelector;
