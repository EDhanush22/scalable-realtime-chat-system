const Chat = require("../models/Chat.js");
const User = require("../models/User.js");

const createChat = async (req, res) => {
    const { userId } = req.body; // This is the other person's MongoDB user ID whom the logged-in user wants to chat with.
    // The above is the other person userId

    // Check whether the other user exists
    const user = await User.findById(userId);

    if (!user) {
        res.status(404);
        throw new Error("User not found");
    }

    // Check whether the chat already exists or not
    const existingChat = await Chat.findOne({
        isGroupChat: false,
        participants: {
            $all: [req.user._id, userId],
            $size: 2,
        },
    });

    // If the chat is found then return it.
    if (existingChat) {
        return res.status(200).json(existingChat); // It stops the controller from executing further.Otherwise, the backend might continue and create a duplicate chat
        // 200 means OK the request succeeded, and we are returning an existing chat.
    }

    // If the chat does not exist then create a new chat
    const newChat = await Chat.create({
        participants: [req.user._id, userId],
        isGroupChat: false,
    });

    // Return the newly created chat
    return res.status(201).json(newChat);
};

const getChats = async (req, res) => { // If the logged-in user has no chats, MongoDB's find() method returns an empty array ([]).
    const chats = await Chat.find({
        participants: {
            $in: [req.user._id]
        }
    });

    return res.status(200).json(chats);

}

module.exports = { createChat, getChats };
