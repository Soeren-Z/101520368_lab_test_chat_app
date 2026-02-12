const GroupMessage = require('../models/GroupMessage.js');
const PrivateMessage = require('../models/PrivateMessage.js');
const ROOMS = require('../config/rooms.js');

module.exports = function (socket, io) {
    socket.on("join_room", room => {
        if (!ROOMS.includes(room)) {
            return;
        }
        socket.join(room);
    });

    socket.on("leave_room", room => {
        socket.leave(room);
    });

    socket.on("send_message", async (data) => {
        await GroupMessage.create(data);

        io.to(data.room).emit("receive_message", data);
    });

    socket.on("typing", (data) => {
        socket.to(data.room).emit("typing", data.username );
    });

    socket.on("private_message", async (data) => {

        const messageData = {
            from_user: socket.user.username,
            to_user: data.to_user,
            message: data.message
        };

        await PrivateMessage.create(messageData);

        io.to(`user:${data.to_user}`).emit("receive_private_message", messageData);

        socket.emit("receive_private_message", messageData);
    });
}