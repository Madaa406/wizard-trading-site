const express = require("express");
const path = require("path");
const session = require("express-session");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: "wizard_secret_key",
    resave: false,
    saveUninitialized: false
}));

// ===============================
// AUTH CHECK MIDDLEWARE
// ===============================
function checkAuth(req, res, next) {

    if (!req.session.loggedIn) {
        return res.redirect("/login");
    }

    // USER expiry check (30 days)
    if (req.session.role === "user") {
        const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;
        const now = Date.now();

        if (now - req.session.loginTime > THIRTY_DAYS) {
            req.session.destroy();
            return res.redirect("/login");
        }
    }

    next();
}

// ===============================
// ROUTES
// ===============================

// Login Page
app.get("/login", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "login.html"));
});

// Handle Login
app.post("/login", (req, res) => {

    const { pin } = req.body;

    // USER PIN
    if (pin === "0758965329") {
        req.session.loggedIn = true;
        req.session.role = "user";
        req.session.loginTime = Date.now();
        return res.json({ success: true });
    }

    // ADMIN PIN
    if (pin === "2026") {
        req.session.loggedIn = true;
        req.session.role = "admin";
        return res.json({ success: true });
    }

    res.json({ success: false });
});

// Logout
app.get("/logout", (req, res) => {
    req.session.destroy();
    res.redirect("/login");
});

// Protected Home
app.get("/", checkAuth, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Protected Bot Download
app.get("/download/:file", checkAuth, (req, res) => {
    const filePath = path.join(__dirname, "public", "bots", req.params.file);
    res.download(filePath, (err) => {
        if (err) res.status(404).send("File not found");
    });
});

// Static
app.use(express.static(path.join(__dirname, "public")));

app.listen(PORT, () => {
    console.log(`Wizard Trading Hub running at http://localhost:${PORT}`);
});







