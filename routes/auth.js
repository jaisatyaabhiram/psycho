import express from "express";
import bcrypt from "bcrypt";
import { db } from "../firebase.js";

const router = express.Router();

// Signup page
router.get("/signup", (req, res) => res.render("signup", { error: null }));

// Login page
router.get("/login", (req, res) => res.render("login", { error: null }));

// Signup handler
router.post("/signup", async (req, res) => {
  const { email, password } = req.body;
  try {
    const snapshot = await db.collection("users").where("email", "==", email).get();
    if (!snapshot.empty) {
      return res.render("signup", { error: "Email already registered" });
    }

    const hash = await bcrypt.hash(password, 10);
    await db.collection("users").add({
      email,
      password: hash,
      createdAt: new Date(),
    });

    res.redirect("/login");
  } catch (err) {
    console.error(err);
    res.render("signup", { error: "Signup failed" });
  }
});

// Login handler
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const snapshot = await db.collection("users").where("email", "==", email).get();
    if (snapshot.empty) {
      return res.render("login", { error: "Invalid credentials" });
    }

    const userDoc = snapshot.docs[0];
    const user = userDoc.data();
    const match = await bcrypt.compare(password, user.password);

    if (!match) return res.render("login", { error: "Invalid credentials" });

    req.session.user = { id: userDoc.id, email: user.email };
    res.redirect("/dashboard");
  } catch (err) {
    console.error(err);
    res.render("login", { error: "Login failed" });
  }
});

// Dashboard page
router.get("/dashboard", (req, res) => {
  if (!req.session.user) return res.redirect("/login");
  res.render("dashboard", { user: req.session.user });
});

// Logout
router.get("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/login"));
});

export default router;
