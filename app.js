const express = require("express");
const app = express();
const PORT = process.env.PORT || 8080;
const methodOverride = require("method-override");
const mongoose = require("mongoose");
const path = require("path");
const ejsMate = require("ejs-mate");

const ExpressError = require("./utils/ExpressError.js");
const wrapAsync = require("./utils/wrapAsync.js");
const { attachUser } = require("./middleware.js");
const movieController = require("./controllers/movies.js");
const movieRoutes = require("./routes/movies.js");
const bookingRoutes = require("./routes/bookings.js");
const userRoutes = require("./routes/users.js");
const adminRoutes = require("./routes/admin.js");
const apiRoutes = require("./routes/api.js");
const Movie = require("./models/movies.js");
const User = require("./models/user.js");
const { seedDatabase } = require("./init/index.js");

const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/cinespot";

async function connectDB() {
    await mongoose.connect(MONGO_URL);
    console.log("Connected to MongoDB");
    const [movieCount, userCount] = await Promise.all([
        Movie.countDocuments(),
        User.countDocuments()
    ]);
    if (movieCount === 0 && userCount === 0) {
        await seedDatabase();
        console.log("Seeded initial CineSpot data");
    }
}

connectDB().catch((err) => {
    console.log(err);
});

app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(methodOverride("_method"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(wrapAsync(attachUser));

app.get("/", wrapAsync(movieController.renderHome));
app.get("/index.html", (req, res) => res.redirect("/"));
app.get("/pages/movies.html", (req, res) => res.redirect("/movies" + (req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "")));
app.get("/pages/movie-details.html", (req, res) => {
    const id = req.query.id ? encodeURIComponent(req.query.id) : "";
    res.redirect(id ? `/movies/${id}` : "/movies");
});
app.get("/pages/auth.html", (req, res) => res.redirect("/auth" + (req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "")));
app.get("/pages/show-selection.html", (req, res) => res.redirect("/show-selection" + (req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "")));
app.get("/pages/seats.html", (req, res) => res.redirect("/seats"));
app.get("/pages/payment.html", (req, res) => res.redirect("/payment"));
app.get("/pages/ticket.html", (req, res) => res.redirect("/ticket" + (req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "")));
app.get("/pages/bookings.html", (req, res) => res.redirect("/bookings"));
app.get("/pages/profile.html", (req, res) => res.redirect("/profile"));

app.use("/movies", movieRoutes);
app.use("/", bookingRoutes);
app.use("/", userRoutes);
app.use("/admin", adminRoutes);
app.use("/api", apiRoutes);

app.use((req, res, next) => {
    next(new ExpressError(404, "Page Not Found!"));
});

app.use((err, req, res, next) => {
    const { statusCode = 500, message = "Something went wrong!" } = err;
    if (req.originalUrl.startsWith("/api")) {
        return res.status(statusCode).json({ ok: false, error: message });
    }
    res.status(statusCode).render("error.ejs", {
        nav: "",
        page: "error",
        title: `Error ${statusCode} | CineSpot`,
        statusCode,
        message
    });
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`App is listening at port ${PORT}`);
    });
}

module.exports = app;
