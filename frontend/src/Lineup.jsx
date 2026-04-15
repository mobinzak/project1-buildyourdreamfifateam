import React from "react";

function Lineup({ players, formation }) {
  const normalize = (pos) => pos?.toLowerCase().trim();

  if (!players || players.length === 0) return <div style={{ color: "rgba(255,255,255,0.4)", textAlign: "center", padding: "40px" }}>No players added</div>;
  if (!formation || !formation.includes("-")) return <div style={{ color: "rgba(255,255,255,0.4)", textAlign: "center", padding: "40px" }}>Select a formation</div>;

  const gkPlayer = players.find((p) => normalize(p.position) === "gk");
  const otherPlayers = players.filter((p) => normalize(p.position) !== "gk");

  const defenders  = otherPlayers.filter((p) => /(cb|lb|rb|lwb|rwb)/i.test(p.position));
  const midfielders = otherPlayers.filter((p) => /(cm|cdm|cam|lm|rm)/i.test(p.position));
  const attackers  = otherPlayers.filter((p) => /(st|cf|lw|rw)/i.test(p.position));

  const cleanGroup = (group) => {
    const seen = new Set();
    return group.filter((p) => { if (seen.has(p.name)) return false; seen.add(p.name); return true; });
  };

  const sortBySide = (players) => {
    return [...players].sort((a, b) => {
      const getScore = (pos) => {
        pos = pos?.toLowerCase() || "";
        if (pos.includes("lw") || pos.includes("lm") || pos.includes("lb") || pos.includes("lwb")) return 1;
        if (pos.includes("rw") || pos.includes("rm") || pos.includes("rb") || pos.includes("rwb")) return 3;
        return 2;
      };
      return getScore(a.position) - getScore(b.position);
    });
  };

  const rows = formation.split("-").map((n) => parseInt(n)).filter((n) => !isNaN(n));
  if (rows.length !== 3) return <div style={{ color: "#f44336", padding: "20px" }}>Formation must have 3 parts e.g. 4-3-3</div>;

  const topPositions = [15, 38, 62];
  const layout = rows.map((count, rowIndex) => {
    const top = topPositions[rowIndex];
    return Array.from({ length: count }, (_, i) => ({
      top,
      left: ((i + 1) / (count + 1)) * 100,
    }));
  });

  const [defCount, midCount, attCount] = rows;
  const used = new Set();

  const pick = (group, count) => {
    const picked = [];
    for (let p of sortBySide(cleanGroup(group))) {
      if (!used.has(p.name) && picked.length < count) { picked.push(p); used.add(p.name); }
    }
    return picked;
  };

  const fillRow = (picked, count) => {
    if (picked.length >= count) return picked;
    const extra = otherPlayers.filter((p) => !used.has(p.name)).slice(0, count - picked.length);
    extra.forEach((p) => used.add(p.name));
    return [...picked, ...extra];
  };

  const finalDef = fillRow(pick(defenders, defCount), defCount);
  const finalMid = fillRow(pick(midfielders, midCount), midCount);
  const finalAtt = fillRow(pick(attackers, attCount), attCount);

  // Position badge color
  const posBadgeColor = (pos) => {
    pos = pos?.toLowerCase() || "";
    if (pos === "gk") return { bg: "#f59e0b", text: "#7c2d12" };
    if (/(cb|lb|rb|lwb|rwb)/.test(pos)) return { bg: "#3b82f6", text: "#1e3a8a" };
    if (/(cm|cdm|cam|lm|rm)/.test(pos)) return { bg: "#8b5cf6", text: "#3b0764" };
    return { bg: "#22c55e", text: "#14532d" };
  };

  const PlayerDot = ({ p, top, left }) => {
    const badge = posBadgeColor(p.position?.split(",")[0]);
    return (
      <div style={{
        position: "absolute",
        top: `${top}%`,
        left: `${left}%`,
        transform: "translate(-50%, -50%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        zIndex: 2,
      }}>
        {/* Avatar circle */}
        <div style={{
          width: "36px",
          height: "36px",
          borderRadius: "50%",
          background: "linear-gradient(135deg, #ff5252, #b71c1c)",
          border: "2.5px solid rgba(255,255,255,0.9)",
          boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "13px",
          fontWeight: "800",
          color: "#fff",
        }}>
          {p.name?.charAt(0)?.toUpperCase()}
        </div>

        {/* Name */}
        <div style={{
          marginTop: "5px",
          background: "rgba(0,0,0,0.75)",
          backdropFilter: "blur(4px)",
          borderRadius: "6px",
          padding: "2px 7px",
          fontSize: "10px",
          fontWeight: "700",
          color: "#fff",
          whiteSpace: "nowrap",
          maxWidth: "80px",
          overflow: "hidden",
          textOverflow: "ellipsis",
          textAlign: "center",
        }}>
          {p.name?.split(" ").slice(-1)[0]}
        </div>

        {/* Position badge */}
        <div style={{
          marginTop: "3px",
          background: badge.bg,
          color: "#fff",
          fontSize: "9px",
          fontWeight: "800",
          padding: "1px 6px",
          borderRadius: "4px",
          letterSpacing: "0.5px",
          textTransform: "uppercase",
        }}>
          {p.position?.split(",")[0]}
        </div>
      </div>
    );
  };

  return (
    <div style={{
      width: "500px",
      height: "680px",
      position: "relative",
      borderRadius: "20px",
      overflow: "hidden",
      boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
    }}>
      {/* Pitch background */}
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(180deg, #1b5e20 0%, #2e7d32 20%, #388e3c 40%, #2e7d32 60%, #388e3c 80%, #1b5e20 100%)",
      }} />

      {/* Pitch markings */}
      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} viewBox="0 0 500 680">
        {/* Outer border */}
        <rect x="20" y="20" width="460" height="640" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="2" rx="4"/>
        {/* Halfway line */}
        <line x1="20" y1="340" x2="480" y2="340" stroke="rgba(255,255,255,0.35)" strokeWidth="2"/>
        {/* Centre circle */}
        <circle cx="250" cy="340" r="60" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="2"/>
        <circle cx="250" cy="340" r="3" fill="rgba(255,255,255,0.5)"/>
        {/* Top penalty box */}
        <rect x="130" y="20" width="240" height="100" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5"/>
        {/* Top goal box */}
        <rect x="190" y="20" width="120" height="45" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5"/>
        {/* Top penalty spot */}
        <circle cx="250" cy="90" r="2.5" fill="rgba(255,255,255,0.4)"/>
        {/* Bottom penalty box */}
        <rect x="130" y="560" width="240" height="100" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5"/>
        {/* Bottom goal box */}
        <rect x="190" y="615" width="120" height="45" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5"/>
        {/* Bottom penalty spot */}
        <circle cx="250" cy="590" r="2.5" fill="rgba(255,255,255,0.4)"/>
        {/* Corner arcs */}
        <path d="M20,40 Q30,20 40,20" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5"/>
        <path d="M460,40 Q470,20 480,20" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5"/>
        <path d="M20,640 Q30,660 40,660" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5"/>
        <path d="M460,640 Q470,660 480,660" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5"/>
      </svg>

      {/* Attackers */}
      {layout[2].map((pos, i) => {
        const p = sortBySide(finalAtt)[i];
        if (!p) return null;
        return <PlayerDot key={p.name + "-att-" + i} p={p} top={pos.top} left={pos.left} />;
      })}

      {/* Midfielders */}
      {layout[1].map((pos, i) => {
        const p = sortBySide(finalMid)[i];
        if (!p) return null;
        return <PlayerDot key={p.name + "-mid-" + i} p={p} top={pos.top} left={pos.left} />;
      })}

      {/* Defenders */}
      {layout[0].map((pos, i) => {
        const p = sortBySide(finalDef)[i];
        if (!p) return null;
        return <PlayerDot key={p.name + "-def-" + i} p={p} top={pos.top} left={pos.left} />;
      })}

      {/* GK */}
      {gkPlayer && (
        <div style={{
          position: "absolute",
          top: "88%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          zIndex: 2,
        }}>
          <div style={{
            width: "36px", height: "36px", borderRadius: "50%",
            background: "linear-gradient(135deg, #f59e0b, #d97706)",
            border: "2.5px solid rgba(255,255,255,0.9)",
            boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "13px", fontWeight: "800", color: "#fff",
          }}>
            {gkPlayer.name?.charAt(0)?.toUpperCase()}
          </div>
          <div style={{
            marginTop: "5px", background: "rgba(0,0,0,0.75)",
            borderRadius: "6px", padding: "2px 7px",
            fontSize: "10px", fontWeight: "700", color: "#fff", whiteSpace: "nowrap",
          }}>
            {gkPlayer.name?.split(" ").slice(-1)[0]}
          </div>
          <div style={{
            marginTop: "3px", background: "#f59e0b", color: "#fff",
            fontSize: "9px", fontWeight: "800", padding: "1px 6px",
            borderRadius: "4px", letterSpacing: "0.5px",
          }}>
            GK
          </div>
        </div>
      )}
    </div>
  );
}

export default Lineup;
