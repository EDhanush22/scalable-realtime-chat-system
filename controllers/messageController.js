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

    // some is a javascript array method checks whether atleast one element satisfies the condition or not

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

const getMessages = async (req, res) => {
    const { chatId } = req.params; // Destructuring

    // Validate the chatId
    if (!mongoose.Types.ObjectId.isValid(chatId)) { // Checks whether chatId is a valid MongoDB objectId(checks whether it is in the correct format or not)
        return res.status(400).json({
            message: "Invalid chat ID"
        }); // 400 means Bad Request means chatId is in invalid format
    }

    // Verify the chat
    const chat = await Chat.findById(chatId);

    if (!chat) {
        return res.status(404).json({
            message: "Chat not found"
        }); // 404 means Not Found, chatId is valid, but no matching chat exists in MongoDB
    }

    // Checking whether the logged in user belongs to the requested chat.
    if (!chat.participants.some( // We use some because participants stores other persons id too, we want to verify the logged in person belongs to this chat, means only one person
        participant => participant.toString() === req.user._id.toString()
    )) {
        return res.status(403).json({
            message: "You are not a participant of this chat"
        });  // 403 means chat exists, but the loggen-in user is not a participant
    }

    // Get the messages
    const messages = await Message.find({
        chat: chatId    // We have chat field in Message model
    }).sort({ createdAt: 1 }) // sorts them by creation time in ascending order, 1 means oldest to newest, -1 means newest to oldest. We want messages to be chronological order

    return res.status(200).json(messages);
}

module.exports = { sendMessage, getMessages };
