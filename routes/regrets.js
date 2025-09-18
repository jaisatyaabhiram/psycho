import express from "express";
import { db } from "../firebase.js";

const router = express.Router();

// Auth middleware
function requireLogin(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: "Not logged in" });
  next();
}

// Create regret
router.post("/", requireLogin, async (req, res) => {
  try {
    const { text } = req.body;
    const docRef = await db.collection("regrets").add({
      text,
      likes: 0,
      createdAt: new Date(),
      userId: req.session.user.id,
    });
    res.json({ id: docRef.id, text });
  } catch (err) {
    res.status(500).json({ error: "Failed to post regret" });
  }
});

// List regrets
router.get("/", async (req, res) => {
  try {
    const snapshot = await db.collection("regrets").orderBy("createdAt", "desc").get();
    const regrets = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    res.json(regrets);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch regrets" });
  }
});

// Like regret
router.post("/:id/like", requireLogin, async (req, res) => {
  try {
    const ref = db.collection("regrets").doc(req.params.id);
    await db.runTransaction(async (t) => {
      const doc = await t.get(ref);
      if (!doc.exists) throw "Not found";
      const likes = (doc.data().likes || 0) + 1;
      t.update(ref, { likes });
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to like regret" });
  }
});

export default router;
