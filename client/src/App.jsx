import React, { useEffect, useState } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL;

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [password, setPassword] = useState("");
  const [keys, setKeys] = useState([]);
  const [customKey, setCustomKey] = useState("");
  const [msg, setMsg] = useState("");

  const api = axios.create({
    baseURL: API,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  async function login() {
    try {
      const res = await axios.post(`${API}/login`, { password });
      localStorage.setItem("token", res.data.token);
      setToken(res.data.token);
      setMsg("✅ Logged In");
    } catch {
      setMsg("❌ Wrong password");
    }
  }

  async function fetchKeys() {
    const res = await api.get("/keys");
    setKeys(res.data);
  }

  async function addKey() {
    if (!customKey.trim()) return;
    await api.post("/keys", { key: customKey.trim() });
    setCustomKey("");
    fetchKeys();
  }

  async function generateKey() {
    const res = await api.post("/keys/generate");
    setMsg(`✅ Generated: ${res.data.key}`);
    fetchKeys();
  }

  async function deleteKey(key) {
    await api.delete(`/keys/${key}`);
    fetchKeys();
  }

  useEffect(() => {
    if (token) fetchKeys();
  }, [token]);

  if (!token) {
    return (
      <div style={styles.bg}>
        <div style={styles.card}>
          <h2 style={{ margin: 0, color: "white" }}>Owner Panel Login</h2>
          <input
            style={styles.input}
            value={password}
            type="password"
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter Owner Password"
          />
          <button style={styles.btn} onClick={login}>LOGIN</button>
          <p style={styles.msg}>{msg}</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.bg}>
      <div style={styles.cardWide}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ margin: 0, color: "white" }}>🔑 Keys Dashboard</h2>
          <button
            style={styles.btnSmall}
            onClick={() => {
              localStorage.removeItem("token");
              setToken("");
            }}
          >
            Logout
          </button>
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
          <input
            style={{ ...styles.input, flex: 1, marginTop: 0 }}
            value={customKey}
            onChange={(e) => setCustomKey(e.target.value)}
            placeholder="Enter custom key"
          />
          <button style={styles.btnSmall} onClick={addKey}>Add</button>
          <button style={styles.btnSmall} onClick={generateKey}>Generate</button>
        </div>

        <p style={styles.msg}>{msg}</p>

        <div style={{ marginTop: 16 }}>
          {keys.length === 0 ? (
            <p style={{ color: "#ccc" }}>No keys found.</p>
          ) : (
            keys.map((k) => (
              <div key={k.key} style={styles.row}>
                <span style={{ color: "#fff", fontWeight: "bold" }}>{k.key}</span>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    style={styles.btnSmall}
                    onClick={() => navigator.clipboard.writeText(k.key)}
                  >
                    Copy
                  </button>
                  <button style={styles.btnDelete} onClick={() => deleteKey(k.key)}>
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  bg: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(180deg, #7B1FA2, #311B92)",
    padding: 20,
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial"
  },
  card: {
    width: 360,
    background: "#2E2E3E",
    padding: 20,
    borderRadius: 16,
    boxShadow: "0 10px 30px rgba(0,0,0,0.35)"
  },
  cardWide: {
    width: "min(900px, 95vw)",
    background: "#2E2E3E",
    padding: 20,
    borderRadius: 16,
    boxShadow: "0 10px 30px rgba(0,0,0,0.35)"
  },
  input: {
    width: "100%",
    padding: 12,
    borderRadius: 10,
    border: "1px solid #555",
    marginTop: 10,
    outline: "none",
  },
  btn: {
    width: "100%",
    padding: 12,
    borderRadius: 10,
    border: "none",
    marginTop: 14,
    fontWeight: "bold",
    cursor: "pointer",
  },
  btnSmall: {
    padding: "10px 14px",
    borderRadius: 10,
    border: "none",
    cursor: "pointer",
    fontWeight: "bold",
  },
  btnDelete: {
    padding: "10px 14px",
    borderRadius: 10,
    border: "none",
    cursor: "pointer",
    fontWeight: "bold",
    background: "#ff5252",
    color: "white",
  },
  row: {
    background: "#1e1e2a",
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  msg: { color: "#fff", marginTop: 10 },
};
