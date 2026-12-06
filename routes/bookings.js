const express = require("express");
const router = express.Router();
const { isLoggedIn } = require("../middleware.js");
const bookingController = require("../controllers/bookings.js");

router.get("/show-selection", isLoggedIn, bookingController.renderShowSelection);
router.get("/seats", isLoggedIn, bookingController.renderSeats);
router.get("/payment", isLoggedIn, bookingController.renderPayment);
router.get("/ticket", isLoggedIn, bookingController.renderTicket);
router.get("/bookings", isLoggedIn, bookingController.renderBookings);

module.exports = router;
