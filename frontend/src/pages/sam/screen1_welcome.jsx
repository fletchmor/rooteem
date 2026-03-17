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
  white: "#ffffff",
  offWhite: "#f8f6f1",
  darkText: "#2d3436",
  lightText: "#636e72",
  border: "#dfe6e9",
  warmGray: "#b2bec3",
};

const WelcomeScreen = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState("welcome");
  const [setupMode, setSetupMode] = useState(null);
  const [showSecondStu, setShowSecondStu] = useState(false);
  const [form, setForm] = useState({
    samName: "",
    phone: "",
    password: "",
    passwordHint: "",
    relationship: "",
    stuName: "",
    stuAge: "",
    stu2Name: "",
    stu2Age: "",
    stu2Relationship: "",
  });

  const update = (field, value) => setForm({ ...form, [field]: value });

  const inputStyle = {
    display: "block", width: "100%", padding: "12px 14px", borderRadius: 10,
    border: `1px solid ${COLORS.border}`, fontSize: 15, marginTop: 6,
    boxSizing: "border-box", outline: "none", fontFamily: "inherit",
    transition: "border-color 0.2s",
  };

  const labelStyle = { fontSize: 14, color: COLORS.darkText, fontWeight: 500, display: "block", marginBottom: 0 };

  // ===== SCREEN: WELCOME =====
  if (step === "welcome") {
    return (
      <div style={{ minHeight: "100vh", background: `linear-gradient(180deg, ${COLORS.teal} 0%, ${COLORS.tealLight} 40%, ${COLORS.offWhite} 100%)`, fontFamily: "Figtree, system-ui, sans-serif" }}>
        <div style={{ maxWidth: 560, margin: "0 auto", padding: "80px 24px 40px", textAlign: "center" }}>
          {/* Logo */}
          <div style={{ width: 72, height: 72, borderRadius: "50%", background: COLORS.gold, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 36, color: COLORS.teal, margin: "0 auto 20px", boxShadow: "0 4px 20px rgba(250,195,110,0.4)" }}>R</div>
          <h1 style={{ fontSize: 36, color: COLORS.white, fontWeight: 700, margin: "0 0 8px", letterSpacing: "-0.5px" }}>Rooteem</h1>
          <p style={{ fontSize: 16, color: "rgba(255,255,255,0.85)", margin: "0 0 48px", fontStyle: "italic" }}>
            Discover Your Flow through Micro Successes
          </p>

          {/* Value proposition — persona-driven */}
          <div style={{ background: "rgba(255,255,255,0.95)", borderRadius: 20, padding: "32px 28px", marginBottom: 32, textAlign: "left", boxShadow: "0 8px 32px rgba(0,0,0,0.08)" }}>
            <p style={{ fontSize: 16, color: COLORS.darkText, lineHeight: 1.7, margin: "0 0 16px" }}>
              Life has a lot of moving parts. At Rooteem, we believe everyone deserves structure that fits — not fixes. We want to help <strong>you</strong>, as <strong style={{ color: COLORS.teal }}>Sam</strong> (Setup Administrative Manager), create gentle, structured routines that make daily tasks feel manageable — for yourself and for <strong style={{ color: COLORS.teal }}>Stu</strong>, your Successful Target User.
            </p>
            <p style={{ fontSize: 14, color: COLORS.lightText, lineHeight: 1.6, margin: 0 }}>
              No complicated setup. No judgment. Just small steps, clear structure, and a little celebration along the way.
            </p>
          </div>

          {/* Setup Mode Selection */}
          <div style={{ display: "flex", flexDirection: "column", gap: "14px", maxWidth: 420, margin: "0 auto" }}>
            <button
              onClick={() => { setSetupMode("other"); setStep("register"); }}
              style={{
                background: COLORS.white, color: COLORS.teal, border: "none", borderRadius: 14,
                padding: "20px 24px", fontSize: 16, fontWeight: 600, cursor: "pointer",
                boxShadow: "0 4px 16px rgba(0,0,0,0.1)", textAlign: "left",
                display: "flex", alignItems: "center", gap: 14
              }}
            >
              <span style={{ fontSize: 28, flexShrink: 0 }}>&#129309;</span>
              <div>
                <div>I'm supporting someone else</div>
                <div style={{ fontSize: 13, fontWeight: 400, color: COLORS.lightText, marginTop: 2 }}>
                  Parent, teacher, caregiver, or guide
                </div>
              </div>
            </button>
            <button
              onClick={() => { setSetupMode("self"); setStep("register"); }}
              style={{
                background: "rgba(255,255,255,0.6)", color: COLORS.white, border: "2px solid rgba(255,255,255,0.5)", borderRadius: 14,
                padding: "20px 24px", fontSize: 16, fontWeight: 600, cursor: "pointer",
                textAlign: "left", display: "flex", alignItems: "center", gap: 14,
                backdropFilter: "blur(8px)"
              }}
            >
              <span style={{ fontSize: 28, flexShrink: 0 }}>&#127793;</span>
              <div>
                <div>I'm setting up for myself</div>
                <div style={{ fontSize: 13, fontWeight: 400, opacity: 0.8, marginTop: 2 }}>
                  Build your own daily rhythms
                </div>
              </div>
            </button>
          </div>

          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", marginTop: 28 }}>
            Already have an account? <span style={{ color: COLORS.white, fontWeight: 600, cursor: "pointer", textDecoration: "underline" }}>Sign in</span>
          </p>
        </div>
      </div>
    );
  }

  // ===== SCREEN: REGISTER =====
  if (step === "register") {
    const isSelf = setupMode === "self";
    return (
      <div style={{ minHeight: "100vh", background: COLORS.offWhite, fontFamily: "Figtree, system-ui, sans-serif" }}>
        {/* Header */}
        <div style={{ background: COLORS.teal, padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: COLORS.gold, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 16, color: COLORS.teal }}>R</div>
            <span style={{ color: COLORS.white, fontSize: 18, fontWeight: 600 }}>Rooteem</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {[1, 2, 3].map(n => (
              <div key={n} style={{
                width: n === 1 ? 28 : 28, height: 6, borderRadius: 3,
                background: n === 1 ? COLORS.gold : "rgba(255,255,255,0.25)"
              }} />
            ))}
            <span style={{ color: COLORS.gold, fontSize: 12, marginLeft: 6 }}>1 / 3</span>
          </div>
        </div>

        <div style={{ maxWidth: 520, margin: "0 auto", padding: "32px 24px" }}>
          {/* Persona welcome banner */}
          <div style={{ background: COLORS.tealPale, borderRadius: 14, padding: "20px 24px", marginBottom: 24, borderLeft: `4px solid ${COLORS.teal}` }}>
            <h2 style={{ fontSize: 22, color: COLORS.teal, fontWeight: 700, margin: "0 0 8px" }}>
              {isSelf ? "Welcome! You are both Sam and Stu." : "Welcome, Sam!"}
            </h2>
            <p style={{ fontSize: 14, color: COLORS.darkText, margin: 0, lineHeight: 1.6 }}>
              {isSelf
                ? "You are the Setup Administrative Manager for yourself — your own Successful Target User. You'll build routines that fit your rhythm and celebrate your progress along the way."
                : "You are the Setup Administrative Manager for Stu — your Successful Target User. You'll create the structure; Stu builds confidence through small wins."}
            </p>
          </div>
          <p style={{ fontSize: 13, color: COLORS.warmGray, margin: "0 0 24px", fontStyle: "italic" }}>
            Everything here can be changed later. No pressure to get it perfect.
          </p>

          {/* SAM Info Card */}
          <div style={{ background: COLORS.white, borderRadius: 16, padding: "24px", marginBottom: 16, border: `1px solid ${COLORS.border}`, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
              <div style={{ background: COLORS.tealPale, borderRadius: 8, padding: "4px 10px", fontSize: 12, fontWeight: 700, color: COLORS.teal, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                {isSelf ? "Your Account" : "Sam — That's You"}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <label style={labelStyle}>
                First Name
                <input type="text" value={form.samName} onChange={e => update("samName", e.target.value)} placeholder={isSelf ? "Your name" : "Your first name"} style={inputStyle} />
              </label>
              <label style={labelStyle}>
                Phone Number
                <input type="tel" value={form.phone} onChange={e => update("phone", e.target.value)} placeholder="(555) 123-4567" style={inputStyle} />
                <span style={{ fontSize: 12, color: COLORS.warmGray, marginTop: 4, display: "block" }}>This is your login — as long as you remember your phone number, you can sign in.</span>
              </label>
              <div style={{ display: "flex", gap: 12 }}>
                <label style={{ ...labelStyle, flex: 1 }}>
                  Password
                  <input type="password" value={form.password} onChange={e => update("password", e.target.value)} placeholder="Create a password" style={inputStyle} />
                </label>
                <label style={{ ...labelStyle, flex: 1 }}>
                  Password Hint
                  <input type="text" value={form.passwordHint} onChange={e => update("passwordHint", e.target.value)} placeholder="A helpful reminder" style={inputStyle} />
                </label>
              </div>
            </div>
          </div>

          {/* Stu Info Card */}
          {!isSelf && (
            <div style={{ background: COLORS.white, borderRadius: 16, padding: "24px", marginBottom: 16, border: `1px solid ${COLORS.border}`, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <div style={{ background: COLORS.goldLight, borderRadius: 8, padding: "4px 10px", fontSize: 12, fontWeight: 700, color: "#b8860b", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  Stu — The Person You're Supporting
                </div>
              </div>
              <p style={{ fontSize: 13, color: COLORS.lightText, margin: "4px 0 16px", lineHeight: 1.5 }}>
                Stu is bright and capable — they just need structure that fits how they work. Tell us a little about them.
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <label style={labelStyle}>
                  Your relationship to them
                  <select value={form.relationship} onChange={e => update("relationship", e.target.value)} style={{ ...inputStyle, background: COLORS.white }}>
                    <option value="">Select...</option>
                    <option value="parent">Parent / Guardian</option>
                    <option value="teacher">Teacher / Educator</option>
                    <option value="caregiver">Caregiver / Aide</option>
                    <option value="partner">Partner / Spouse</option>
                    <option value="employer">Employer / Manager</option>
                    <option value="other">Other</option>
                  </select>
                </label>
                <div style={{ display: "flex", gap: 12 }}>
                  <label style={{ ...labelStyle, flex: 2 }}>
                    Their First Name
                    <input type="text" value={form.stuName} onChange={e => update("stuName", e.target.value)} placeholder="First name" style={inputStyle} />
                  </label>
                  <label style={{ ...labelStyle, flex: 1 }}>
                    Age
                    <input type="number" value={form.stuAge} onChange={e => update("stuAge", e.target.value)} placeholder="Age" style={inputStyle} />
                  </label>
                </div>
              </div>

              {/* Second Stu */}
              {!showSecondStu ? (
                <button
                  onClick={() => setShowSecondStu(true)}
                  style={{
                    background: "none", border: `1px dashed ${COLORS.border}`, borderRadius: 10,
                    padding: "12px", width: "100%", color: COLORS.teal, fontSize: 13, fontWeight: 500,
                    cursor: "pointer", marginTop: 16
                  }}
                >
                  + Supporting a second person?
                </button>
              ) : (
                <div style={{ marginTop: 20, paddingTop: 16, borderTop: `1px solid ${COLORS.border}` }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.teal, marginBottom: 12 }}>Second Person</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <label style={labelStyle}>
                      Relationship
                      <select value={form.stu2Relationship} onChange={e => update("stu2Relationship", e.target.value)} style={{ ...inputStyle, background: COLORS.white }}>
                        <option value="">Select...</option>
                        <option value="parent">Parent / Guardian</option>
                        <option value="teacher">Teacher / Educator</option>
                        <option value="caregiver">Caregiver / Aide</option>
                        <option value="partner">Partner / Spouse</option>
                        <option value="other">Other</option>
                      </select>
                    </label>
                    <div style={{ display: "flex", gap: 12 }}>
                      <label style={{ ...labelStyle, flex: 2 }}>
                        First Name
                        <input type="text" value={form.stu2Name} onChange={e => update("stu2Name", e.target.value)} placeholder="First name" style={inputStyle} />
                      </label>
                      <label style={{ ...labelStyle, flex: 1 }}>
                        Age
                        <input type="number" value={form.stu2Age} onChange={e => update("stu2Age", e.target.value)} placeholder="Age" style={inputStyle} />
                      </label>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Continue Button */}
          <button
            onClick={() => setStep("choose_setup")}
            style={{
              background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 12,
              padding: "16px 32px", fontSize: 16, fontWeight: 600, cursor: "pointer", width: "100%",
              boxShadow: "0 4px 16px rgba(70,143,148,0.25)", marginTop: 8
            }}
          >
            Continue
          </button>
          <button onClick={() => setStep("welcome")} style={{ background: "none", border: "none", color: COLORS.lightText, fontSize: 13, cursor: "pointer", display: "block", margin: "16px auto 0" }}>
            &#8592; Back
          </button>
        </div>
      </div>
    );
  }

  // ===== SCREEN: CHOOSE SETUP METHOD =====
  if (step === "choose_setup") {
    const stuName = setupMode === "self" ? "your" : (form.stuName ? `${form.stuName}'s` : "their");
    return (
      <div style={{ minHeight: "100vh", background: COLORS.offWhite, fontFamily: "Figtree, system-ui, sans-serif" }}>
        {/* Header */}
        <div style={{ background: COLORS.teal, padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: COLORS.gold, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 16, color: COLORS.teal }}>R</div>
            <span style={{ color: COLORS.white, fontSize: 18, fontWeight: 600 }}>Rooteem</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {[1, 2, 3].map(n => (
              <div key={n} style={{ width: 28, height: 6, borderRadius: 3, background: n <= 2 ? COLORS.gold : "rgba(255,255,255,0.25)" }} />
            ))}
            <span style={{ color: COLORS.gold, fontSize: 12, marginLeft: 6 }}>2 / 3</span>
          </div>
        </div>

        <div style={{ maxWidth: 520, margin: "0 auto", padding: "40px 24px", textAlign: "center" }}>
          <h2 style={{ fontSize: 24, color: COLORS.teal, fontWeight: 700, margin: "0 0 8px" }}>
            Time to build {stuName} first routine
          </h2>
          <p style={{ fontSize: 15, color: COLORS.lightText, margin: "0 0 8px", lineHeight: 1.6 }}>
            {setupMode === "self"
              ? "Let's get those tasks out of your head and into a structure that works for you."
              : `Let's create a rhythm that helps ${form.stuName || "them"} feel capable and supported.`}
          </p>
          <p style={{ fontSize: 13, color: COLORS.warmGray, margin: "0 0 36px", fontStyle: "italic" }}>
            Remember: you can always adjust everything later. Start simple.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 440, margin: "0 auto" }}>
            {/* Guided Setup */}
            <div
              onClick={() => navigate("/sam/wizard")}
              style={{
                background: COLORS.white, border: `2px solid ${COLORS.teal}`, borderRadius: 16, padding: "28px 24px",
                cursor: "pointer", textAlign: "left", boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
                position: "relative", overflow: "hidden"
              }}
            >
              <div style={{ position: "absolute", top: 0, right: 0, background: COLORS.gold, color: COLORS.darkText, fontSize: 11, fontWeight: 700, padding: "4px 14px 4px 14px", borderBottomLeftRadius: 10 }}>
                RECOMMENDED
              </div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
                <span style={{ fontSize: 32, flexShrink: 0, marginTop: -2 }}>&#9728;&#65039;</span>
                <div>
                  <h3 style={{ fontSize: 17, color: COLORS.teal, fontWeight: 700, margin: "0 0 6px" }}>Walk me through it</h3>
                  <p style={{ fontSize: 14, color: COLORS.lightText, margin: "0 0 12px", lineHeight: 1.5 }}>
                    Answer a few simple questions — we'll suggest tasks based on {stuName} daily rhythm. You edit, adjust, and make it yours.
                  </p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {["Takes 2-3 minutes", "Suggested tasks", "Easy to edit after"].map(tag => (
                      <span key={tag} style={{ background: COLORS.tealPale, color: COLORS.teal, fontSize: 11, fontWeight: 600, padding: "3px 8px", borderRadius: 6 }}>{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Manual Setup */}
            <div
              onClick={() => navigate("/sam/dashboard")}
              style={{
                background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 16, padding: "28px 24px",
                cursor: "pointer", textAlign: "left"
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
                <span style={{ fontSize: 32, flexShrink: 0, marginTop: -2 }}>&#9997;&#65039;</span>
                <div>
                  <h3 style={{ fontSize: 17, color: COLORS.darkText, fontWeight: 700, margin: "0 0 6px" }}>I'll build it myself</h3>
                  <p style={{ fontSize: 14, color: COLORS.lightText, margin: "0 0 12px", lineHeight: 1.5 }}>
                    Jump straight into the task editor. Add time blocks, tasks, and subtasks your way.
                  </p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {["Full control", "Freeform editing", "For experienced users"].map(tag => (
                      <span key={tag} style={{ background: "#f0f0f0", color: COLORS.lightText, fontSize: 11, fontWeight: 600, padding: "3px 8px", borderRadius: 6 }}>{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button onClick={() => setStep("register")} style={{ background: "none", border: "none", color: COLORS.lightText, fontSize: 13, cursor: "pointer", marginTop: 28 }}>
            &#8592; Back
          </button>
        </div>
      </div>
    );
  }

  // ===== PLACEHOLDER: Next screens =====
  return (
    <div style={{ minHeight: "100vh", background: COLORS.offWhite, fontFamily: "Figtree, system-ui, sans-serif", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center", padding: 40, maxWidth: 400 }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: COLORS.gold, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 28, color: COLORS.teal, margin: "0 auto 16px" }}>R</div>
        <h2 style={{ color: COLORS.teal, fontSize: 22, margin: "0 0 8px" }}>
          {step === "guided" ? "Guided Setup — Coming Next" : "Task Editor — Coming Next"}
        </h2>
        <p style={{ color: COLORS.lightText, fontSize: 14, lineHeight: 1.6 }}>
          {step === "guided"
            ? "Next wireframe: the guided wizard with time-block questions, Saia suggestions, and difficulty tagging."
            : "Next wireframe: the freeform task editor with time blocks, subtasks, and drag-to-reorder."}
        </p>
        <button onClick={() => setStep("choose_setup")} style={{ background: COLORS.teal, color: COLORS.white, border: "none", borderRadius: 10, padding: "12px 24px", fontSize: 14, fontWeight: 600, cursor: "pointer", marginTop: 20 }}>
          &#8592; Back to setup choice
        </button>
      </div>
    </div>
  );
};

export default WelcomeScreen;
