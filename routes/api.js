const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedInApi, isAdminApi } = require("../middleware.js");
const Movie = require("../models/movies.js");
const Theatre = require("../models/theatre.js");
const Show = require("../models/show.js");
const movieController = require("../controllers/movies.js");
const bookingController = require("../controllers/bookings.js");
const userController = require("../controllers/users.js");
const adminController = require("../controllers/admin.js");

router.get("/bootstrap", wrapAsync(async (req, res) => {
    const [movies, theatres, shows] = await Promise.all([
        Movie.find({}),
        Theatre.find({}),
        Show.find({})
    ]);
    res.json({
        user: req.user ? userController.serializeUser(req.user) : null,
        isAdmin: Boolean(req.isAdmin),
        movies: movies.map(movieController.serializeMovie),
        theatres: theatres.map(bookingController.serializeTheatre),
        shows: shows.map(bookingController.serializeShow)
    });
}));

router.get("/movies", wrapAsync(movieController.listMoviesApi));
router.get("/movies/:id", wrapAsync(movieController.getMovieApi));
router.post("/movies", isAdminApi, wrapAsync(movieController.createMovieApi));
router.put("/movies/:id", isAdminApi, wrapAsync(movieController.updateMovieApi));
router.delete("/movies/:id", isAdminApi, wrapAsync(movieController.deleteMovieApi));

router.get("/theatres", wrapAsync(bookingController.listTheatresApi));
router.post("/theatres", isAdminApi, wrapAsync(adminController.createTheatreApi));
router.put("/theatres/:id", isAdminApi, wrapAsync(adminController.updateTheatreApi));
router.delete("/theatres/:id", isAdminApi, wrapAsync(adminController.deleteTheatreApi));

router.get("/shows", wrapAsync(bookingController.listShowsApi));
router.get("/showtimes", wrapAsync(bookingController.getShowtimesApi));
router.post("/shows", isAdminApi, wrapAsync(adminController.createShowApi));
router.put("/shows/:id", isAdminApi, wrapAsync(adminController.updateShowApi));
router.delete("/shows/:id", isAdminApi, wrapAsync(adminController.deleteShowApi));

router.get("/seats", wrapAsync(bookingController.getBookedSeatsApi));

router.get("/bookings", isLoggedInApi, wrapAsync(bookingController.listUserBookingsApi));
router.get("/bookings/:id", isLoggedInApi, wrapAsync(bookingController.getBookingApi));
router.post("/bookings", isLoggedInApi, wrapAsync(bookingController.createBookingApi));

router.get("/auth/me", userController.getCurrentUserApi);
router.post("/auth/register", wrapAsync(userController.registerApi));
router.post("/auth/login", wrapAsync(userController.loginApi));
router.post("/auth/logout", userController.logoutApi);
router.put("/users/profile", isLoggedInApi, wrapAsync(userController.updateProfileApi));

router.get("/admin/status", adminController.getAdminStatusApi);
router.post("/admin/login", adminController.adminLoginApi);
router.post("/admin/logout", adminController.adminLogoutApi);
router.get("/admin/bookings", isAdminApi, wrapAsync(adminController.listAllBookingsApi));
router.patch("/admin/bookings/:id", isAdminApi, wrapAsync(adminController.updateBookingStatusApi));
router.get("/admin/users", isAdminApi, wrapAsync(adminController.listUsersApi));
router.post("/admin/reset", isAdminApi, wrapAsync(adminController.resetDemoDataApi));

module.exports = router;
