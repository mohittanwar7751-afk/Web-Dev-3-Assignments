
function initializeChat(io) {
    io.on("connection", (socket) => {
        console.log("User connected:", socket.id);

        socket.on("joinRoom", async (room) => {
            await socket.join(room);

            console.log(socket.id, "joined room:", room);

            socket.emit("joinedRoom", room);
        });

        socket.on("sendMessage", (data) => {
            const message = {
                sender: data.sender,
                text: data.text,
                timestamp: new Date()
            };

            console.log("Message received:", message);

            io.to(data.room).emit("receiveMessage", message);
        });

        socket.on("disconnect", () => {
            console.log("User disconnected:", socket.id);
        });
    });
}

module.exports = initializeChat;
