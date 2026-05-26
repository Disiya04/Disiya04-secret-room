const socket = io();

let currentUsername = "";
let currentRoomCode = "";

const loginScreen = document.getElementById('loginScreen');
const chatScreen = document.getElementById('chatScreen');
const chatBox = document.getElementById('chatBox');
const msgInput = document.getElementById('msgInput');
const usernameInput = document.getElementById('usernameInput');
const roomInput = document.getElementById('roomInput');
const roomTitle = document.getElementById('roomTitle');

// 1. Connect බටන් එක එබුවම
function joinChat() {
    const name = usernameInput.value.trim();
    const room = roomInput.value.trim();

    if (!name || !room) {
        alert("Please enter both Name and Secret Room Code!");
        return;
    }

    currentUsername = name;
    currentRoomCode = room;

    // සර්වර් එකට කේතය යවනවා චෙක් කරන්න කියලා
    socket.emit('check_secret_code', { 
        username: currentUsername, 
        room: currentRoomCode 
    });
}

// 2. සර්වර් එකෙන් එන පිළිතුර බලාගෙන ඉඳලා ක්‍රියාත්මක වන කොටස
socket.on('code_validation_result', (data) => {
    if (data.success === true) {
        // කෝඩ් එක හරියටම හරි නම් විතරක් ලොගින් එක වහලා චැට් එක පෙන්වනවා 😍
        loginScreen.style.display = 'none';
        chatScreen.style.display = 'flex';
        roomTitle.innerText = `Secret Room: ${currentRoomCode}`;
        
        chatBox.innerHTML = `<div class="message system-msg">🔒 Secure Room Loaded. Start chatting safely!</div>`;
    } else {
        // කෝඩ් එක වැරදි නම් ඇතුලට යන්න දෙන්නේ නැහැ
        alert("❌ Access Denied: Invalid Secret Code!");
        roomInput.value = ""; // ගහපු වැරදි කෝඩ් එක clear කරනවා
    }
});

function checkLoginEnter(event) {
    if (event.key === 'Enter') joinChat();
}

// 3. යාළුවා එවපු මැසේජ් එකක් ලැබීම
socket.on('receive_secret_message', (data) => {
    appendMessage(data.text, 'other-msg', data.username);
});

// 4. සිස්ටම් නොටිෆිකේෂන් ලැබීම
socket.on('room_notification', (text) => {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message system-msg';
    msgDiv.innerText = text;
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
});

// 5. මැසේජ් එකක් යැවීම
function sendMessage() {
    const text = msgInput.value.trim();
    if (text) {
        appendMessage(text, 'my-msg', '');
        
        socket.emit('send_secret_message', {
            room: currentRoomCode,
            text: text,
            username: currentUsername
        });
        
        msgInput.value = '';
    }
}

function checkEnter(event) {
    if (event.key === 'Enter') sendMessage();
}

function appendMessage(text, className, senderName) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${className}`;
    
    if (className === 'other-msg' && senderName) {
        const nameTag = document.createElement('span');
        nameTag.className = 'username-tag';
        nameTag.innerText = senderName;
        msgDiv.appendChild(nameTag);
    }
    
    const textNode = document.createTextNode(text);
    msgDiv.appendChild(textNode);
    
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}