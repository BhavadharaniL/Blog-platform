import { useState, useEffect, useCallback } from "react";

// ── helpers ──────────────────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 10);
const now = () => new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

// ── tiny in-memory "database" ─────────────────────────────────────────────────
const DB = {
  users: [{ id: "u1", name: "Alice", email: "alice@demo.com", password: "1234", avatar: "A" }],
  posts: [
    {
      id: "p1", authorId: "u1", authorName: "Alice",
      title: "Welcome to BlogSpace 🎉",
      content: "This is your first post! BlogSpace lets you write, edit, and share your thoughts with the world. Click **New Post** to get started.",
      tags: ["welcome", "intro"], createdAt: "May 8, 2026, 9:00 AM", updatedAt: null,
    },
  ],
  comments: [
    { id: "c1", postId: "p1", authorId: "u1", authorName: "Alice", text: "Great platform!", createdAt: "May 8, 2026, 9:05 AM" },
  ],
};

// ── palette ───────────────────────────────────────────────────────────────────
const C = {
  bg: "#0f1117", card: "#1a1d27", border: "#2a2d3e", accent: "#7c6af7",
  accentHover: "#6b59e8", text: "#e2e4f0", muted: "#8b8fa8", danger: "#e05c5c",
  success: "#4caf8e", tag: "#252840",
};

const s = {
  btn: (bg = C.accent, color = "#fff", hov = C.accentHover) => ({
    background: bg, color, border: "none", borderRadius: 8, padding: "8px 18px",
    cursor: "pointer", fontWeight: 600, fontSize: 14, transition: "background .2s",
    onMouseOver: e => (e.target.style.background = hov),
    onMouseOut: e => (e.target.style.background = bg),
  }),
  input: { width: "100%", background: "#12141e", border: `1px solid ${C.border}`,
    borderRadius: 8, padding: "10px 14px", color: C.text, fontSize: 14, boxSizing: "border-box" },
  card: { background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20, marginBottom: 16 },
};

// ── Btn component (handles hover) ─────────────────────────────────────────────
function Btn({ onClick, children, bg = C.accent, color = "#fff", hov = C.accentHover, style = {}, disabled }) {
  const [h, setH] = useState(false);
  return (
    <button onClick={onClick} disabled={disabled}
      onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{ background: h ? hov : bg, color, border: "none", borderRadius: 8,
        padding: "8px 18px", cursor: disabled ? "not-allowed" : "pointer",
        fontWeight: 600, fontSize: 14, transition: "background .2s", opacity: disabled ? .6 : 1, ...style }}>
      {children}
    </button>
  );
}

// ── Avatar ────────────────────────────────────────────────────────────────────
function Avatar({ name, size = 32 }) {
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: C.accent,
      color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
      fontWeight: 700, fontSize: size * 0.4, flexShrink: 0 }}>
      {name?.[0]?.toUpperCase()}
    </div>
  );
}

// ── Tag ───────────────────────────────────────────────────────────────────────
function Tag({ label }) {
  return (
    <span style={{ background: C.tag, color: C.accent, borderRadius: 20, padding: "2px 10px",
      fontSize: 12, fontWeight: 600, marginRight: 6 }}>#{label}</span>
  );
}

// ── Auth Screen ───────────────────────────────────────────────────────────────
function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = () => {
    setErr("");
    if (mode === "login") {
      const u = DB.users.find(u => u.email === form.email && u.password === form.password);
      if (!u) return setErr("Invalid email or password.");
      onLogin(u);
    } else {
      if (!form.name || !form.email || !form.password) return setErr("All fields required.");
      if (DB.users.find(u => u.email === form.email)) return setErr("Email already registered.");
      const u = { id: uid(), name: form.name, email: form.email, password: form.password, avatar: form.name[0] };
      DB.users.push(u);
      onLogin(u);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ ...s.card, width: 360, padding: 32 }}>
        <h2 style={{ color: C.text, margin: "0 0 4px", textAlign: "center" }}>✍️ BlogSpace</h2>
        <p style={{ color: C.muted, textAlign: "center", marginBottom: 24, fontSize: 14 }}>
          {mode === "login" ? "Welcome back" : "Create your account"}
        </p>
        {err && <p style={{ color: C.danger, fontSize: 13, marginBottom: 12 }}>{err}</p>}
        {mode === "register" && (
          <input style={{ ...s.input, marginBottom: 10 }} placeholder="Full name" value={form.name} onChange={set("name")} />
        )}
        <input style={{ ...s.input, marginBottom: 10 }} placeholder="Email" value={form.email} onChange={set("email")} />
        <input type="password" style={{ ...s.input, marginBottom: 18 }} placeholder="Password" value={form.password} onChange={set("password")}
          onKeyDown={e => e.key === "Enter" && submit()} />
        <Btn onClick={submit} style={{ width: "100%", padding: "10px 0" }}>
          {mode === "login" ? "Sign In" : "Create Account"}
        </Btn>
        <p style={{ color: C.muted, textAlign: "center", fontSize: 13, marginTop: 16 }}>
          {mode === "login" ? "No account? " : "Have an account? "}
          <span onClick={() => { setMode(m => m === "login" ? "register" : "login"); setErr(""); }}
            style={{ color: C.accent, cursor: "pointer" }}>
            {mode === "login" ? "Register" : "Sign in"}
          </span>
        </p>
        {mode === "login" && (
          <p style={{ color: C.muted, fontSize: 11, textAlign: "center", marginTop: 8 }}>
            Demo: alice@demo.com / 1234
          </p>
        )}
      </div>
    </div>
  );
}

// ── Post Editor ───────────────────────────────────────────────────────────────
function PostEditor({ user, post, onSave, onCancel }) {
  const [title, setTitle] = useState(post?.title || "");
  const [content, setContent] = useState(post?.content || "");
  const [tags, setTags] = useState(post?.tags?.join(", ") || "");
  const [err, setErr] = useState("");

  const save = () => {
    if (!title.trim() || !content.trim()) return setErr("Title and content are required.");
    const tagArr = tags.split(",").map(t => t.trim()).filter(Boolean);
    if (post) {
      Object.assign(post, { title, content, tags: tagArr, updatedAt: now() });
    } else {
      DB.posts.unshift({ id: uid(), authorId: user.id, authorName: user.name, title, content, tags: tagArr, createdAt: now(), updatedAt: null });
    }
    onSave();
  };

  return (
    <div style={{ ...s.card, maxWidth: 720, margin: "0 auto" }}>
      <h3 style={{ color: C.text, marginTop: 0 }}>{post ? "Edit Post" : "New Post"}</h3>
      {err && <p style={{ color: C.danger, fontSize: 13 }}>{err}</p>}
      <input style={{ ...s.input, marginBottom: 12, fontSize: 18, fontWeight: 600 }}
        placeholder="Post title…" value={title} onChange={e => setTitle(e.target.value)} />
      <textarea style={{ ...s.input, minHeight: 200, resize: "vertical", marginBottom: 12, lineHeight: 1.7 }}
        placeholder="Write your post here…" value={content} onChange={e => setContent(e.target.value)} />
      <input style={{ ...s.input, marginBottom: 18 }}
        placeholder="Tags (comma-separated)" value={tags} onChange={e => setTags(e.target.value)} />
      <div style={{ display: "flex", gap: 10 }}>
        <Btn onClick={save}>💾 {post ? "Update" : "Publish"}</Btn>
        <Btn onClick={onCancel} bg="#2a2d3e" hov="#333650">Cancel</Btn>
      </div>
    </div>
  );
}

// ── Comment Section ───────────────────────────────────────────────────────────
function Comments({ postId, user }) {
  const [comments, setComments] = useState(() => DB.comments.filter(c => c.postId === postId));
  const [text, setText] = useState("");

  const refresh = () => setComments([...DB.comments.filter(c => c.postId === postId)]);

  const add = () => {
    if (!text.trim()) return;
    DB.comments.push({ id: uid(), postId, authorId: user.id, authorName: user.name, text, createdAt: now() });
    setText("");
    refresh();
  };

  const del = id => { DB.comments.splice(DB.comments.findIndex(c => c.id === id), 1); refresh(); };

  return (
    <div style={{ marginTop: 24 }}>
      <h4 style={{ color: C.text, marginBottom: 14 }}>💬 {comments.length} Comment{comments.length !== 1 ? "s" : ""}</h4>
      {comments.map(c => (
        <div key={c.id} style={{ display: "flex", gap: 12, marginBottom: 14 }}>
          <Avatar name={c.authorName} size={34} />
          <div style={{ flex: 1, background: "#12141e", borderRadius: 8, padding: "10px 14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ color: C.accent, fontWeight: 600, fontSize: 13 }}>{c.authorName}</span>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span style={{ color: C.muted, fontSize: 11 }}>{c.createdAt}</span>
                {c.authorId === user.id && (
                  <span onClick={() => del(c.id)} style={{ color: C.danger, cursor: "pointer", fontSize: 12 }}>✕</span>
                )}
              </div>
            </div>
            <p style={{ color: C.text, margin: "6px 0 0", fontSize: 14, lineHeight: 1.6 }}>{c.text}</p>
          </div>
        </div>
      ))}
      <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
        <Avatar name={user.name} size={34} />
        <input style={{ ...s.input, flex: 1 }} placeholder="Add a comment…"
          value={text} onChange={e => setText(e.target.value)}
          onKeyDown={e => e.key === "Enter" && add()} />
        <Btn onClick={add}>Post</Btn>
      </div>
    </div>
  );
}

// ── Post Detail ───────────────────────────────────────────────────────────────
function PostDetail({ post, user, onBack, onEdit }) {
  const commentCount = DB.comments.filter(c => c.postId === post.id).length;
  return (
    <div style={{ maxWidth: 720, margin: "0 auto" }}>
      <button onClick={onBack} style={{ background: "none", border: "none", color: C.accent, cursor: "pointer", fontSize: 14, marginBottom: 16, padding: 0 }}>
        ← Back to posts
      </button>
      <div style={s.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <h1 style={{ color: C.text, margin: "0 0 10px", fontSize: 26, lineHeight: 1.3 }}>{post.title}</h1>
          {post.authorId === user.id && (
            <Btn onClick={() => onEdit(post)} bg="#2a2d3e" hov="#333650" style={{ fontSize: 13, padding: "6px 14px" }}>✏️ Edit</Btn>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <Avatar name={post.authorName} size={28} />
          <span style={{ color: C.muted, fontSize: 13 }}>
            {post.authorName} · {post.createdAt}
            {post.updatedAt && <span> · Edited {post.updatedAt}</span>}
          </span>
        </div>
        {post.tags.length > 0 && <div style={{ marginBottom: 16 }}>{post.tags.map(t => <Tag key={t} label={t} />)}</div>}
        <p style={{ color: C.text, lineHeight: 1.8, whiteSpace: "pre-wrap" }}>{post.content}</p>
        <hr style={{ border: "none", borderTop: `1px solid ${C.border}`, margin: "24px 0" }} />
        <Comments postId={post.id} user={user} />
      </div>
    </div>
  );
}

// ── Post Card ─────────────────────────────────────────────────────────────────
function PostCard({ post, user, onClick, onEdit, onDelete }) {
  const preview = post.content.length > 160 ? post.content.slice(0, 160) + "…" : post.content;
  const commentCount = DB.comments.filter(c => c.postId === post.id).length;
  return (
    <div style={{ ...s.card, cursor: "pointer" }} onClick={onClick}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <h2 style={{ color: C.text, margin: "0 0 8px", fontSize: 18 }}>{post.title}</h2>
        {post.authorId === user.id && (
          <div style={{ display: "flex", gap: 8 }} onClick={e => e.stopPropagation()}>
            <Btn onClick={() => onEdit(post)} bg="#2a2d3e" hov="#333650" style={{ fontSize: 12, padding: "5px 12px" }}>✏️</Btn>
            <Btn onClick={() => onDelete(post.id)} bg="#2a1f1f" hov="#3d2222" style={{ fontSize: 12, padding: "5px 12px" }}>🗑️</Btn>
          </div>
        )}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <Avatar name={post.authorName} size={22} />
        <span style={{ color: C.muted, fontSize: 12 }}>{post.authorName} · {post.createdAt}</span>
      </div>
      <p style={{ color: C.muted, fontSize: 14, lineHeight: 1.6, margin: "0 0 12px" }}>{preview}</p>
      {post.tags.length > 0 && <div style={{ marginBottom: 10 }}>{post.tags.map(t => <Tag key={t} label={t} />)}</div>}
      <span style={{ color: C.muted, fontSize: 12 }}>💬 {commentCount} comment{commentCount !== 1 ? "s" : ""}</span>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState("feed"); // feed | editor | detail
  const [posts, setPosts] = useState([...DB.posts]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [search, setSearch] = useState("");

  const refresh = () => setPosts([...DB.posts]);

  const filtered = posts.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
  );

  const deletePost = id => {
    DB.posts.splice(DB.posts.findIndex(p => p.id === id), 1);
    DB.comments = DB.comments.filter(c => c.postId !== id);
    refresh();
  };

  const openEdit = p => { setEditingPost(p); setView("editor"); };

  if (!user) return <AuthScreen onLogin={setUser} />;

  // ── Nav ──
  const Nav = (
    <div style={{ background: C.card, borderBottom: `1px solid ${C.border}`, padding: "12px 24px",
      display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 10 }}>
      <span onClick={() => { setView("feed"); refresh(); }}
        style={{ color: C.text, fontWeight: 700, fontSize: 18, cursor: "pointer" }}>✍️ BlogSpace</span>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Avatar name={user.name} size={28} />
          <span style={{ color: C.muted, fontSize: 13 }}>{user.name}</span>
        </div>
        <Btn onClick={() => { setEditingPost(null); setView("editor"); }}>+ New Post</Btn>
        <Btn onClick={() => setUser(null)} bg="#2a2d3e" hov="#333650" style={{ fontSize: 13 }}>Sign Out</Btn>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'Segoe UI', sans-serif" }}>
      {Nav}
      <div style={{ maxWidth: 760, margin: "0 auto", padding: "28px 16px" }}>
        {view === "editor" && (
          <PostEditor user={user} post={editingPost}
            onSave={() => { refresh(); setView("feed"); }}
            onCancel={() => setView("feed")} />
        )}
        {view === "detail" && selectedPost && (
          <PostDetail post={selectedPost} user={user}
            onBack={() => { setView("feed"); refresh(); }}
            onEdit={p => openEdit(p)} />
        )}
        {view === "feed" && (
          <>
            <input style={{ ...s.input, marginBottom: 20, fontSize: 15 }}
              placeholder="🔍 Search posts by title or tag…"
              value={search} onChange={e => setSearch(e.target.value)} />
            {filtered.length === 0
              ? <p style={{ color: C.muted, textAlign: "center", marginTop: 40 }}>No posts found. Be the first to write one!</p>
              : filtered.map(p => (
                <PostCard key={p.id} post={p} user={user}
                  onClick={() => { setSelectedPost(p); setView("detail"); }}
                  onEdit={openEdit}
                  onDelete={deletePost} />
              ))
            }
          </>
        )}
      </div>
    </div>
  );
}
