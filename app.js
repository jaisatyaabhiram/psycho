import express from "express";
import bodyParser from "body-parser";
import cookieParser from "cookie-parser";
import session from "express-session";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./routes/auth.js";
import regretsRoutes from "./routes/regrets.js";

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  session({
    secret: "eunoia-secret",
    resave: false,
    saveUninitialized: false,
  })
);

// Views (only for login/signup/dashboard)
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Serve your static UI (unchanged)
app.use(express.static(path.join(__dirname, "public")));

// Routes
app.use("/", authRoutes);
app.use("/api/regrets", regretsRoutes);

// Start
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server at http://localhost:${PORT}`));
