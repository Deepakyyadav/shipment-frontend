import { useState, useEffect } from "react";
import axios from "axios";

const API = (import.meta.env.VITE_API_URL || "http://localhost:5000") + "/api";
const t0 = localStorage.getItem("token");
if (t0) axios.defaults.headers.common.Authorization = "Bearer " + t0;

const box = { border: "1px solid #ddd", borderRadius: 10, padding: 14, background: "#fff" };
const inp = { padding: 8, border: "1px solid #ccc", borderRadius: 6, marginRight: 6, marginBottom: 6 };
const btn = (bg) => ({ padding: "8px 12px", border: "none", borderRadius: 6, cursor: "pointer", background: bg || "#111", color: "#fff", marginRight: 6 });
const badge = { Placed: "#f59e0b", Shipped: "#3b82f6", Delivered: "#10b981" };

function Auth({ onAuth }) {
  const [reg, setReg] = useState(false);
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const go = async () => {
    try {
      const { data } = await axios.post(`${API}/${reg ? "register" : "login"}`, f);
      onAuth(data);
    } catch (e) {
      setErr(e.response ? (reg ? "Registration failed. Fill all fields or use a different email." : "Invalid email or password") : "Could not connect to server");
    }
  };
  return (
    <div style={{ ...box, maxWidth: 320, margin: "40px auto" }}>
      <h3>{reg ? "Register" : "Login"}</h3>
      {reg && <input style={inp} placeholder="Name" value={f.name} onChange={set("name")} />}
      <input style={inp} placeholder="Email" value={f.email} onChange={set("email")} />
      <input style={inp} type="password" placeholder="Password" value={f.password} onChange={set("password")} />
      <br />
      <button style={btn()} onClick={go}>{reg ? "Register" : "Login"}</button>
      <button style={btn("#6b7280")} onClick={() => { setReg(!reg); setErr(""); }}>
        {reg ? "Back to Login" : "New Account"}
      </button>
      {err && <p style={{ color: "#ef4444" }}>{err}</p>}
      <p style={{ color: "#888", fontSize: 13 }}>Admin demo: admin@shop.com / admin123</p>
    </div>
  );
}

function Shop({ cart, setCart }) {
  const [list, setList] = useState([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  useEffect(() => {
    axios.get(`${API}/products`, { params: { q, category: cat } }).then((r) => setList(r.data)).catch(() => {});
  }, [q, cat]);
  const add = (p) => {
    const x = cart.find((c) => c._id === p._id);
    setCart(x ? cart.map((c) => (c._id === p._id ? { ...c, qty: c.qty + 1 } : c)) : [...cart, { ...p, qty: 1 }]);
  };
  return (
    <div>
      <input style={inp} placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
      <select style={inp} value={cat} onChange={(e) => setCat(e.target.value)}>
        <option value="">All</option>
        <option>Electronics</option>
        <option>Fashion</option>
        <option>Home</option>
      </select>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: 14 }}>
        {list.map((p) => (
          <div key={p._id} style={{ ...box, textAlign: "center" }}>
            <div style={{ fontSize: 48 }}>{p.icon}</div>
            <b>{p.name}</b>
            <div style={{ color: "#888", fontSize: 13 }}>{p.category}</div>
            <div style={{ margin: "6px 0" }}>₹{p.price}</div>
            <button style={btn()} onClick={() => add(p)}>Add to Cart</button>
          </div>
        ))}
      </div>
      {list.length === 0 && <p style={{ color: "#888" }}>No products found.</p>}
    </div>
  );
}

function Cart({ cart, setCart, user, setView }) {
  const [addr, setAddr] = useState("");
  const [msg, setMsg] = useState("");
  const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const chg = (id, d) =>
    setCart(cart.map((c) => (c._id === id ? { ...c, qty: c.qty + d } : c)).filter((c) => c.qty > 0));
  const order = async () => {
    if (!user) return setView("login");
    if (!addr) return setMsg("Please enter a delivery address");
    try {
      await axios.post(`${API}/orders`, { items: cart.map((c) => ({ id: c._id, qty: c.qty })), address: addr });
      setCart([]);
      setView("orders");
    } catch (e) {
      setMsg("Order failed. Please try again.");
    }
  };
  if (!cart.length) return <p>Your cart is empty.</p>;
  return (
    <div style={box}>
      {cart.map((c) => (
        <div key={c._id} style={{ margin: "8px 0" }}>
          {c.icon} {c.name}: ₹{c.price} x {c.qty}{" "}
          <button style={btn("#6b7280")} onClick={() => chg(c._id, -1)}>-</button>
          <button style={btn("#6b7280")} onClick={() => chg(c._id, 1)}>+</button>
        </div>
      ))}
      <h3>Total: ₹{total}</h3>
      <input style={{ ...inp, width: 260 }} placeholder="Delivery address" value={addr} onChange={(e) => setAddr(e.target.value)} />
      <button style={btn("#10b981")} onClick={order}>{user ? "Place Order" : "Login to Place Order"}</button>
      {msg && <p style={{ color: "#ef4444" }}>{msg}</p>}
    </div>
  );
}

function Orders() {
  const [list, setList] = useState([]);
  useEffect(() => {
    axios.get(`${API}/orders`).then((r) => setList(r.data)).catch(() => {});
  }, []);
  if (!list.length) return <p>You have no orders yet.</p>;
  return (
    <div>
      {list.map((o) => (
        <div key={o._id} style={{ ...box, marginBottom: 10 }}>
          <b>₹{o.total}</b>{" "}
          <span style={{ background: badge[o.status], color: "#fff", padding: "2px 10px", borderRadius: 12, fontSize: 13 }}>{o.status}</span>
          <div>{o.items.map((i) => `${i.name} x${i.qty}`).join(", ")}</div>
          <div style={{ color: "#888", fontSize: 13 }}>{o.address}</div>
        </div>
      ))}
    </div>
  );
}

function Admin() {
  const [stats, setStats] = useState({});
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [f, setF] = useState({ name: "", price: "", category: "Electronics", icon: "" });
  const load = async () => {
    setStats((await axios.get(`${API}/stats`)).data);
    setProducts((await axios.get(`${API}/products`)).data);
    setOrders((await axios.get(`${API}/orders`)).data);
  };
  useEffect(() => { load().catch(() => {}); }, []);
  const add = async () => {
    if (!f.name || !f.price) return;
    await axios.post(`${API}/products`, { ...f, price: Number(f.price), icon: f.icon || "🛍️" });
    setF({ name: "", price: "", category: "Electronics", icon: "" });
    load();
  };
  const delP = async (id) => { await axios.delete(`${API}/products/${id}`); load(); };
  const next = async (id) => { await axios.put(`${API}/orders/${id}`); load(); };
  const cards = [["Products", stats.products], ["Orders", stats.orders], ["Users", stats.users], ["Revenue", "₹" + (stats.revenue || 0)]];
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(120px,1fr))", gap: 12, marginBottom: 20 }}>
        {cards.map(([l, v]) => (
          <div key={l} style={{ ...box, textAlign: "center" }}>
            <div style={{ fontSize: 26, fontWeight: "bold" }}>{v ?? 0}</div>
            {l}
          </div>
        ))}
      </div>
      <h3>Add New Product</h3>
      <input style={inp} placeholder="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      <input style={{ ...inp, width: 80 }} placeholder="Price" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} />
      <select style={inp} value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
        <option>Electronics</option>
        <option>Fashion</option>
        <option>Home</option>
      </select>
      <input style={{ ...inp, width: 60 }} placeholder="Emoji" value={f.icon} onChange={(e) => setF({ ...f, icon: e.target.value })} />
      <button style={btn()} onClick={add}>Add</button>
      <h3>Products</h3>
      {products.map((p) => (
        <div key={p._id} style={{ ...box, marginBottom: 8 }}>
          {p.icon} {p.name}: ₹{p.price} ({p.category}){" "}
          <button style={btn("#ef4444")} onClick={() => delP(p._id)}>Delete</button>
        </div>
      ))}
      <h3>Orders</h3>
      {orders.map((o) => (
        <div key={o._id} style={{ ...box, marginBottom: 8 }}>
          <b>{o.userName}</b>: ₹{o.total}{" "}
          <span style={{ background: badge[o.status], color: "#fff", padding: "2px 10px", borderRadius: 12, fontSize: 13 }}>{o.status}</span>{" "}
          {o.status !== "Delivered" && <button style={btn("#3b82f6")} onClick={() => next(o._id)}>Next Status</button>}
          <div style={{ color: "#888", fontSize: 13 }}>{o.items.map((i) => `${i.name} x${i.qty}`).join(", ")} | {o.address}</div>
        </div>
      ))}
      {orders.length === 0 && <p style={{ color: "#888" }}>No orders yet.</p>}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));
  const [view, setView] = useState("shop");
  const [cart, setCart] = useState([]);
  const onAuth = (d) => {
    localStorage.setItem("token", d.token);
    localStorage.setItem("user", JSON.stringify(d.user));
    axios.defaults.headers.common.Authorization = "Bearer " + d.token;
    setUser(d.user);
    setView(d.user.role === "admin" ? "admin" : "shop");
  };
  const logout = () => {
    localStorage.clear();
    delete axios.defaults.headers.common.Authorization;
    setUser(null);
    setCart([]);
    setView("shop");
  };
  const n = cart.reduce((s, c) => s + c.qty, 0);
  const nav = btn("#374151");
  return (
    <div style={{ fontFamily: "sans-serif", background: "#f5f5f5", minHeight: "100vh" }}>
      <div style={{ background: "#111", color: "#fff", padding: "12px 20px", display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
        <b style={{ fontSize: 20, marginRight: "auto" }}>🛒 ShopEasy</b>
        <button style={nav} onClick={() => setView("shop")}>Shop</button>
        <button style={nav} onClick={() => setView("cart")}>Cart ({n})</button>
        {user && <button style={nav} onClick={() => setView("orders")}>My Orders</button>}
        {user?.role === "admin" && <button style={nav} onClick={() => setView("admin")}>Admin</button>}
        {user ? (
          <button style={btn("#ef4444")} onClick={logout}>Logout ({user.name})</button>
        ) : (
          <button style={btn("#10b981")} onClick={() => setView("login")}>Login</button>
        )}
      </div>
      <div style={{ maxWidth: 900, margin: "20px auto", padding: "0 16px" }}>
        {view === "shop" && <Shop cart={cart} setCart={setCart} />}
        {view === "cart" && <Cart cart={cart} setCart={setCart} user={user} setView={setView} />}
        {view === "orders" && user && <Orders />}
        {view === "admin" && user?.role === "admin" && <Admin />}
        {view === "login" && <Auth onAuth={onAuth} />}
      </div>
    </div>
  );
}
