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
  purple: "#a29bfe",
  purplePale: "#f0eeff",
};

// ─── Point Rule Presets ───
// "showup" and "start" rules inspired by focus group: "reward before you finish the task — for opening the app, for going to it"
const POINT_RULE_TYPES = [
  { id: "showup", label: "Showed up today", icon: "👋", description: "Points just for opening the app and checking in — because showing up matters", defaultPoints: 5, tier: "free" },
  { id: "start", label: "Started a task", icon: "🚀", description: "Points for beginning a task, even if it's not finished yet — getting past inertia is huge", defaultPoints: 3, tier: "free" },
  { id: "task", label: "Per task completed", icon: "✅", description: "Points each time all steps of a task are done", defaultPoints: 10, tier: "free" },
  { id: "day", label: "Per day completed", icon: "📅", description: "Bonus points when all tasks for a day are done", defaultPoints: 50, tier: "free" },
  { id: "week", label: "Full week completed", icon: "🏆", description: "Big bonus for finishing the entire week's routine", defaultPoints: 200, tier: "free" },
  { id: "teem", label: "Teem effort completed", icon: "🤝", description: "Extra points when a collaborative task is done together — teamwork deserves recognition", defaultPoints: 5, tier: "pro" },
  { id: "kindwords", label: "Sam sent encouragement", icon: "💬", description: "Points when Sam sends a kind word or acknowledgment through the app", defaultPoints: 10, tier: "pro" },
];

// ─── Streak Milestone Presets ───
const STREAK_PRESETS = [
  { id: "streak3", days: 3, label: "3-day streak", icon: "🔥", defaultBonus: 25, description: "Complete 3 days in a row" },
  { id: "streak5", days: 5, label: "5-day streak", icon: "🔥🔥", defaultBonus: 75, description: "Complete 5 days in a row" },
  { id: "streak7", days: 7, label: "Full week streak", icon: "⭐", defaultBonus: 150, description: "Complete all 7 days — incredible!" },
  { id: "streak14", days: 14, label: "2-week streak", icon: "🌟", defaultBonus: 300, description: "Two full weeks of consistency" },
  { id: "streak30", days: 30, label: "Monthly champion", icon: "👑", defaultBonus: 500, description: "A whole month — legendary!" },
];

// ─── Suggested Reward Presets ───
// Categories: "quick" (daily earnable), "activity" (experiences), "item" (tangible), "money" (financial), "pro" (Pro tier curated)
const REWARD_CATEGORIES = [
  { id: "quick", label: "Quick wins", description: "Earnable daily or every few days" },
  { id: "activity", label: "Experiences", description: "Fun activities and special privileges" },
  { id: "item", label: "Items & treats", description: "Tangible rewards and goodies" },
  { id: "money", label: "Allowance", description: "Financial rewards" },
  { id: "pro", label: "Pro curated", description: "Age-appropriate rewards selected by Saia" },
];

const REWARD_PRESETS = [
  // Quick wins
  { name: "Extra screen time (30 min)", icon: "📱", suggestedCost: 50, category: "quick", tier: "free" },
  { name: "Stay up 15 min late", icon: "🌙", suggestedCost: 40, category: "quick", tier: "free" },
  { name: "Special treat or snack", icon: "🍦", suggestedCost: 35, category: "quick", tier: "free" },
  { name: "Pick today's music", icon: "🎵", suggestedCost: 25, category: "quick", tier: "free" },
  // Experiences — from focus group: "instant gratification" + flexible per-child rewards
  { name: "Movie night", icon: "🎬", suggestedCost: 100, category: "activity", tier: "free" },
  { name: "Pick dinner", icon: "🍕", suggestedCost: 75, category: "activity", tier: "free" },
  { name: "Game night (family or friends)", icon: "🎮", suggestedCost: 100, category: "activity", tier: "free" },
  { name: "Friend sleepover", icon: "🏠", suggestedCost: 300, category: "activity", tier: "free" },
  { name: "Day trip choice", icon: "🚗", suggestedCost: 500, category: "activity", tier: "free" },
  { name: "Stay up 30 min late", icon: "🌙", suggestedCost: 80, category: "activity", tier: "free" },
  // Items & treats
  { name: "New book or comic", icon: "📚", suggestedCost: 150, category: "item", tier: "free" },
  { name: "Small toy or gift", icon: "🎁", suggestedCost: 200, category: "item", tier: "free" },
  { name: "Collectible card pack", icon: "🃏", suggestedCost: 120, category: "item", tier: "free" },
  { name: "Art supplies", icon: "🎨", suggestedCost: 175, category: "item", tier: "free" },
  // Money — from focus group: Pam wanted "instant gratification, like here's money for my older kids"
  { name: "$5 allowance", icon: "💵", suggestedCost: 250, category: "money", tier: "free" },
  { name: "$10 gift card", icon: "💳", suggestedCost: 500, category: "money", tier: "free" },
  // Pro curated — Saia-recommended, age-appropriate, research-backed
  { name: "Cook a meal together", icon: "👩‍🍳", suggestedCost: 80, category: "pro", tier: "pro", saiNote: "Collaborative rewards strengthen the Sam-Stu bond" },
  { name: "Teach Sam something new", icon: "🧑‍🏫", suggestedCost: 60, category: "pro", tier: "pro", saiNote: "Role reversal builds confidence and autonomy" },
  { name: "Redecorate their space", icon: "🪴", suggestedCost: 150, category: "pro", tier: "pro", saiNote: "Ownership of personal space supports independence" },
  { name: "Choose a family adventure", icon: "🗺️", suggestedCost: 400, category: "pro", tier: "pro", saiNote: "Planning an outing exercises executive function skills" },
  { name: "Earn a new responsibility", icon: "🔑", suggestedCost: 200, category: "pro", tier: "pro", saiNote: "Research shows earned autonomy is deeply motivating for ADHD" },
  { name: "Custom playlist or audiobook", icon: "🎧", suggestedCost: 100, category: "pro", tier: "pro", saiNote: "Sensory rewards are underused but highly effective" },
];

const REWARD_ICONS = ["🎮","📱","🎬","🍕","🌙","🍦","📚","🎁","💵","🏠","🚗","⚽","🎨","🎵","🧩","🎯","🏆","🌈","🎂","🐶"];

const RewardsConfig = () => {
  const navigate = useNavigate();
  // ─── Point Rules State ───
  const [pointRules, setPointRules] = useState(
    POINT_RULE_TYPES.map(r => ({ ...r, enabled: true, points: r.defaultPoints }))
  );

  // ─── Streak Milestones State ───
  const [streaks, setStreaks] = useState(
    STREAK_PRESETS.map(s => ({ ...s, enabled: true, bonus: s.defaultBonus }))
  );

  // ─── Reward Shop State ───
  const [rewards, setRewards] = useState([
    { name: "Extra screen time", icon: "📱", cost: 50 },
    { name: "Movie night", icon: "🎬", cost: 100 },
    { name: "Pick dinner", icon: "🍕", cost: 75 },
    { name: "Special treat", icon: "🍦", cost: 40 },
  ]);
  const [showPresetPicker, setShowPresetPicker] = useState(false);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customCost, setCustomCost] = useState("");
  const [customIcon, setCustomIcon] = useState("🎯");
  const [showIconPicker, setShowIconPicker] = useState(false);

  // ─── Active Section ───
  const [activeSection, setActiveSection] = useState("points"); // "points" | "streaks" | "rewards"
  const [rewardFilter, setRewardFilter] = useState("all"); // category filter for preset picker

  // ─── Notification ───
  const [notification, setNotification] = useState(null);
  const showNotif = (msg) => { setNotification(msg); setTimeout(() => setNotification(null), 2500); };

  // ─── Point Rule Handlers ───
  const toggleRule = (id) => {
    setPointRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
  };
  const updateRulePoints = (id, pts) => {
    setPointRules(prev => prev.map(r => r.id === id ? { ...r, points: Math.max(1, parseInt(pts) || 0) } : r));
  };

  // ─── Streak Handlers ───
  const toggleStreak = (id) => {
    setStreaks(prev => prev.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s));
  };
  const updateStreakBonus = (id, bonus) => {
    setStreaks(prev => prev.map(s => s.id === id ? { ...s, bonus: Math.max(1, parseInt(bonus) || 0) } : s));
  };

  // ─── Reward Handlers ───
  const addPreset = (preset) => {
    if (rewards.find(r => r.name === preset.name)) {
      showNotif("Already added!");
      return;
    }
    setRewards(prev => [...prev, { name: preset.name, icon: preset.icon, cost: preset.suggestedCost }]);
    showNotif(`Added "${preset.name}"!`);
  };
  const removeReward = (idx) => {
    const name = rewards[idx].name;
    setRewards(prev => prev.filter((_, i) => i !== idx));
    showNotif(`Removed "${name}"`);
  };
  const updateRewardCost = (idx, cost) => {
    setRewards(prev => prev.map((r, i) => i === idx ? { ...r, cost: Math.max(1, parseInt(cost) || 0) } : r));
  };
  const addCustomReward = () => {
    if (!customName.trim()) return;
    setRewards(prev => [...prev, { name: customName.trim(), icon: customIcon, cost: parseInt(customCost) || 50 }]);
    showNotif(`Created "${customName.trim()}"!`);
    setCustomName("");
    setCustomCost("");
    setCustomIcon("🎯");
    setShowCustomForm(false);
  };

  // ─── Computed: Points Estimate ───
  const getRule = (id) => pointRules.find(r => r.id === id);
  const showupRule = getRule("showup");
  const startRule = getRule("start");
  const taskRule = getRule("task");
  const dayRule = getRule("day");
  const weekRule = getRule("week");
  const teemRule = getRule("teem");
  const estimateDailyPoints =
    (showupRule?.enabled ? showupRule.points : 0)
    + (startRule?.enabled ? startRule.points * 10 : 0) // ~10 tasks started
    + (taskRule?.enabled ? taskRule.points * 10 : 0) // ~10 tasks completed
    + (teemRule?.enabled ? teemRule.points * 3 : 0) // ~3 teem tasks
    + (dayRule?.enabled ? dayRule.points : 0);
  const estimateWeeklyPoints = estimateDailyPoints * 7 + (weekRule?.enabled ? weekRule.points : 0)
    + streaks.filter(s => s.enabled && s.days <= 7).reduce((sum, s) => sum + s.bonus, 0);

  // ─── Section navigation labels ───
  const sections = [
    { id: "points", label: "Point Rules", icon: "⭐" },
    { id: "streaks", label: "Streak Milestones", icon: "🔥" },
    { id: "rewards", label: "Reward Shop", icon: "🎁" },
  ];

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
            }}>← Back to Dashboard</button>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: COLORS.darkText, margin: 0 }}>
                🎉 Rewards Setup
              </h1>
              <p style={{ fontSize: 13, color: COLORS.lightText, margin: "2px 0 0" }}>
                Set up how Maya earns and spends points
              </p>
            </div>
          </div>

          <button style={{
            background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 10,
            padding: "10px 24px", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit"
          }}>
            Save & Preview
          </button>
        </div>

        {/* Estimated points banner */}
        <div style={{
          display: "flex", gap: 24, marginTop: 16, padding: "14px 18px",
          background: COLORS.purplePale, borderRadius: 12, border: `1px solid ${COLORS.purple}30`,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 20 }}>💰</span>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.lightText }}>Est. daily earnings</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.purple }}>{estimateDailyPoints} pts</div>
            </div>
          </div>
          <div style={{ width: 1, background: COLORS.purple + "30" }} />
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 20 }}>📊</span>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.lightText }}>Est. weekly earnings</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.purple }}>{estimateWeeklyPoints} pts</div>
            </div>
          </div>
          <div style={{ flex: 1 }} />
          <div style={{ display: "flex", alignItems: "center" }}>
            <span style={{ fontSize: 12, color: COLORS.lightText, fontStyle: "italic" }}>
              Based on ~10 tasks/day with current rules
            </span>
          </div>
        </div>

        {/* Section tabs */}
        <div style={{ display: "flex", gap: 6, marginTop: 14 }}>
          {sections.map(sec => (
            <button
              key={sec.id}
              onClick={() => setActiveSection(sec.id)}
              style={{
                flex: 1, padding: "10px 0", borderRadius: 10, border: "none",
                fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                background: activeSection === sec.id ? COLORS.teal : COLORS.offWhite,
                color: activeSection === sec.id ? COLORS.white : COLORS.lightText,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              }}
            >
              <span style={{ fontSize: 16 }}>{sec.icon}</span> {sec.label}
            </button>
          ))}
        </div>
      </div>

      {/* ═══════════════ POINT RULES SECTION ═══════════════ */}
      {activeSection === "points" && (
        <div style={{ padding: "24px 32px", maxWidth: 720 }}>
          <div style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: COLORS.darkText, margin: "0 0 4px" }}>
              How does Maya earn points?
            </h2>
            <p style={{ fontSize: 13, color: COLORS.lightText, margin: 0 }}>
              Choose which actions earn points and set the values. You can enable as many as you like.
            </p>
          </div>

          {pointRules.map(rule => (
            <div key={rule.id} style={{
              background: COLORS.white, borderRadius: 14, padding: "18px 20px", marginBottom: 10,
              border: `1px solid ${rule.enabled ? COLORS.teal + "40" : COLORS.border}`,
              opacity: rule.enabled ? 1 : 0.6, transition: "all 0.2s",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <span style={{ fontSize: 28 }}>{rule.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 15, fontWeight: 600, color: COLORS.darkText }}>{rule.label}</span>
                    {rule.tier === "pro" && (
                      <span style={{
                        fontSize: 9, fontWeight: 700, padding: "2px 8px", borderRadius: 6,
                        background: "linear-gradient(135deg, #a29bfe, #6c5ce7)", color: COLORS.white,
                        letterSpacing: "0.5px", textTransform: "uppercase",
                      }}>PRO</span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: COLORS.lightText, marginTop: 2 }}>{rule.description}</div>
                </div>

                {/* Points input */}
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{
                    display: "flex", alignItems: "center", background: rule.enabled ? COLORS.purplePale : "#f0f0f0",
                    borderRadius: 10, padding: "6px 4px 6px 12px", border: `1px solid ${rule.enabled ? COLORS.purple + "40" : COLORS.border}`,
                  }}>
                    <input
                      type="number"
                      value={rule.points}
                      onChange={(e) => updateRulePoints(rule.id, e.target.value)}
                      disabled={!rule.enabled}
                      style={{
                        width: 50, border: "none", background: "transparent", fontSize: 16,
                        fontWeight: 700, color: COLORS.purple, textAlign: "center", fontFamily: "inherit",
                        outline: "none",
                      }}
                    />
                    <span style={{ fontSize: 12, fontWeight: 600, color: COLORS.lightText, marginRight: 8 }}>pts</span>
                  </div>

                  {/* Toggle */}
                  <button
                    onClick={() => toggleRule(rule.id)}
                    style={{
                      width: 48, height: 26, borderRadius: 13, border: "none", cursor: "pointer",
                      background: rule.enabled ? COLORS.teal : COLORS.warmGray,
                      position: "relative", transition: "background 0.2s",
                    }}
                  >
                    <div style={{
                      width: 20, height: 20, borderRadius: "50%", background: COLORS.white,
                      position: "absolute", top: 3,
                      left: rule.enabled ? 25 : 3, transition: "left 0.2s",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                    }} />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Saia tip */}
          <div style={{
            background: COLORS.goldLight, borderRadius: 14, padding: "14px 18px", marginTop: 16,
            display: "flex", alignItems: "center", gap: 12, border: `1px solid ${COLORS.gold}`
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%", background: COLORS.gold,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 700, fontSize: 10, color: COLORS.teal, flexShrink: 0
            }}>Saia</div>
            <p style={{ fontSize: 13, color: COLORS.darkText, margin: 0, lineHeight: 1.5 }}>
              <strong>Why "Showed up" and "Started"?</strong> Our research found that rewarding the <em>attempt</em> — not just the finish — helps overcome inertia. One parent told us: "Reward before you finish the task — for opening the app, for going to it." These small points make starting feel less daunting and build momentum naturally.
            </p>
          </div>
        </div>
      )}

      {/* ═══════════════ STREAK MILESTONES SECTION ═══════════════ */}
      {activeSection === "streaks" && (
        <div style={{ padding: "24px 32px", maxWidth: 720 }}>
          <div style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: COLORS.darkText, margin: "0 0 4px" }}>
              Streak Milestones
            </h2>
            <p style={{ fontSize: 13, color: COLORS.lightText, margin: 0 }}>
              Bonus points for consistency! These reward Maya for completing routines on consecutive days.
            </p>
          </div>

          {/* Visual streak timeline */}
          <div style={{
            background: COLORS.white, borderRadius: 14, padding: "20px 24px", marginBottom: 20,
            border: `1px solid ${COLORS.border}`,
          }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.lightText, marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.5px" }}>
              Streak Timeline
            </div>
            <div style={{ display: "flex", alignItems: "center", position: "relative", padding: "8px 0" }}>
              {/* Background bar */}
              <div style={{
                position: "absolute", top: "50%", left: 0, right: 0, height: 4,
                background: COLORS.border, borderRadius: 2, transform: "translateY(-50%)",
              }} />
              {streaks.map((s, idx) => (
                <div key={s.id} style={{
                  flex: 1, display: "flex", flexDirection: "column", alignItems: "center", position: "relative", zIndex: 1,
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: "50%",
                    background: s.enabled ? COLORS.teal : COLORS.warmGray,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 16, boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                    transition: "background 0.2s",
                  }}>
                    {s.icon.charAt(0)}
                  </div>
                  <div style={{ fontSize: 10, fontWeight: 600, color: s.enabled ? COLORS.teal : COLORS.warmGray, marginTop: 6 }}>
                    {s.days}d
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Individual streak cards */}
          {streaks.map(streak => (
            <div key={streak.id} style={{
              background: COLORS.white, borderRadius: 14, padding: "16px 20px", marginBottom: 8,
              border: `1px solid ${streak.enabled ? COLORS.gold + "60" : COLORS.border}`,
              opacity: streak.enabled ? 1 : 0.6, transition: "all 0.2s",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 12, background: streak.enabled ? COLORS.goldLight : "#f0f0f0",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
                }}>
                  {streak.icon.charAt(0) === "🔥" ? "🔥" : streak.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.darkText }}>{streak.label}</div>
                  <div style={{ fontSize: 12, color: COLORS.lightText, marginTop: 1 }}>{streak.description}</div>
                </div>

                {/* Bonus input */}
                <div style={{
                  display: "flex", alignItems: "center", background: streak.enabled ? COLORS.goldLight : "#f0f0f0",
                  borderRadius: 10, padding: "6px 4px 6px 12px", border: `1px solid ${streak.enabled ? COLORS.gold + "60" : COLORS.border}`,
                }}>
                  <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.lightText, marginRight: 4 }}>+</span>
                  <input
                    type="number"
                    value={streak.bonus}
                    onChange={(e) => updateStreakBonus(streak.id, e.target.value)}
                    disabled={!streak.enabled}
                    style={{
                      width: 50, border: "none", background: "transparent", fontSize: 16,
                      fontWeight: 700, color: "#b8860b", textAlign: "center", fontFamily: "inherit",
                      outline: "none",
                    }}
                  />
                  <span style={{ fontSize: 12, fontWeight: 600, color: COLORS.lightText, marginRight: 8 }}>pts</span>
                </div>

                {/* Toggle */}
                <button
                  onClick={() => toggleStreak(streak.id)}
                  style={{
                    width: 48, height: 26, borderRadius: 13, border: "none", cursor: "pointer",
                    background: streak.enabled ? COLORS.teal : COLORS.warmGray,
                    position: "relative", transition: "background 0.2s",
                  }}
                >
                  <div style={{
                    width: 20, height: 20, borderRadius: "50%", background: COLORS.white,
                    position: "absolute", top: 3,
                    left: streak.enabled ? 25 : 3, transition: "left 0.2s",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                  }} />
                </button>
              </div>
            </div>
          ))}

          {/* Saia tip */}
          <div style={{
            background: COLORS.goldLight, borderRadius: 14, padding: "14px 18px", marginTop: 16,
            display: "flex", alignItems: "center", gap: 12, border: `1px solid ${COLORS.gold}`
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%", background: COLORS.gold,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 700, fontSize: 10, color: COLORS.teal, flexShrink: 0
            }}>Saia</div>
            <p style={{ fontSize: 13, color: COLORS.darkText, margin: 0, lineHeight: 1.5 }}>
              <strong>Tip:</strong> Streaks are powerful motivators! The 3-day streak is perfect for building early momentum. Don't worry if Maya breaks a streak — we celebrate the effort, not perfection.
            </p>
          </div>
        </div>
      )}

      {/* ═══════════════ REWARD SHOP SECTION ═══════════════ */}
      {activeSection === "rewards" && (
        <div style={{ padding: "24px 32px", maxWidth: 720 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: COLORS.darkText, margin: "0 0 4px" }}>
                Reward Shop
              </h2>
              <p style={{ fontSize: 13, color: COLORS.lightText, margin: 0 }}>
                What can Maya spend points on? Add rewards from suggestions or create your own.
              </p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={() => { setShowPresetPicker(!showPresetPicker); setShowCustomForm(false); }}
                style={{
                  background: COLORS.white, color: COLORS.teal, border: `1px solid ${COLORS.teal}`,
                  borderRadius: 10, padding: "8px 16px", fontSize: 13, fontWeight: 600,
                  cursor: "pointer", fontFamily: "inherit",
                }}
              >
                + From suggestions
              </button>
              <button
                onClick={() => { setShowCustomForm(!showCustomForm); setShowPresetPicker(false); }}
                style={{
                  background: COLORS.teal, color: COLORS.white, border: "none",
                  borderRadius: 10, padding: "8px 16px", fontSize: 13, fontWeight: 600,
                  cursor: "pointer", fontFamily: "inherit",
                }}
              >
                + Create custom
              </button>
            </div>
          </div>

          {/* Preset picker dropdown */}
          {showPresetPicker && (
            <div style={{
              background: COLORS.white, borderRadius: 14, padding: "16px", marginBottom: 16,
              border: `1px solid ${COLORS.border}`, boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
            }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.lightText, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Suggested Rewards
              </div>

              {/* Category filter tabs */}
              <div style={{ display: "flex", gap: 4, marginBottom: 12, flexWrap: "wrap" }}>
                <button onClick={() => setRewardFilter("all")} style={{
                  padding: "5px 12px", borderRadius: 8, fontSize: 11, fontWeight: 600, cursor: "pointer",
                  fontFamily: "inherit", border: "none",
                  background: rewardFilter === "all" ? COLORS.teal : COLORS.offWhite,
                  color: rewardFilter === "all" ? COLORS.white : COLORS.lightText,
                }}>All</button>
                {REWARD_CATEGORIES.map(cat => (
                  <button key={cat.id} onClick={() => setRewardFilter(cat.id)} style={{
                    padding: "5px 12px", borderRadius: 8, fontSize: 11, fontWeight: 600, cursor: "pointer",
                    fontFamily: "inherit", border: "none",
                    background: rewardFilter === cat.id ? (cat.id === "pro" ? "#6c5ce7" : COLORS.teal) : COLORS.offWhite,
                    color: rewardFilter === cat.id ? COLORS.white : COLORS.lightText,
                  }}>
                    {cat.id === "pro" ? "✨ " : ""}{cat.label}
                  </button>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8 }}>
                {REWARD_PRESETS
                  .filter(p => rewardFilter === "all" || p.category === rewardFilter)
                  .map((preset, idx) => {
                  const alreadyAdded = rewards.some(r => r.name === preset.name);
                  return (
                    <button
                      key={idx}
                      onClick={() => !alreadyAdded && addPreset(preset)}
                      style={{
                        background: alreadyAdded ? COLORS.greenPale : preset.tier === "pro" ? COLORS.purplePale : COLORS.offWhite,
                        border: `1px solid ${alreadyAdded ? COLORS.green + "60" : preset.tier === "pro" ? COLORS.purple + "40" : COLORS.border}`,
                        borderRadius: 10, padding: "10px 14px", cursor: alreadyAdded ? "default" : "pointer",
                        fontFamily: "inherit", textAlign: "left",
                        display: "flex", alignItems: "center", gap: 10,
                        opacity: alreadyAdded ? 0.7 : 1, position: "relative",
                      }}
                    >
                      <span style={{ fontSize: 22 }}>{preset.icon}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.darkText }}>{preset.name}</span>
                          {preset.tier === "pro" && (
                            <span style={{
                              fontSize: 8, fontWeight: 700, padding: "1px 5px", borderRadius: 4,
                              background: "linear-gradient(135deg, #a29bfe, #6c5ce7)", color: COLORS.white,
                              textTransform: "uppercase",
                            }}>PRO</span>
                          )}
                        </div>
                        <div style={{ fontSize: 11, color: COLORS.lightText }}>{preset.suggestedCost} pts</div>
                        {preset.saiNote && (
                          <div style={{ fontSize: 10, color: COLORS.purple, marginTop: 2, fontStyle: "italic" }}>
                            💡 {preset.saiNote}
                          </div>
                        )}
                      </div>
                      {alreadyAdded && (
                        <span style={{ fontSize: 11, fontWeight: 600, color: "#2d7a3a" }}>✓ Added</span>
                      )}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => setShowPresetPicker(false)}
                style={{
                  marginTop: 10, background: "none", border: "none", color: COLORS.lightText,
                  fontSize: 12, cursor: "pointer", fontFamily: "inherit",
                }}
              >
                Close suggestions
              </button>
            </div>
          )}

          {/* Custom reward form */}
          {showCustomForm && (
            <div style={{
              background: COLORS.white, borderRadius: 14, padding: "20px", marginBottom: 16,
              border: `1px solid ${COLORS.teal}40`, boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
            }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.darkText, marginBottom: 14 }}>
                Create a custom reward
              </div>
              <div style={{ display: "flex", gap: 12, alignItems: "flex-end" }}>
                {/* Icon picker */}
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.lightText, marginBottom: 4 }}>Icon</div>
                  <button
                    onClick={() => setShowIconPicker(!showIconPicker)}
                    style={{
                      width: 48, height: 48, borderRadius: 12, border: `1px solid ${COLORS.border}`,
                      background: COLORS.offWhite, cursor: "pointer", fontSize: 24,
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}
                  >
                    {customIcon}
                  </button>
                  {showIconPicker && (
                    <div style={{
                      position: "absolute", background: COLORS.white, borderRadius: 12,
                      padding: "10px", border: `1px solid ${COLORS.border}`, boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                      display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 4, zIndex: 10, marginTop: 4,
                    }}>
                      {REWARD_ICONS.map((icon, idx) => (
                        <button
                          key={idx}
                          onClick={() => { setCustomIcon(icon); setShowIconPicker(false); }}
                          style={{
                            width: 36, height: 36, borderRadius: 8, border: customIcon === icon ? `2px solid ${COLORS.teal}` : "1px solid transparent",
                            background: customIcon === icon ? COLORS.tealPale : "transparent",
                            cursor: "pointer", fontSize: 18,
                            display: "flex", alignItems: "center", justifyContent: "center",
                          }}
                        >
                          {icon}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Name */}
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.lightText, marginBottom: 4 }}>Reward name</div>
                  <input
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="e.g., Game night with friends"
                    style={{
                      width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${COLORS.border}`,
                      fontSize: 14, fontFamily: "inherit", outline: "none",
                    }}
                  />
                </div>

                {/* Cost */}
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.lightText, marginBottom: 4 }}>Point cost</div>
                  <input
                    type="number"
                    value={customCost}
                    onChange={(e) => setCustomCost(e.target.value)}
                    placeholder="50"
                    style={{
                      width: 80, padding: "10px 14px", borderRadius: 10, border: `1px solid ${COLORS.border}`,
                      fontSize: 14, fontFamily: "inherit", outline: "none", textAlign: "center",
                    }}
                  />
                </div>

                {/* Add button */}
                <button
                  onClick={addCustomReward}
                  style={{
                    background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 10,
                    padding: "10px 20px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                    height: 42,
                  }}
                >
                  Add
                </button>
              </div>
            </div>
          )}

          {/* Current rewards list */}
          <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.lightText, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.5px" }}>
            {rewards.length} Active Reward{rewards.length !== 1 ? "s" : ""}
          </div>

          {rewards.length === 0 && (
            <div style={{
              background: COLORS.white, borderRadius: 14, padding: "40px 20px",
              border: `1px dashed ${COLORS.border}`, textAlign: "center",
            }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>🎁</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.darkText, marginBottom: 4 }}>No rewards yet</div>
              <div style={{ fontSize: 13, color: COLORS.lightText }}>Add rewards from suggestions or create your own above!</div>
            </div>
          )}

          {rewards.map((reward, idx) => (
            <div key={idx} style={{
              background: COLORS.white, borderRadius: 14, padding: "14px 18px", marginBottom: 8,
              border: `1px solid ${COLORS.border}`,
              display: "flex", alignItems: "center", gap: 14,
            }}>
              <div style={{
                width: 48, height: 48, borderRadius: 12, background: COLORS.purplePale,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24,
              }}>
                {reward.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 600, color: COLORS.darkText }}>{reward.name}</div>
                <div style={{ fontSize: 12, color: COLORS.lightText, marginTop: 1 }}>
                  {reward.cost <= estimateDailyPoints
                    ? `Earnable in ~1 day`
                    : reward.cost <= estimateWeeklyPoints
                      ? `Earnable in ~${Math.ceil(reward.cost / estimateDailyPoints)} days`
                      : `Earnable in ~${Math.ceil(reward.cost / estimateDailyPoints)} days`
                  }
                </div>
              </div>

              {/* Cost input */}
              <div style={{
                display: "flex", alignItems: "center", background: COLORS.purplePale,
                borderRadius: 10, padding: "6px 4px 6px 12px", border: `1px solid ${COLORS.purple}30`,
              }}>
                <input
                  type="number"
                  value={reward.cost}
                  onChange={(e) => updateRewardCost(idx, e.target.value)}
                  style={{
                    width: 50, border: "none", background: "transparent", fontSize: 16,
                    fontWeight: 700, color: COLORS.purple, textAlign: "center", fontFamily: "inherit",
                    outline: "none",
                  }}
                />
                <span style={{ fontSize: 12, fontWeight: 600, color: COLORS.lightText, marginRight: 8 }}>pts</span>
              </div>

              {/* Remove */}
              <button
                onClick={() => removeReward(idx)}
                style={{
                  background: "none", border: `1px solid ${COLORS.border}`, borderRadius: 8,
                  padding: "6px 10px", cursor: "pointer", fontSize: 12, color: COLORS.warmGray,
                  fontFamily: "inherit",
                }}
              >
                🗑️
              </button>
            </div>
          ))}

          {/* Saia tip */}
          <div style={{
            background: COLORS.goldLight, borderRadius: 14, padding: "14px 18px", marginTop: 16,
            display: "flex", alignItems: "center", gap: 12, border: `1px solid ${COLORS.gold}`
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%", background: COLORS.gold,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 700, fontSize: 10, color: COLORS.teal, flexShrink: 0
            }}>Saia</div>
            <p style={{ fontSize: 13, color: COLORS.darkText, margin: 0, lineHeight: 1.5 }}>
              <strong>Saia recommends:</strong> Mix quick daily wins (screen time, treats) with bigger goals (day trips, gift cards). Our research found that <em>recognition and social acknowledgment are just as powerful as tangible rewards</em> — so don't underestimate a simple celebration! The Pro curated rewards focus on experiences that build confidence and connection, not just consumption.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default RewardsConfig;