const mongoose = require("mongoose");
const { Schema } = mongoose;

function slugify(text) {
    return String(text || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

const movieSchema = new Schema({
    slug: {
        type: String,
        unique: true,
        trim: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    genre: [{
        type: String,
        required: true
    }],
    movieUrl: {
        type: String,
        default: ""
    },
    language: {
        type: String,
        required: true,
        trim: true
    },
    duration: {
        type: String,
        required: true,
        trim: true
    },
    releaseDate: {
        type: Date,
        default: Date.now
    },
    rating: {
        type: Number,
        min: 0,
        max: 10,
        default: 0
    },
    cast: [String],
    director: {
        type: String,
        default: ""
    },
    description: {
        type: String,
        default: ""
    },
    status: {
        type: String,
        enum: ["Now Showing", "Coming Soon"],
        default: "Now Showing"
    },
    poster: {
        type: String,
        default: ""
    }
});

movieSchema.pre("save", function () {
    if (!this.slug && this.name) {
        this.slug = slugify(this.name);
    }
});

const Movie = mongoose.model("Movie", movieSchema);
module.exports = Movie;
