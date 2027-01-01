const mongoose = require("mongoose");
const Message = require("../models/Message.js");
const Chat = require("../models/Chat.js");

const sendMessage = async (req, res) => {
    // Get the chatId and the content from the body
    const { chatId, content } = req.body; // chatId Identifies the conversation where the message should be stored
    // content Contains the actual message text

    // Checking whether the given chatId is valid or not
    if (!mongoose.Types.ObjectId.isValid(chatId)) {
        return res.status(400).json({
            message: "Invalid chat ID",
        });
    }

    // Get the chat
    const chat = await Chat.findById(chatId);

    // Check whether the chat exists or not
    if (!chat) {
        return res.status(404).json({
            message: "Chat not found",
        });
    }

    // We must also verify that the logged-in-user belongs to that chat
    if (
        !chat.participants.some(
            (participant) => participant.toString() === req.user._id.toString(),
        )
    ) {
        return res.status(403).json({
            message: "You are not a participant of this chat",
        });
    }

    const message = await Message.create({
        // _id, createdAt, updatedAt is automatically created
        chat: chatId,
        sender: req.user._id,
        content: content,
    });

    chat.latestMessage = message._id; // As the chat schema contains the latestMessage we have to store the latestMessage Id
    await chat.save();

    return res.status(201).json(message);
};

module.exports = { sendMessage };
