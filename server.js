require('dotenv').config(); // تحميل متغيرات البيئة
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
const port = process.env.PORT || 3000;

// 1. إعدادات الحماية (CORS)
app.use(cors({
    origin: '*', // السماح للجميع حالياً (لأغراض التطوير)
    methods: ['POST', 'GET'],
    allowedHeaders: ['Content-Type']
}));

// للسماح بقراءة بيانات JSON القادمة من الفرونت إند
app.use(express.json());

// 2. إعداد Gemini
// ملاحظة: تأكد من وجود المفتاح في ملف .env
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// 3. المسار الرئيسي (API Endpoint)
app.post('/api/chat', async (req, res) => {
    try {
        const { message } = req.body;

        // التحقق من وصول الرسالة
        if (!message) {
            return res.status(400).json({ reply: "الرجاء إرسال رسالة نصية." });
        }

        // --- هندسة الأوامر (Prompt Engineering) ---
        const systemInstruction = `
            أنت مساعد ذكي ومحترف لموقع "ComOptima"، وهي شركة متخصصة في حلول الويب والبرمجة.
            - تحدث بلهجة ودودة ومهنية.
            - لغتك الأساسية هي العربية.
            - لا تجب عن أسئلة سياسية أو دينية.
            - حاول أن تكون إجاباتك مختصرة ومفيدة.
            
            سؤال العميل هو: ${message}
        `;

        // إرسال الطلب إلى Gemini
        const result = await model.generateContent(systemInstruction);
        const response = await result.response;
        const text = response.text();

        // إرسال الرد إلى الفرونت إند
        res.json({ reply: text });

    } catch (error) {
        console.error("خطأ في الاتصال مع Gemini:", error);
        res.status(500).json({ reply: "واجهنا مشكلة تقنية بسيطة، الرجاء المحاولة لاحقاً." });
    }
});

// تشغيل السيرفر (يجب أن يكون هذا آخر جزء في الكود)
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});