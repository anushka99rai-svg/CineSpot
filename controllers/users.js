const User = require("../models/user.js");
const { hashPassword, verifyPassword, signToken } = require("../utils/auth.js");

function serializeUser(doc) {
    return {
        id: doc._id.toString(),
        name: doc.name,
        email: doc.email,
        phone: doc.phone,
        role: doc.role,
        joined: doc.joined
    };
}

function renderAuth(req, res) {
    if (req.user) {
        const dest = req.query.redirect && String(req.query.redirect).startsWith("/") ? req.query.redirect : "/";
        return res.redirect(dest);
    }
    res.render("users/auth.ejs", {
        nav: "",
        page: "auth",
        title: "Sign In | CineSpot"
    });
}

function renderProfile(req, res) {
    res.render("users/profile.ejs", {
        nav: "profile",
        page: "profile",
        title: "My Profile | CineSpot"
    });
}

function getCurrentUserApi(req, res) {
    res.json({ user: req.user ? serializeUser(req.user) : null });
}

async function registerApi(req, res) {
    const body = req.body || {};
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const password = String(body.password || "");

    if (name.length < 2) {
        return res.status(400).json({ ok: false, error: "Enter your full name (min 2 characters)." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        return res.status(400).json({ ok: false, error: "Enter a valid email address." });
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
        return res.status(400).json({ ok: false, error: "Enter a valid 10-digit Indian mobile number." });
    }
    if (password.length < 6 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        return res.status(400).json({ ok: false, error: "Min 6 characters with letters and numbers." });
    }

    const existing = await User.findOne({ email });
    if (existing) {
        return res.status(409).json({ ok: false, error: "An account with this email already exists." });
    }

    const user = await User.create({
        name,
        email,
        phone,
        passwordHash: hashPassword(password)
    });

    res.status(201).json({ ok: true, user: serializeUser(user) });
}

async function loginApi(req, res) {
    const body = req.body || {};
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    const user = await User.findOne({ email });
    if (!user || !verifyPassword(password, user.passwordHash)) {
        return res.status(401).json({ ok: false, error: "Incorrect email or password." });
    }

    const token = signToken({ id: user._id.toString(), email: user.email });
    res.cookie("cs_token", token, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.json({ ok: true, user: serializeUser(user) });
}

function logoutApi(req, res) {
    res.clearCookie("cs_token");
    res.json({ ok: true });
}

async function updateProfileApi(req, res) {
    const body = req.body || {};
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();

    if (name.length < 2) {
        return res.status(400).json({ ok: false, error: "Enter your full name." });
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
        return res.status(400).json({ ok: false, error: "Enter a valid 10-digit mobile number." });
    }

    const updated = await User.findByIdAndUpdate(
        req.user._id,
        { name, phone },
        { returnDocument: "after" }
    );

    res.json({ ok: true, user: serializeUser(updated) });
}

module.exports = {
    serializeUser,
    renderAuth,
    renderProfile,
    getCurrentUserApi,
    registerApi,
    loginApi,
    logoutApi,
    updateProfileApi
};
