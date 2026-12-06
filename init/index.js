const mongoose = require("mongoose");
const Movie = require("../models/movies.js");
const Theatre = require("../models/theatre.js");
const Show = require("../models/show.js");
const User = require("../models/user.js");
const Booking = require("../models/booking.js");
const seedData = require("./data.js");
const { hashPassword } = require("../utils/auth.js");

const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/cinespot";

async function seedDatabase() {
    await Promise.all([
        Movie.deleteMany({}),
        Theatre.deleteMany({}),
        Show.deleteMany({}),
        User.deleteMany({}),
        Booking.deleteMany({})
    ]);

    const movies = await Movie.insertMany(seedData.movie);
    const theatres = await Theatre.insertMany(seedData.theatres);
    const users = await User.insertMany(seedData.getSeedUsers(hashPassword));

    const movieBySlug = new Map(movies.map((m) => [m.slug, m]));
    const theatreBySlug = new Map(theatres.map((t) => [t.slug, t]));
    const userByEmail = new Map(users.map((u) => [u.email, u]));

    const showDocs = seedData.getSeedShows().map((s) => {
        const mv = movieBySlug.get(s.movieId);
        const th = theatreBySlug.get(s.theatreId);
        return {
            ...s,
            movie: mv ? mv._id : undefined,
            theatre: th ? th._id : undefined
        };
    });
    await Show.insertMany(showDocs);

    const bookingDocs = seedData.getSeedBookings().map((b) => {
        const mv = movieBySlug.get(b.movieId);
        const u = userByEmail.get(b.userEmail);
        return {
            ...b,
            movie: mv ? mv._id : undefined,
            user: u ? u._id : undefined
        };
    });
    await Booking.insertMany(bookingDocs);
}

async function runSeed() {
    await mongoose.connect(MONGO_URL);
    console.log("Connection successful");
    await seedDatabase();
    console.log("Data added successfully");
    await mongoose.connection.close();
}

if (require.main === module) {
    runSeed().catch((err) => {
        console.log(err);
        process.exit(1);
    });
}

module.exports = { seedDatabase };
