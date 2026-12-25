const jwt = require("jsonwebtoken");
const User = require("../models/User.js");

const protect = async (req, res, next) => {
    try {
        // 1. Read the Authorization header
        const authHeader = req.headers.authorization;

        // 2. Check the header exists and starts with "Bearer "
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Not authorized, no token"
            });
        }

        // 3. Get the token part (the header looks like "Bearer eyJhbG...")
        const token = authHeader.split(" ")[1];

        // 4. Verify the token (throws an error if fake or expired)
        const decoded = jwt.verify(token, process.env.JWT_SECRET); // Contians the payload stored inside the token, and we store the payload in decoded

        // 5. Find the user, without the password
        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            return res.status(401).json({
                message: "Not authorized, user not found"
            });
        }

        // 6. Attach the user to the request, then move on
        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({
            message: "Not authorized, invalid token"
        });
    }
};

module.exports = { protect };