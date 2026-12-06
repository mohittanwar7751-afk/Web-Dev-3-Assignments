
require("dotenv").config();

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const { connectDB } = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const noteRoutes = require("./routes/noteRoutes");

const {
    authenticateToken,
    authorizeRole
} = require("./middleware/authMiddleware");

const initializeChat = require("./sockets/chat");

const app = express();
const server = http.createServer(app);

// Middleware
app.use(express.json());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/notes", noteRoutes);

// Socket.IO configuration
const io = new Server(server, {
    cors: {
        origin: "*"
    }
});

// Home route
app.get("/", (req, res) => {
    res.json({
        message: "Secure Connect Platform API is running!"
    });
});

// Protected route
app.get("/api/protected", authenticateToken, (req, res) => {
    res.json({
        message: "You accessed a protected route successfully!",
        user: req.user
    });
});

// Admin-only route
app.get(
    "/api/admin",
    authenticateToken,
    authorizeRole("admin"),
    (req, res) => {
        res.json({
            message: "Welcome Admin! You have access."
        });
    }
);

// Initialize chat
initializeChat(io);

// Start server
const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await connectDB();

        server.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();
