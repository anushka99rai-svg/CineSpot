const mongoose = require("mongoose");
const Theatre = require("../models/theatre.js");
const Show = require("../models/show.js");
const Booking = require("../models/booking.js");
const User = require("../models/user.js");
const Movie = require("../models/movies.js");
const { signToken } = require("../utils/auth.js");
const { serializeTheatre, serializeShow, serializeBooking } = require("./bookings.js");
const { serializeUser } = require("./users.js");
const { seedDatabase } = require("../init/index.js");

const ADMIN_USER = process.env.ADMIN_USER || "admin";
const ADMIN_PASS = process.env.ADMIN_PASS || "admin123";

function slugify(text) {
    return String(text || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function findTheatreQuery(id) {
    if (mongoose.Types.ObjectId.isValid(id)) {
        return { $or: [{ slug: id }, { _id: id }] };
    }
    return { slug: id };
}

function renderDashboard(req, res) {
    res.render("admin/dashboard.ejs", {
        nav: "",
        page: "admin",
        title: "Admin Dashboard | CineSpot",
        hideChrome: true
    });
}

function getAdminStatusApi(req, res) {
    res.json({ isAdmin: Boolean(req.isAdmin) });
}

function adminLoginApi(req, res) {
    const body = req.body || {};
    const username = String(body.username || "").trim();
    const password = String(body.password || "");

    if (username !== ADMIN_USER || password !== ADMIN_PASS) {
        return res.status(401).json({ ok: false, error: "Invalid demo admin credentials." });
    }

    const token = signToken({ admin: true });
    res.cookie("cs_admin", token, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    });

    res.json({ ok: true });
}

function adminLogoutApi(req, res) {
    res.clearCookie("cs_admin");
    res.json({ ok: true });
}

async function createTheatreApi(req, res) {
    const body = req.body || {};
    const name = String(body.name || "").trim();
    const location = String(body.location || "").trim();
    const screens = parseInt(body.screens, 10);

    if (!name || !location) {
        return res.status(400).json({ ok: false, error: "Name and location are required." });
    }
    if (!(screens >= 1 && screens <= 20)) {
        return res.status(400).json({ ok: false, error: "Screens must be between 1 and 20." });
    }

    const base = slugify(name) || `t-${Date.now().toString(36)}`;
    let slug = base;
    let count = 2;
    while (await Theatre.findOne({ slug })) {
        slug = `${base}-${count++}`;
    }

    const theatre = await Theatre.create({ slug, name, location, screens });
    res.status(201).json({ ok: true, theatre: serializeTheatre(theatre) });
}

async function updateTheatreApi(req, res) {
    const doc = await Theatre.findOne(findTheatreQuery(req.params.id));
    if (!doc) {
        return res.status(404).json({ ok: false, error: "Theatre not found." });
    }

    const body = req.body || {};
    const name = String(body.name || "").trim();
    const location = String(body.location || "").trim();
    const screens = parseInt(body.screens, 10);

    if (!name || !location) {
        return res.status(400).json({ ok: false, error: "Name and location are required." });
    }
    if (!(screens >= 1 && screens <= 20)) {
        return res.status(400).json({ ok: false, error: "Screens must be between 1 and 20." });
    }

    doc.name = name;
    doc.location = location;
    doc.screens = screens;
    await doc.save();

    res.json({ ok: true, theatre: serializeTheatre(doc) });
}

async function deleteTheatreApi(req, res) {
    const doc = await Theatre.findOneAndDelete(findTheatreQuery(req.params.id));
    if (!doc) {
        return res.status(404).json({ ok: false, error: "Theatre not found." });
    }
    res.json({ ok: true });
}

async function createShowApi(req, res) {
    const body = req.body || {};
    const { movieId, theatreId, screen, date, time, prices } = body;

    if (!movieId || !theatreId || !date || !time || !prices) {
        return res.status(400).json({ ok: false, error: "All show fields are required." });
    }
    const p = {
        premium: Number(prices.premium),
        standard: Number(prices.standard),
        economy: Number(prices.economy)
    };
    if (Object.values(p).some((v) => !(v > 0))) {
        return res.status(400).json({ ok: false, error: "Enter valid ticket prices." });
    }

    const dup = await Show.findOne({ movieId, theatreId, date, time });
    if (dup) {
        return res.status(409).json({ ok: false, error: "A show for this movie, theatre, date and time already exists." });
    }

    const mv = await Movie.findOne({ slug: movieId });
    const th = await Theatre.findOne({ slug: theatreId });
    const show = await Show.create({
        movie: mv ? mv._id : undefined,
        movieId,
        theatre: th ? th._id : undefined,
        theatreId,
        screen: Number(screen),
        date,
        time,
        prices: p
    });

    res.status(201).json({ ok: true, show: serializeShow(show) });
}

async function updateShowApi(req, res) {
    const doc = await Show.findById(req.params.id);
    if (!doc) {
        return res.status(404).json({ ok: false, error: "Show not found." });
    }

    const body = req.body || {};
    const { movieId, theatreId, screen, date, time, prices } = body;
    if (!movieId || !theatreId || !date || !time || !prices) {
        return res.status(400).json({ ok: false, error: "All show fields are required." });
    }

    const p = {
        premium: Number(prices.premium),
        standard: Number(prices.standard),
        economy: Number(prices.economy)
    };
    if (Object.values(p).some((v) => !(v > 0))) {
        return res.status(400).json({ ok: false, error: "Enter valid ticket prices." });
    }

    const dup = await Show.findOne({ _id: { $ne: doc._id }, movieId, theatreId, date, time });
    if (dup) {
        return res.status(409).json({ ok: false, error: "A show for this movie, theatre, date and time already exists." });
    }

    const mv = await Movie.findOne({ slug: movieId });
    const th = await Theatre.findOne({ slug: theatreId });
    doc.movie = mv ? mv._id : undefined;
    doc.movieId = movieId;
    doc.theatre = th ? th._id : undefined;
    doc.theatreId = theatreId;
    doc.screen = Number(screen);
    doc.date = date;
    doc.time = time;
    doc.prices = p;
    await doc.save();

    res.json({ ok: true, show: serializeShow(doc) });
}

async function deleteShowApi(req, res) {
    const doc = await Show.findByIdAndDelete(req.params.id);
    if (!doc) {
        return res.status(404).json({ ok: false, error: "Show not found." });
    }
    res.json({ ok: true });
}

async function listAllBookingsApi(req, res) {
    const docs = await Booking.find({}).sort({ createdAt: 1 });
    res.json(docs.map(serializeBooking));
}

async function updateBookingStatusApi(req, res) {
    const doc = await Booking.findOne({ bookingId: req.params.id });
    if (!doc) {
        return res.status(404).json({ ok: false, error: "Booking not found." });
    }
    const status = req.body?.status === "Cancelled" ? "Cancelled" : "Confirmed";
    doc.status = status;
    await doc.save();
    res.json({ ok: true, booking: serializeBooking(doc) });
}

async function listUsersApi(req, res) {
    const docs = await User.find({}).select("-passwordHash");
    res.json(docs.map(serializeUser));
}

async function resetDemoDataApi(req, res) {
    await seedDatabase();
    res.json({ ok: true });
}

module.exports = {
    renderDashboard,
    getAdminStatusApi,
    adminLoginApi,
    adminLogoutApi,
    createTheatreApi,
    updateTheatreApi,
    deleteTheatreApi,
    createShowApi,
    updateShowApi,
    deleteShowApi,
    listAllBookingsApi,
    updateBookingStatusApi,
    listUsersApi,
    resetDemoDataApi
};
