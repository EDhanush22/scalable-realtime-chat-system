const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please enter the name field"],
        trim: true,
    },
    email: {
        type: String,
        required: [true, "Please enter the emailId"],
        trim: true,
        lowercase: true,
        unique:true
    },
    password: {
        type: String,
        required: [true, "Please enter the password"],
        minlength: 6
    },
    refreshToken: {
        type: String,
        default: null
    }
}, {
    timestamps: true
})

module.exports = mongoose.model("User", userSchema);