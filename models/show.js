const mongoose = require("mongoose");
const { Schema } = mongoose;

const showSchema = new Schema({
    movie: {
        type: Schema.Types.ObjectId,
        ref: "Movie"
    },
    movieId: {
        type: String,
        required: true
    },
    theatre: {
        type: Schema.Types.ObjectId,
        ref: "Theatre"
    },
    theatreId: {
        type: String,
        required: true
    },
    screen: {
        type: Number,
        required: true,
        min: 1
    },
    date: {
        type: String,
        required: true
    },
    time: {
        type: String,
        required: true
    },
    prices: {
        premium: { type: Number, default: 300 },
        standard: { type: Number, default: 220 },
        economy: { type: Number, default: 150 }
    }
});

const Show = mongoose.model("Show", showSchema);
module.exports = Show;
