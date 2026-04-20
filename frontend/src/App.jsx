import React, { useState, useEffect } from "react";
import Lineup from "./Lineup.jsx";

function App() {
  const [formation, setFormation] = useState("4-3-3");
  const [customFormation, setCustomFormation] = useState("");

  const [player, setPlayer] = useState({
    name: "",
    position: "",
    goals: "",
    assists: "",
    fitness: "",
    age: "",
    position_encoded: ""
  });

  const [suggestions, setSuggestions] = useState([]);
  const [team, setTeam] = useState([]);
  const [prediction, setPrediction] = useState([]);

  const API = "https://project1-buildyourdreamfifateam.onrender.com";

  const fetchPlayers = async () => {
    const res = await fetch(`${API}/players`);
    const data = await res.json();
    setTeam(data);
  };

  useEffect(() => { fetchPlayers(); }, []);

  const searchPlayer = async (name) => {
    if (name.length < 2) { setSuggestions([]); return; }
    const res = await fetch(`${API}/search-player?name=${name}`);
    const data = await res.json();
    setSuggestions(data);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPlayer({ ...player, [name]: value });
    if (name === "name") searchPlayer(value);
  };

  const selectPlayer = (p) => {
    setPlayer({
      name: p.name, position: p.position, goals: p.goals,
      assists: p.assists, fitness: p.fitness, age: p.age,
      position_encoded: p.position_encoded || 0
    });
    setSuggestions([]);
  };

  const addPlayer = async () => {
    if (!player.name || !player.position) { alert("Enter name & position"); return; }
    await fetch(`${API}/add-player`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(player)
    });
    setPlayer({ name: "", position: "", goals: "", assists: "", fitness: "", age: "", position_encoded: "" });
    fetchPlayers();
  };

  const deletePlayer = async (index) => {
    await fetch(`${API}/delete-player/${index}`, { method: "DELETE" });
    fetchPlayers();
  };

  const predict = async () => {
    try {
      const res = await fetch(`${API}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(team)
      });
      const data = await res.json();
      setPrediction(data.predictions);
    } catch (err) { console.log(err); }
  };

  const finalFormation = formation === "custom" ? customFormation : formation;

  const handleCustomFormation = (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 3);
    let formatted = digits;
    if (digits.length >= 2) formatted = digits[0] + "-" + digits.slice(1);
    if (digits.length >= 3) formatted = digits[0] + "-" + digits[1] + "-" + digits[2];
    setCustomFormation(formatted);
  };

  const styles = {
    app: {
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #0d1b0d 100%)",
      color: "#ffffff",
      fontFamily: "'Segoe UI', sans-serif",
      padding: "0",
    },
    header: {
      background: "linear-gradient(90deg, #1a6b1a, #2d8a2d, #1a6b1a)",
      borderBottom: "3px solid #4caf50",
      padding: "20px 40px",
      display: "flex",
      alignItems: "center",
      gap: "16px",
      boxShadow: "0 4px 20px rgba(76,175,80,0.4)",
    },
    headerTitle: {
      fontSize: "28px",
      fontWeight: "800",
      letterSpacing: "2px",
      textTransform: "uppercase",
      color: "#fff",
      margin: 0,
      textShadow: "0 2px 8px rgba(0,0,0,0.5)",
    },
    badge: {
      background: "#4caf50",
      color: "#fff",
      fontSize: "11px",
      fontWeight: "700",
      padding: "4px 10px",
      borderRadius: "20px",
      letterSpacing: "1px",
      textTransform: "uppercase",
    },
    content: {
      maxWidth: "1100px",
      margin: "0 auto",
      padding: "32px 24px",
      display: "grid",
      gridTemplateColumns: "360px 1fr",
      gap: "32px",
      alignItems: "start",
    },
    leftPanel: {
      display: "flex",
      flexDirection: "column",
      gap: "20px",
    },
    card: {
      background: "rgba(255,255,255,0.04)",
      border: "1px solid rgba(76,175,80,0.25)",
      borderRadius: "16px",
      padding: "24px",
      backdropFilter: "blur(10px)",
    },
    cardTitle: {
      fontSize: "13px",
      fontWeight: "700",
      letterSpacing: "2px",
      textTransform: "uppercase",
      color: "#4caf50",
      marginBottom: "16px",
      display: "flex",
      alignItems: "center",
      gap: "8px",
    },
    input: {
      width: "100%",
      background: "rgba(255,255,255,0.07)",
      border: "1px solid rgba(255,255,255,0.15)",
      borderRadius: "8px",
      padding: "10px 14px",
      color: "#fff",
      fontSize: "14px",
      outline: "none",
      boxSizing: "border-box",
      marginBottom: "10px",
      transition: "border-color 0.2s",
    },
    btnPrimary: {
      background: "linear-gradient(135deg, #2e7d32, #4caf50)",
      border: "none",
      borderRadius: "8px",
      color: "#fff",
      fontWeight: "700",
      fontSize: "13px",
      padding: "11px 20px",
      cursor: "pointer",
      letterSpacing: "1px",
      textTransform: "uppercase",
      flex: 1,
      transition: "opacity 0.2s",
    },
    btnSecondary: {
      background: "rgba(255,255,255,0.08)",
      border: "1px solid rgba(255,255,255,0.2)",
      borderRadius: "8px",
      color: "#fff",
      fontWeight: "700",
      fontSize: "13px",
      padding: "11px 20px",
      cursor: "pointer",
      letterSpacing: "1px",
      textTransform: "uppercase",
      flex: 1,
      transition: "opacity 0.2s",
    },
    btnRow: {
      display: "flex",
      gap: "10px",
      marginTop: "4px",
    },
    suggestionBox: {
      background: "#1e2d1e",
      border: "1px solid #4caf50",
      borderRadius: "8px",
      marginBottom: "10px",
      overflow: "hidden",
    },
    suggestionItem: {
      padding: "10px 14px",
      cursor: "pointer",
      fontSize: "14px",
      borderBottom: "1px solid rgba(255,255,255,0.06)",
      transition: "background 0.15s",
    },
    playerItem: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "10px 14px",
      borderRadius: "8px",
      background: "rgba(255,255,255,0.04)",
      marginBottom: "8px",
      border: "1px solid rgba(255,255,255,0.08)",
    },
    playerName: {
      fontWeight: "600",
      fontSize: "14px",
      color: "#fff",
    },
    playerPos: {
      fontSize: "11px",
      color: "#4caf50",
      fontWeight: "700",
      letterSpacing: "1px",
      marginTop: "2px",
    },
    deleteBtn: {
      background: "rgba(244,67,54,0.15)",
      border: "1px solid rgba(244,67,54,0.3)",
      borderRadius: "6px",
      color: "#f44336",
      cursor: "pointer",
      padding: "4px 10px",
      fontSize: "13px",
      fontWeight: "700",
    },
    predictionItem: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "8px 14px",
      borderRadius: "8px",
      background: "rgba(255,255,255,0.04)",
      marginBottom: "6px",
      border: "1px solid rgba(255,193,7,0.2)",
    },
    ratingBadge: {
      background: "linear-gradient(135deg, #f59e0b, #f97316)",
      color: "#fff",
      fontWeight: "800",
      fontSize: "13px",
      padding: "3px 10px",
      borderRadius: "20px",
    },
    formationRow: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      flexWrap: "wrap",
    },
    select: {
      background: "rgba(255,255,255,0.07)",
      border: "1px solid rgba(76,175,80,0.4)",
      borderRadius: "8px",
      color: "#fff",
      padding: "10px 14px",
      fontSize: "14px",
      fontWeight: "700",
      cursor: "pointer",
      outline: "none",
    },
    customInput: {
      background: "rgba(255,255,255,0.07)",
      border: "1px solid rgba(76,175,80,0.4)",
      borderRadius: "8px",
      color: "#fff",
      padding: "10px 14px",
      fontSize: "14px",
      fontWeight: "700",
      width: "90px",
      outline: "none",
    },
    rightPanel: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
    },
    pitchLabel: {
      fontSize: "13px",
      fontWeight: "700",
      letterSpacing: "2px",
      textTransform: "uppercase",
      color: "#4caf50",
      marginBottom: "16px",
    },
  };

  return (
    <div style={styles.app}>
      {/* Header */}
      <div style={styles.header}>
        <span style={{ fontSize: "32px" }}>⚽</span>
        <h1 style={styles.headerTitle}>Team Builder</h1>
        <span style={styles.badge}>Pro</span>
      </div>

      <div style={styles.content}>
        {/* LEFT PANEL */}
        <div style={styles.leftPanel}>

          {/* Player Input */}
          <div style={styles.card}>
            <div style={styles.cardTitle}>⚡ Add Player</div>

            <input
              name="name"
              placeholder="Search player..."
              value={player.name}
              onChange={handleChange}
              style={styles.input}
            />

            {suggestions.length > 0 && (
              <div style={styles.suggestionBox}>
                {suggestions.map((p, i) => (
                  <div key={i} style={styles.suggestionItem} onClick={() => selectPlayer(p)}>
                    {p.name}
                  </div>
                ))}
              </div>
            )}

            <input name="position" placeholder="Position (e.g. ST, CB, GK)" value={player.position} onChange={handleChange} style={styles.input} />
            <input name="goals" placeholder="Goals" value={player.goals} onChange={handleChange} style={styles.input} />
            <input name="assists" placeholder="Assists" value={player.assists} onChange={handleChange} style={styles.input} />
            <input name="fitness" placeholder="Fitness (0–100)" value={player.fitness} onChange={handleChange} style={styles.input} />
            <input name="age" placeholder="Age" value={player.age} onChange={handleChange} style={styles.input} />

            <div style={styles.btnRow}>
              <button style={styles.btnPrimary} onClick={addPlayer}>+ Add</button>
              <button style={styles.btnSecondary} onClick={predict}>🤖 Predict</button>
            </div>
          </div>

          {/* Predictions */}
          {prediction.length > 0 && (
            <div style={styles.card}>
              <div style={styles.cardTitle}>🏆 Ratings</div>
              {prediction.map((p, i) => (
                <div key={i} style={styles.predictionItem}>
                  <span style={{ fontSize: "14px" }}>{p.name}</span>
                  <span style={styles.ratingBadge}>⭐ {p.rating}</span>
                </div>
              ))}
            </div>
          )}

          {/* Team List */}
          <div style={styles.card}>
            <div style={styles.cardTitle}>👥 Squad ({team.length})</div>
            {team.length === 0 && (
              <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "13px", textAlign: "center", margin: "20px 0" }}>
                No players added yet
              </p>
            )}
            {team.map((p, index) => (
              <div key={index} style={styles.playerItem}>
                <div>
                  <div style={styles.playerName}>{p.name}</div>
                  <div style={styles.playerPos}>{p.position}</div>
                </div>
                <button style={styles.deleteBtn} onClick={() => deletePlayer(index)}>✕</button>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT PANEL — Pitch */}
        <div style={styles.rightPanel}>
          <div style={styles.card}>
            <div style={styles.cardTitle}>🗂 Formation</div>
            <div style={styles.formationRow}>
              <select
                value={formation}
                style={styles.select}
                onChange={(e) => { setFormation(e.target.value); setCustomFormation(""); }}
              >
                <option value="4-3-3">4-3-3</option>
                <option value="4-4-2">4-4-2</option>
                <option value="3-5-2">3-5-2</option>
                <option value="4-2-3-1">4-2-3-1</option>
                <option value="custom">Custom</option>
              </select>

              {formation === "custom" && (
                <input
                  type="text"
                  placeholder="e.g. 4-3-3"
                  value={customFormation}
                  onChange={handleCustomFormation}
                  style={styles.customInput}
                />
              )}

              <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "13px" }}>
                {finalFormation && `▸ ${finalFormation}`}
              </span>
            </div>
          </div>

          <div style={{ marginTop: "20px", width: "100%", display: "flex", justifyContent: "center" }}>
            <Lineup players={team} formation={finalFormation} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
