const mongoose = require("mongoose");
const { Schema } = mongoose;

const theatreSchema = new Schema({
    slug: {
        type: String,
        unique: true,
        required: true,
        trim: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    location: {
        type: String,
        required: true,
        trim: true
    },
    screens: {
        type: Number,
        required: true,
        min: 1,
        max: 20
    }
});

const Theatre = mongoose.model("Theatre", theatreSchema);
module.exports = Theatre;
