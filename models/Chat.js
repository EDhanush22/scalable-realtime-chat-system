const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema({
    participants: [
        {
            type: mongoose.Schema.Types.ObjectId, // mongoose.Schema.Types.ObjectId specifies that the field stores a MongoDB ObjectId, which is commonly used as the unique identifier (_id) of a document.
            ref: "User"
        }
    ],
    isGroupChat: {
        type: Boolean,
        default: false
    },
    groupName: {
        type: String,
        trim: true
    },
    latestMessage: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Message"
    }
}, {
    timestamps: true
});

const Chat = mongoose.model("Chat", chatSchema);

module.exports = Chat;