import { useState, useEffect } from "react";
import axios from "axios";

const API = (import.meta.env.VITE_API_URL || "http://localhost:5000") + "/shipments";
const colors = { Pending: "#f59e0b", "In Transit": "#3b82f6", Delivered: "#10b981" };

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");

  const [list, setList] = useState([]);
  const [shipmentId, setShipmentId] = useState("");
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const load = async () => setList((await axios.get(API)).data);
  useEffect(() => { load(); }, []);

  const login = () => {
    if (user === "admin" && pass === "admin123") {
      setLoggedIn(true);
      setError("");
    } else {
      setError("Galat username ya password");
    }
  };

  const add = async () => {
    if (!shipmentId || !pickup || !drop) return;
    await axios.post(API, { shipmentId, pickup, drop });
    setShipmentId(""); setPickup(""); setDrop("");
    load();
  };
  const next = async (id) => { await axios.put(`${API}/${id}`); load(); };
  const del = async (id) => { await axios.delete(`${API}/${id}`); load(); };

  const input = { padding: 8, marginRight: 6, border: "1px solid #ccc", borderRadius: 6 };
  const btn = { padding: "8px 12px", border: "none", borderRadius: 6, cursor: "pointer", marginLeft: 6 };

  if (!loggedIn) {
    return (
      <div style={{ maxWidth: 320, margin: "100px auto", fontFamily: "sans-serif", textAlign: "center" }}>
        <h2>🚚 Admin Login</h2>
        <input style={{ ...input, width: "90%", marginBottom: 10 }} placeholder="Username" value={user} onChange={(e) => setUser(e.target.value)} />
        <input style={{ ...input, width: "90%", marginBottom: 10 }} type="password" placeholder="Password" value={pass} onChange={(e) => setPass(e.target.value)} />
        <br />
        <button style={{ ...btn, background: "#111", color: "#fff", marginLeft: 0 }} onClick={login}>Login</button>
        {error && <p style={{ color: "#ef4444" }}>{error}</p>}
        <p style={{ color: "#888", fontSize: 13 }}>Demo: admin / admin123</p>
      </div>
    );
  }

  const count = (st) => list.filter((s) => s.status === st).length;
  const stats = [
    { label: "Total", value: list.length, color: "#111" },
    { label: "Pending", value: count("Pending"), color: colors.Pending },
    { label: "In Transit", value: count("In Transit"), color: colors["In Transit"] },
    { label: "Delivered", value: count("Delivered"), color: colors.Delivered },
  ];

  const shown = list.filter(
    (s) =>
      (filter === "All" || s.status === filter) &&
      `${s.shipmentId} ${s.pickup} ${s.drop}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ maxWidth: 800, margin: "30px auto", fontFamily: "sans-serif", padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>🚚 Admin Dashboard</h1>
        <button style={{ ...btn, background: "#6b7280", color: "#fff" }} onClick={() => setLoggedIn(false)}>Logout</button>
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
        {stats.map((c) => (
          <div key={c.label} style={{ flex: 1, background: c.color, color: "#fff", padding: 16, borderRadius: 10, textAlign: "center" }}>
            <div style={{ fontSize: 28, fontWeight: "bold" }}>{c.value}</div>
            <div>{c.label}</div>
          </div>
        ))}
      </div>

      <h3>Naya Shipment</h3>
      <div style={{ marginBottom: 20 }}>
        <input style={input} placeholder="Shipment ID" value={shipmentId} onChange={(e) => setShipmentId(e.target.value)} />
        <input style={input} placeholder="Pickup city" value={pickup} onChange={(e) => setPickup(e.target.value)} />
        <input style={input} placeholder="Drop city" value={drop} onChange={(e) => setDrop(e.target.value)} />
        <button style={{ ...btn, background: "#111", color: "#fff" }} onClick={add}>Add</button>
      </div>

      <h3>Shipments</h3>
      <div style={{ marginBottom: 12 }}>
        <input style={input} placeholder="Search (ID, city)" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select style={input} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option>All</option>
          <option>Pending</option>
          <option>In Transit</option>
          <option>Delivered</option>
        </select>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "2px solid #ddd" }}>
            <th>ID</th><th>Pickup</th><th>Drop</th><th>Status</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((s) => (
            <tr key={s._id} style={{ borderBottom: "1px solid #eee", height: 48 }}>
              <td><b>{s.shipmentId}</b></td>
              <td>{s.pickup}</td>
              <td>{s.drop}</td>
              <td>
                <span style={{ background: colors[s.status], color: "#fff", padding: "3px 10px", borderRadius: 12, fontSize: 13 }}>
                  {s.status}
                </span>
              </td>
              <td>
                {s.status !== "Delivered" && (
                  <button style={{ ...btn, background: "#3b82f6", color: "#fff" }} onClick={() => next(s._id)}>Next Status</button>
                )}
                <button style={{ ...btn, background: "#ef4444", color: "#fff" }} onClick={() => del(s._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {shown.length === 0 && <p style={{ color: "#888" }}>Koi shipment nahi mili.</p>}
    </div>
  );
}