const mongoose = require("mongoose");
const Movie = require("../models/movies.js");
const Theatre = require("../models/theatre.js");

function serializeMovie(doc) {
    return {
        id: doc.slug || doc._id.toString(),
        _id: doc._id.toString(),
        name: doc.name,
        genre: doc.genre || [],
        movieUrl: doc.movieUrl || "",
        language: doc.language,
        duration: doc.duration,
        releaseDate: doc.releaseDate ? new Date(doc.releaseDate).toISOString().slice(0, 10) : "",
        rating: Number(doc.rating || 0),
        cast: doc.cast || [],
        director: doc.director || "",
        description: doc.description || "",
        status: doc.status || "Now Showing",
        poster: doc.poster || ""
    };
}

function findMovieQuery(id) {
    if (mongoose.Types.ObjectId.isValid(id)) {
        return { $or: [{ slug: id }, { _id: id }] };
    }
    return { slug: id };
}

function slugify(text) {
    return String(text || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

async function renderHome(req, res) {
    const movies = await Movie.find({});
    const theatresCount = await Theatre.countDocuments();
    const formatted = movies.map(serializeMovie);
    const nowShowing = formatted.filter((m) => m.status !== "Coming Soon");
    const comingSoon = formatted.filter((m) => m.status === "Coming Soon");
    const featured = [...nowShowing].sort((a, b) => b.rating - a.rating)[0] || null;
    const languagesCount = new Set(formatted.map((m) => m.language)).size;

    res.render("movies/home.ejs", {
        nav: "home",
        page: "home",
        title: "Online Movie Tickets | CineSpot",
        movies: formatted,
        nowShowing: nowShowing.slice(0, 8),
        comingSoon,
        featured,
        stats: {
            movies: formatted.length,
            theatres: theatresCount,
            languages: languagesCount
        }
    });
}

async function renderCatalogue(req, res) {
    res.render("movies/index.ejs", {
        nav: "movies",
        page: "catalogue",
        title: "Movies | CineSpot"
    });
}

async function renderShow(req, res) {
    const id = req.params.id || req.query.id || "";
    const doc = id ? await Movie.findOne(findMovieQuery(id)) : null;
    res.render("movies/show.ejs", {
        nav: "movies",
        page: "movie-details",
        title: doc ? `${doc.name} | CineSpot` : "Movie Details | CineSpot",
        movie: doc ? serializeMovie(doc) : null,
        movieId: id
    });
}

async function listMoviesApi(req, res) {
    const docs = await Movie.find({});
    res.json(docs.map(serializeMovie));
}

async function getMovieApi(req, res) {
    const doc = await Movie.findOne(findMovieQuery(req.params.id));
    if (!doc) {
        return res.status(404).json({ ok: false, error: "Movie not found." });
    }
    res.json(serializeMovie(doc));
}

async function createMovieApi(req, res) {
    const body = req.body || {};
    const name = String(body.name || "").trim();
    const genre = Array.isArray(body.genre) ? body.genre : String(body.genre || "").split(",").map((x) => x.trim()).filter(Boolean);
    const cast = Array.isArray(body.cast) ? body.cast : String(body.cast || "").split(",").map((x) => x.trim()).filter(Boolean);
    const rating = Number(body.rating);

    if (!name || !genre.length || !body.language || !body.duration || !body.releaseDate) {
        return res.status(400).json({ ok: false, error: "Please fill all required fields (*)." });
    }
    if (Number.isNaN(rating) || rating < 0 || rating > 10) {
        return res.status(400).json({ ok: false, error: "Rating must be between 0 and 10." });
    }

    const base = slugify(name) || `m-${Date.now().toString(36)}`;
    let slug = base;
    let count = 2;
    while (await Movie.findOne({ slug })) {
        slug = `${base}-${count++}`;
    }

    const movie = await Movie.create({
        slug,
        name,
        genre,
        language: String(body.language).trim(),
        duration: String(body.duration).trim(),
        releaseDate: new Date(body.releaseDate),
        rating,
        director: String(body.director || "").trim(),
        cast,
        poster: String(body.poster || "").trim(),
        description: String(body.description || "").trim(),
        status: body.status === "Coming Soon" ? "Coming Soon" : "Now Showing",
        movieUrl: String(body.movieUrl || "").trim()
    });

    res.status(201).json({ ok: true, movie: serializeMovie(movie) });
}

async function updateMovieApi(req, res) {
    const doc = await Movie.findOne(findMovieQuery(req.params.id));
    if (!doc) {
        return res.status(404).json({ ok: false, error: "Movie not found." });
    }

    const body = req.body || {};
    const genre = Array.isArray(body.genre) ? body.genre : String(body.genre || "").split(",").map((x) => x.trim()).filter(Boolean);
    const cast = Array.isArray(body.cast) ? body.cast : String(body.cast || "").split(",").map((x) => x.trim()).filter(Boolean);
    const rating = Number(body.rating);

    if (!String(body.name || "").trim() || !genre.length || !body.language || !body.duration || !body.releaseDate) {
        return res.status(400).json({ ok: false, error: "Please fill all required fields (*)." });
    }
    if (Number.isNaN(rating) || rating < 0 || rating > 10) {
        return res.status(400).json({ ok: false, error: "Rating must be between 0 and 10." });
    }

    doc.name = String(body.name).trim();
    doc.genre = genre;
    doc.language = String(body.language).trim();
    doc.duration = String(body.duration).trim();
    doc.releaseDate = new Date(body.releaseDate);
    doc.rating = rating;
    doc.director = String(body.director || "").trim();
    doc.cast = cast;
    doc.poster = String(body.poster || "").trim();
    doc.description = String(body.description || "").trim();
    doc.status = body.status === "Coming Soon" ? "Coming Soon" : "Now Showing";
    if (body.movieUrl !== undefined) {
        doc.movieUrl = String(body.movieUrl).trim();
    }

    await doc.save();
    res.json({ ok: true, movie: serializeMovie(doc) });
}

async function deleteMovieApi(req, res) {
    const doc = await Movie.findOneAndDelete(findMovieQuery(req.params.id));
    if (!doc) {
        return res.status(404).json({ ok: false, error: "Movie not found." });
    }
    res.json({ ok: true });
}

module.exports = {
    serializeMovie,
    findMovieQuery,
    renderHome,
    renderCatalogue,
    renderShow,
    listMoviesApi,
    getMovieApi,
    createMovieApi,
    updateMovieApi,
    deleteMovieApi
};
