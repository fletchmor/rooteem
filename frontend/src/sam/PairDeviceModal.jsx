import { useState } from "react";
import { api } from "./api";
import { COLORS } from "./utils";

export default function PairDeviceModal({ stuId, stuName, onClose }) {
  const [code, setCode] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true); setError(null);
    try {
      const { code } = await api.createPairingCode(stuId);
      setCode(code);
    } catch (e) {
      setError(e.message || "Could not generate a code");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)",
        display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff", borderRadius: 16, padding: "28px 32px",
          maxWidth: 380, width: "90%", textAlign: "center",
          fontFamily: "Figtree, system-ui, sans-serif",
        }}
      >
        <h2 style={{ fontSize: 20, fontWeight: 700, color: COLORS.darkText, marginTop: 0 }}>
          Pair {stuName}'s device
        </h2>
        <p style={{ fontSize: 14, color: COLORS.lightText }}>
          Open the Rooteem app on the device and enter this 6-digit code. It expires in 10 minutes.
        </p>

        {code ? (
          <div style={{
            fontSize: 40, fontWeight: 700, letterSpacing: 8, color: COLORS.teal,
            margin: "18px 0", fontVariantNumeric: "tabular-nums",
          }}>
            {code}
          </div>
        ) : (
          <button
            onClick={generate}
            disabled={loading}
            style={{
              background: COLORS.teal, color: "#fff", border: "none", borderRadius: 12,
              padding: "12px 28px", fontSize: 15, fontWeight: 700, cursor: "pointer",
              margin: "18px 0", fontFamily: "inherit",
            }}
          >
            {loading ? "Generating…" : "Generate code"}
          </button>
        )}

        {error && <div style={{ color: COLORS.red, fontSize: 13 }}>{error}</div>}

        <div>
          <button
            onClick={onClose}
            style={{
              background: "transparent", border: "none", color: COLORS.lightText,
              fontSize: 14, cursor: "pointer", fontFamily: "inherit", marginTop: 8,
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
