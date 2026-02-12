const authRoutes = require('./routes/authRoutes.js')
const socketHandler = require('./socket/socketHandler.js')
const roomRoutes = require('./routes/roomRoutes.js')
const messageRoutes = require('./routes/messageRoutes.js')
const jwt = require("jsonwebtoken");

const dbConnection = require('./config/db')
const dotenv = require('dotenv');
const cors = require("cors");
const express = require('express');
const http = require("http");
const { Server } = require("socket.io");
const PORT = process.env.PORT || 3000;

dotenv.config();

const app = express();
app.use(cors({
    origin: "http://localhost:3001",
    credentials: true
}));
app.use(express.json());

dbConnection();

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/rooms", roomRoutes);
app.use("/api/v1/messages", messageRoutes);

const server = http.createServer(app);

const ioServer = new Server(server, {
    cors: {
        origin: "http://localhost:3001",
        methods: ["GET", "POST"],
        credentials: true
    }
});

ioServer.use((socket, next) => {
    console.log("Incoming socket auth:", socket.handshake.auth);
    next();
});

ioServer.use((socket, next) => {
    const token = socket.handshake.auth.token;
    
    if (!token) {
        return next(new Error("Unauthorized"));
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        socket.user = decoded;
        next();
    } catch (err) {
        next(new Error("Unauthorized"));
    }
});

ioServer.on('connection', (socket) => {
    const username = socket.user.username;
    socket.join(`user:${username}`);
    console.log("User connected");
    socketHandler(socket, ioServer);
});

server.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}/`);
});