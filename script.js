const API_KEY = 'AIzaSyAwfxLa2sk7Twqv3bNWfyrRIOdbSirlJVM'; 
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite-preview:generateContent?key=${API_KEY}`;

const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const historyList = document.getElementById('history-list');
const burgerBtn = document.getElementById('burger-btn');
const sidebar = document.getElementById('sidebar');

// Открытие меню
burgerBtn.addEventListener('click', () => sidebar.classList.toggle('active'));

function appendMessage(role, text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${role === 'user' ? 'user-msg' : 'ai-msg'}`;
    msgDiv.textContent = text;
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
    return msgDiv;
}

function addToHistory(text) {
    const item = document.createElement('div');
    item.className = 'history-item';
    item.textContent = text;
    item.onclick = () => {
        userInput.value = text;
        sidebar.classList.remove('active');
    };
    historyList.prepend(item);
}

async function getResponse() {
    const prompt = userInput.value.trim();
    if (!prompt) return;

    appendMessage('user', prompt);
    addToHistory(prompt);
    userInput.value = '';

    // Индикатор ожидания
    const tempMsg = appendMessage('ai', 'Gemini Jr думает...');
    tempMsg.classList.add('typing-effect');

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            })
        });

        const data = await response.json();
        chatBox.removeChild(tempMsg); // Убираем индикатор

        if (data.candidates && data.candidates[0].content) {
            const aiText = data.candidates[0].content.parts[0].text;
            const msgDiv = appendMessage('ai', '');
            
            // Эффект печати
            let i = 0;
            function type() {
                if (i < aiText.length) {
                    msgDiv.textContent += aiText.charAt(i);
                    i++;
                    chatBox.scrollTop = chatBox.scrollHeight;
                    setTimeout(type, 15);
                }
            }
            type();
        }
    } catch (error) {
        tempMsg.textContent = "Ошибка связи. Проверь консоль (F12).";
        console.error(error);
    }
}

sendBtn.addEventListener('click', getResponse);
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') getResponse();
});