const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

const userRoomMap = {};

io.on('connection', (socket) => {
    console.log('User connected: ' + socket.id);

    // 🔐 1. කේතය බලන කොටස
    socket.on('check_secret_code', (data) => {
        console.log(`\n📢 [NEW LOGIN] User: ${data.username} | Secret Code: ${data.room}`);
        
        if (data.room && data.room.trim() !== "") {
            socket.join(data.room);
            userRoomMap[socket.id] = { username: data.username, room: data.room };
            socket.emit('code_validation_result', { success: true });
            socket.to(data.room).emit('room_notification', `${data.username} connected securely`);
        } else {
            socket.emit('code_validation_result', { success: false });
        }
    });

    // 💬 2. මැසේජ් එකක් ආවම ඒ රූම් එකේ ඉන්න අයට විතරක් යැවීම (සහ හොස්ට්ට හොරෙන් පෙන්වීම)
    socket.on('send_secret_message', (data) => {
        
        // 🔥 මෙන්න යාළුවෝ ටයිප් කරන මැසේජ් ලයිව් බලාගන්න තැන:
        console.log(`💬 [CHAT] Room: ${data.room} | User: ${data.username} -> "${data.text}"`);

        socket.to(data.room).emit('receive_secret_message', {
            text: data.text,
            username: data.username
        });
    });

    // 🏃‍♂️ 3. කෙනෙක් අයින් වුණාම
    socket.on('disconnect', () => {
        const userData = userRoomMap[socket.id];
        if (userData) {
            console.log(`\n🏃‍♂️ [USER LEFT] User: ${userData.username} left Room: ${userData.room}`);
            socket.to(userData.room).emit('room_notification', `${userData.username} left the secure room`);
            delete userRoomMap[socket.id];
        }
    });
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
});