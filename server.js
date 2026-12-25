const dotenv = require("dotenv");

dotenv.config();

const http = require("http");
const connectDB = require("./config/db.js");
const app = require("./app.js");

const PORT = process.env.PORT || 5000;

// app.listen() internally creates an HTTP server using http.createServer(app) and starts listening on the specified port.
// Creating an HTTP server explicitly instead of using app.listen()
// because we need access to the HTTP server instance to integrate Socket.IO later.
// Express handles REST API requests, while Socket.IO will handle real-time communication.
const server = http.createServer(app);

// Start server
const startServer = async () => {
    try {
        await connectDB();

        server.listen(PORT, () => {
            console.log(`Server is running on PORT: ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error.message);
        process.exit(1);
    }
};

startServer();


