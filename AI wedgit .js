(function() {
    // 1. إعداد التصميم (CSS) - ستايل Dark Tech
    const style = document.createElement('style');
    style.innerHTML = `
        :root {
            --primary-dark: #0a192f;
            --secondary-dark: #112240;
            --accent-cyan: #64ffda;
            --text-gray: #8892b0;
            --text-light: #ccd6f6;
            --font-main: 'Inter', 'Segoe UI', sans-serif;
        }

        .nizarios-widget-launcher {
            position: fixed;
            bottom: 20px;
            right: 20px;
            width: 60px;
            height: 60px;
            background: var(--primary-dark);
            border-radius: 50%;
            cursor: pointer;
            box-shadow: 0 4px 20px rgba(0,0,0,0.4);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 99999;
            transition: transform 0.3s ease;
            border: 2px solid var(--accent-cyan);
        }

        .nizarios-widget-launcher:hover { transform: scale(1.1); }

        .nizarios-chat-window {
            position: fixed;
            bottom: 90px;
            right: 20px;
            width: 350px;
            height: 500px;
            background: var(--secondary-dark);
            border-radius: 12px;
            box-shadow: 0 5px 30px rgba(0,0,0,0.5);
            display: none;
            flex-direction: column;
            z-index: 99999;
            font-family: var(--font-main);
            border: 1px solid #233554;
            overflow: hidden;
        }

        .chat-header {
            background: var(--primary-dark);
            padding: 15px;
            color: var(--accent-cyan);
            font-weight: bold;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 1px solid #233554;
        }

        .chat-messages {
            flex: 1;
            padding: 15px;
            overflow-y: auto;
            color: var(--text-light);
            display: flex;
            flex-direction: column;
            gap: 10px;
        }

        .message {
            max-width: 80%;
            padding: 10px 14px;
            border-radius: 10px;
            font-size: 14px;
            line-height: 1.5;
        }

        .user-msg {
            align-self: flex-end;
            background: var(--accent-cyan);
            color: var(--primary-dark);
            font-weight: 500;
        }

        .ai-msg {
            align-self: flex-start;
            background: #233554;
            color: var(--text-light);
            border: 1px solid #303C55;
        }

        .chat-input-area {
            padding: 15px;
            background: var(--primary-dark);
            display: flex;
            gap: 10px;
            border-top: 1px solid #233554;
        }

        .chat-input {
            flex: 1;
            background: var(--secondary-dark);
            border: 1px solid #233554;
            color: var(--text-light);
            padding: 10px;
            border-radius: 6px;
            outline: none;
        }

        .chat-input:focus { border-color: var(--accent-cyan); }

        .send-btn {
            background: transparent;
            color: var(--accent-cyan);
            border: 1px solid var(--accent-cyan);
            padding: 8px 15px;
            border-radius: 6px;
            cursor: pointer;
            transition: all 0.2s;
        }

        .send-btn:hover { background: rgba(100, 255, 218, 0.1); }
        .typing-indicator { font-size: 12px; color: var(--text-gray); margin-left: 10px; display: none;}
    `;
    document.head.appendChild(style);

    // 2. إنشاء عناصر HTML
    const container = document.createElement('div');
    container.innerHTML = `
        <div class="nizarios-widget-launcher" id="launcher-btn">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#64ffda" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
        </div>
        <div class="nizarios-chat-window" id="chat-window">
            <div class="chat-header">
                <span>ComOptima Assistant</span>
                <span style="cursor:pointer;" id="close-btn">✕</span>
            </div>
            <div class="chat-messages" id="messages-area">
                <div class="message ai-msg">مرحباً بك في ComOptima! كيف يمكنني مساعدتك؟</div>
            </div>
            <div class="typing-indicator" id="typing">جاري الكتابة...</div>
            <div class="chat-input-area">
                <input type="text" class="chat-input" id="msg-input" placeholder="اكتب رسالتك..." />
                <button class="send-btn" id="send-btn">➤</button>
            </div>
        </div>
    `;
    document.body.appendChild(container);

    // 3. المنطق (Logic)
    const launcher = document.getElementById('launcher-btn');
    const windowEl = document.getElementById('chat-window');
    const closeBtn = document.getElementById('close-btn');
    const input = document.getElementById('msg-input');
    const sendBtn = document.getElementById('send-btn');
    const messagesArea = document.getElementById('messages-area');
    const typing = document.getElementById('typing');

    launcher.addEventListener('click', () => {
        windowEl.style.display = windowEl.style.display === 'flex' ? 'none' : 'flex';
    });
    closeBtn.addEventListener('click', () => windowEl.style.display = 'none');

    function addMessage(text, sender) {
        const div = document.createElement('div');
        div.classList.add('message', sender === 'user' ? 'user-msg' : 'ai-msg');
        div.textContent = text;
        messagesArea.appendChild(div);
        messagesArea.scrollTop = messagesArea.scrollHeight;
    }

    async function handleSend() {
        const text = input.value.trim();
        if (!text) return;

        addMessage(text, 'user');
        input.value = '';
        typing.style.display = 'block';

        try {
            // هذا هو الرابط الصحيح للسيرفر الذي يعمل عندك
            const response = await fetch('http://127.0.0.1:3000/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text })
            });

            const data = await response.json();
            
            typing.style.display = 'none';
            addMessage(data.reply, 'ai');

      } catch (error) {
        console.error("❌ --- تفاصيل الخطأ (اقرأ هنا) --- ❌");
        
        // التحقق هل المفتاح مقرؤ أصلاً؟
        if (!process.env.GEMINI_API_KEY) {
            console.error("⚠️ السبب: لم يتم العثور على مفتاح API في ملف .env!");
        } else {
            console.error("⚠️ نوع الخطأ:", error.message);
            // طباعة الخطأ كاملاً
            console.error(error); 
        }

        res.status(500).json({ reply: "واجهنا مشكلة في السيرفر الداخلي." });
    }
    }

    sendBtn.addEventListener('click', handleSend);
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSend();
    });


    // في ملف server.js أو router
const { GoogleGenerativeAI } = require("@google/generative-ai");

// استخدم متغيرات البيئة لحماية المفتاح
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-pro" });
app.post('/api/chat', async (req, res) => {
    try {
        const userMessage = req.body.message;

        // يمكنك هنا إضافة "System Instruction" لضبط شخصية المساعد ليكون خبيراً في ComOptima
        const prompt = `أنت مساعد ذكي لموقع ComOptima، شركة تطوير ويب. جاوب باحترافية. سؤال المستخدم: ${userMessage}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        res.json({ reply: text });

    } catch (error) {
        console.error(error);
        res.status(500).json({ reply: "واجهت مشكلة تقنية، حاول لاحقاً." });
    }
});

})();

