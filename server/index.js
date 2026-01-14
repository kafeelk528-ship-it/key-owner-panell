import express from "express";
import cors from "cors";
import admin from "firebase-admin";

const app = express();
app.use(cors());
app.use(express.json());

// Render ENV: FIREBASE_SERVICE_ACCOUNT_JSON (full JSON string)
const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

const OWNER_PASSWORD = process.env.OWNER_PASSWORD || "admin123";
const TOKEN = process.env.OWNER_TOKEN || "mysecrettoken";

function auth(req, res, next) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (token !== TOKEN) return res.status(401).json({ error: "Unauthorized" });
  next();
}

app.post("/login", (req, res) => {
  const { password } = req.body;
  if (password !== OWNER_PASSWORD) return res.status(401).json({ error: "Wrong password" });
  return res.json({ token: TOKEN });
});

app.get("/keys", auth, async (req, res) => {
  const snap = await db.collection("keys").orderBy("createdAt", "desc").get();
  const keys = snap.docs.map(d => ({ key: d.id, ...d.data() }));
  res.json(keys);
});

app.post("/keys", auth, async (req, res) => {
  const { key } = req.body;
  if (!key) return res.status(400).json({ error: "key required" });

  await db.collection("keys").doc(key).set({
    active: true,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  res.json({ ok: true, key });
});

app.post("/keys/generate", auth, async (req, res) => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const newKey = Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");

  await db.collection("keys").doc(newKey).set({
    active: true,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  res.json({ ok: true, key: newKey });
});

app.delete("/keys/:key", auth, async (req, res) => {
  const key = req.params.key;
  await db.collection("keys").doc(key).delete();
  res.json({ ok: true });
});

// Android App can use this (public)
app.get("/validate", async (req, res) => {
  const key = req.query.key;
  if (!key) return res.status(400).json({ valid: false });

  const doc = await db.collection("keys").doc(key).get();
  if (!doc.exists) return res.json({ valid: false });

  const data = doc.data();
  res.json({ valid: !!data?.active });
});

app.get("/", (req, res) => res.send("Key Panel Server Running ✅"));

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log("Server running on port", PORT));
