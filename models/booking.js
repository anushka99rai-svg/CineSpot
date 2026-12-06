const mongoose = require("mongoose");
const { Schema } = mongoose;

const bookingSchema = new Schema({
    bookingId: {
        type: String,
        required: true,
        unique: true
    },
    user: {
        type: Schema.Types.ObjectId,
        ref: "User"
    },
    userEmail: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },
    userName: {
        type: String,
        required: true,
        trim: true
    },
    movie: {
        type: Schema.Types.ObjectId,
        ref: "Movie"
    },
    movieId: {
        type: String,
        required: true
    },
    movieName: {
        type: String,
        required: true
    },
    theatreId: {
        type: String,
        required: true
    },
    theatreName: {
        type: String,
        required: true
    },
    screen: {
        type: Number,
        required: true
    },
    date: {
        type: String,
        required: true
    },
    time: {
        type: String,
        required: true
    },
    seats: [{
        type: String,
        required: true
    }],
    ticketAmount: {
        type: Number,
        required: true
    },
    fee: {
        type: Number,
        required: true
    },
    total: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ["Confirmed", "Cancelled"],
        default: "Confirmed"
    },
    paymentMethod: {
        type: String,
        default: "UPI"
    },
    showKey: {
        type: String,
        required: true
    },
    sample: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Booking = mongoose.model("Booking", bookingSchema);
module.exports = Booking;
