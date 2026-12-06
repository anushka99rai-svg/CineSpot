const Theatre = require("../models/theatre.js");
const Show = require("../models/show.js");
const Booking = require("../models/booking.js");
const Movie = require("../models/movies.js");
const { findMovieQuery } = require("./movies.js");

const TIMES = ["10:00 AM", "1:30 PM", "4:30 PM", "7:30 PM", "10:00 PM"];
const DEFAULT_PRICES = { premium: 300, standard: 220, economy: 150 };
const FEE_PER_TICKET = 20;
const ROWS = ["A", "B", "C", "D", "E", "F"];
const SEATS_PER_ROW = 8;

function hashStr(s) {
    let h = 5381;
    for (const c of String(s)) {
        h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
    }
    return h;
}

function mins(t) {
    const m = /(\d+):(\d+)\s*(AM|PM)/i.exec(t);
    if (!m) return 0;
    return (Number(m[1]) % 12 + (m[3].toUpperCase() === "PM" ? 12 : 0)) * 60 + Number(m[2]);
}

function allSeats() {
    return ROWS.flatMap((r) => Array.from({ length: SEATS_PER_ROW }, (_, i) => r + (i + 1)));
}

function catOf(row) {
    if (row <= "B") return "premium";
    if (row <= "D") return "standard";
    return "economy";
}

function serializeTheatre(doc) {
    return {
        id: doc.slug || doc._id.toString(),
        _id: doc._id.toString(),
        name: doc.name,
        location: doc.location,
        screens: doc.screens
    };
}

function serializeShow(doc) {
    return {
        id: doc._id.toString(),
        movieId: doc.movieId,
        theatreId: doc.theatreId,
        screen: doc.screen,
        date: doc.date,
        time: doc.time,
        prices: {
            premium: doc.prices?.premium ?? DEFAULT_PRICES.premium,
            standard: doc.prices?.standard ?? DEFAULT_PRICES.standard,
            economy: doc.prices?.economy ?? DEFAULT_PRICES.economy
        }
    };
}

function serializeBooking(doc) {
    return {
        bookingId: doc.bookingId,
        userEmail: doc.userEmail,
        userName: doc.userName,
        movieId: doc.movieId,
        movieName: doc.movieName,
        theatreId: doc.theatreId,
        theatreName: doc.theatreName,
        screen: doc.screen,
        date: doc.date,
        time: doc.time,
        seats: doc.seats,
        ticketAmount: doc.ticketAmount,
        fee: doc.fee,
        total: doc.total,
        status: doc.status,
        paymentMethod: doc.paymentMethod,
        showKey: doc.showKey,
        createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : ""
    };
}

async function computeBookedSeats(showKey) {
    const demo = allSeats().filter((s) => hashStr(showKey + s) % 100 < 16);
    const active = await Booking.find({ showKey, status: { $ne: "Cancelled" } });
    const real = active.flatMap((b) => b.seats || []);
    return [...new Set([...demo, ...real])];
}

function renderShowSelection(req, res) {
    res.render("bookings/show-selection.ejs", {
        nav: "movies",
        page: "show-selection",
        title: "Select Show | CineSpot"
    });
}

function renderSeats(req, res) {
    res.render("bookings/seats.ejs", {
        nav: "movies",
        page: "seats",
        title: "Select Seats | CineSpot"
    });
}

function renderPayment(req, res) {
    res.render("bookings/payment.ejs", {
        nav: "movies",
        page: "payment",
        title: "Payment | CineSpot"
    });
}

function renderTicket(req, res) {
    res.render("bookings/ticket.ejs", {
        nav: "bookings",
        page: "ticket",
        title: "Your Ticket | CineSpot"
    });
}

function renderBookings(req, res) {
    res.render("bookings/index.ejs", {
        nav: "bookings",
        page: "bookings",
        title: "My Bookings | CineSpot"
    });
}

async function listTheatresApi(req, res) {
    const docs = await Theatre.find({});
    res.json(docs.map(serializeTheatre));
}

async function listShowsApi(req, res) {
    const docs = await Show.find({});
    res.json(docs.map(serializeShow));
}

async function getShowtimesApi(req, res) {
    const { movieId, theatreId, date } = req.query;
    const th = await Theatre.findOne({ slug: theatreId });
    if (!th) {
        return res.json([]);
    }

    const map = new Map();
    TIMES.forEach((t) => {
        const screen = (hashStr(th.slug + t) % Math.max(1, th.screens)) + 1;
        map.set(t, { time: t, screen, prices: { ...DEFAULT_PRICES } });
    });

    const customShows = await Show.find({ movieId, theatreId, date });
    customShows.forEach((s) => {
        map.set(s.time, {
            time: s.time,
            screen: s.screen,
            prices: {
                premium: s.prices?.premium ?? DEFAULT_PRICES.premium,
                standard: s.prices?.standard ?? DEFAULT_PRICES.standard,
                economy: s.prices?.economy ?? DEFAULT_PRICES.economy
            },
            showId: s._id.toString()
        });
    });

    const result = [...map.values()].sort((a, b) => mins(a.time) - mins(b.time));
    res.json(result);
}

async function getBookedSeatsApi(req, res) {
    const showKey = String(req.query.showKey || "");
    if (!showKey) {
        return res.json([]);
    }
    const booked = await computeBookedSeats(showKey);
    res.json(booked);
}

async function listUserBookingsApi(req, res) {
    const docs = await Booking.find({ userEmail: req.user.email }).sort({ createdAt: -1 });
    res.json(docs.map(serializeBooking));
}

async function getBookingApi(req, res) {
    const doc = await Booking.findOne({ bookingId: req.params.id });
    if (!doc || (doc.userEmail !== req.user.email && !req.isAdmin)) {
        return res.status(404).json({ ok: false, error: "Booking not found." });
    }
    res.json(serializeBooking(doc));
}

async function createBookingApi(req, res) {
    const body = req.body || {};
    const { movieId, theatreId, screen, date, time, seats, paymentMethod } = body;

    if (!movieId || !theatreId || !screen || !date || !time || !Array.isArray(seats) || !seats.length) {
        return res.status(400).json({ ok: false, error: "Invalid booking details." });
    }
    if (seats.length > 8) {
        return res.status(400).json({ ok: false, error: "Maximum 8 seats allowed per booking." });
    }

    const movie = await Movie.findOne(findMovieQuery(movieId));
    const theatre = await Theatre.findOne({ slug: theatreId });
    if (!movie || !theatre) {
        return res.status(404).json({ ok: false, error: "Movie or theatre not found." });
    }

    const resolvedMovieId = movie.slug || movie._id.toString();
    const showKey = [resolvedMovieId, theatre.slug, Number(screen), date, time].join("|");
    const taken = new Set(await computeBookedSeats(showKey));

    if (seats.some((s) => taken.has(s))) {
        return res.status(409).json({ ok: false, error: "Some selected seats were just booked. Please reselect." });
    }

    const customShow = await Show.findOne({ movieId: resolvedMovieId, theatreId: theatre.slug, date, time });
    const prices = customShow ? customShow.prices : DEFAULT_PRICES;
    const ticketAmount = seats.reduce((sum, s) => sum + (prices[catOf(s[0])] || DEFAULT_PRICES.standard), 0);
    const fee = seats.length * FEE_PER_TICKET;
    const total = ticketAmount + fee;

    let bookingId;
    do {
        bookingId = "CS" + Date.now().toString(36).toUpperCase().slice(-6) + Math.random().toString(36).toUpperCase().slice(2, 5);
    } while (await Booking.findOne({ bookingId }));

    const booking = await Booking.create({
        bookingId,
        user: req.user._id,
        userEmail: req.user.email,
        userName: req.user.name,
        movie: movie._id,
        movieId: resolvedMovieId,
        movieName: movie.name,
        theatreId: theatre.slug,
        theatreName: theatre.name,
        screen: Number(screen),
        date,
        time,
        seats,
        ticketAmount,
        fee,
        total,
        status: "Confirmed",
        paymentMethod: paymentMethod || "UPI",
        showKey
    });

    res.status(201).json({ ok: true, booking: serializeBooking(booking) });
}

module.exports = {
    serializeTheatre,
    serializeShow,
    serializeBooking,
    renderShowSelection,
    renderSeats,
    renderPayment,
    renderTicket,
    renderBookings,
    listTheatresApi,
    listShowsApi,
    getShowtimesApi,
    getBookedSeatsApi,
    listUserBookingsApi,
    getBookingApi,
    createBookingApi
};
