const bcrypt = require("bcryptjs");
const User = require("../models/User.js");
const jwt = require("jsonwebtoken");

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check whether the name or email or password is empty
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // Checking whether the password is less then 6 characters
        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be atleast 6 characters"
            })
        }

        // Check the email is present in the database
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                message: "Email is already registerd, Please enter a new mail"
            });
        }

        // Hashing the password
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: name,
            email: email,
            password: hashedPassword
        })

        res.status(201).json({
            message: "User registered successfully",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({
            message: "Server error"
        });
    }
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        };

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Comparing the passwords
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Creating the accessToken
        const accessToken = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "15m" }
        );

        // Creating the refreshToken
        const refreshToken = jwt.sign(
            { id: user._id },
            process.env.JWT_REFRESH_SECRET,
            { expiresIn: "7d" }
        );

        user.refreshToken = refreshToken;
        await user.save();

        return res.status(200).json({
            message: "Login successful",
            accessToken,
            refreshToken,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error(error.message);
        return res.status(500).json({
            message: "Server error"
        });
    }
}

const logout = async (req, res) => {
    try {
        // Get the refreshToken
        const { refreshToken } = req.body;

        // Verify the refresh token
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

        // Get the userId
        const userId = decoded.id;

        // Find the user in the database
        const user = await User.findById(userId);

        if (!user) {
            return res.status(401).json({
                message: "Invalid refresh token"
            });
        }

        // Check whether the refreshToken matches the saved in mongoDB
        if (refreshToken !== user.refreshToken) {
            return res.status(401).json({
                message: "Invalid token"
            });
        };

        user.refreshToken = null;
        await user.save();

        return res.status(200).json({
            message: "Logout successful"
        });
    } catch (error) {
        console.error(error.message);

        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError" ||
            error.name === "NotBeforeError"
        ) {
            return res.status(401).json({
                message: "Invalid or expired refresh token"
            });
        }

        return res.status(500).json({
            message: "Server error"
        });
    }
}

const refreshToken = async (req, res) => {
    try {
        // Get the refreshToken from the body
        const { refreshToken } = req.body; // It is same as const refreshToken = req.body.refreshToken

        // Verify the token and store the payload info in decoded variable
        const decoded = jwt.verify(
            refreshToken,
            process.env.JWT_REFRESH_SECRET
        );

        // Get the userId from the decoded which contains payload
        const userId = decoded.id;

        // Find the user in the database
        const user = await User.findById(userId);
        if (!user) {
            return res.status(401).json({
                message: "Invalid refresh token"
            });
        }

        // Compare the refresh token with the token in the mongoDB
        if (user.refreshToken !== refreshToken) { // user.refreshToken is from database, refrehToken is the token received from the client
            return res.status(401).json({
                message: "Invalid refresh token"
            })
        }

        // Generate the new access token
        const accessToken = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "15m" }
        );

        // Return the token
        return res.status(200).json({
            message: "Token refreshed successfully",
            accessToken
        });
    } catch (error) {
        console.error(error.message);

        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError" ||
            error.name === "NotBeforeError"
        ) {
            return res.status(401).json({
                message: "Invalid or expired refresh token"
            });
        }

        return res.status(500).json({
            message: "Server error"
        });
    }
}

const getMe = async (req, res) => {
    return res.status(200).json(req.user);
};

module.exports = { registerUser, loginUser, logout, refreshToken, getMe }