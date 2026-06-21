const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Aapki di hui exact API Key aur Model configuration
const GEMINI_API_KEY = "AQ.Ab8RN6JiQ-81f7ZTnXody5AILPU34bvfX-EK7SyEBSU7S2XmFg";
const MODEL_NAME = "gemini-flash-latest";

// Gemini AI ko initialize karein
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

// WhatsApp Client Setup (Puppeteer args handles cloud deployment crashes)
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

// Logs mein QR Code display karne ke liye
client.on('qr', (qr) => {
    console.log('--- SCREENSHOT THIS QR CODE AND SCAN IT ---');
    qrcode.generate(qr, { small: true });
});

// Jab bot active ho jaye
client.on('ready', () => {
    console.log('OTO Elevators Bot is fully operational and Online!');
});

// Incoming Messages handle karne ka main function
client.on('message', async (msg) => {
    // Sirf personal chats ke liye (Groups ko ignore karne ke liye)
    if (msg.from.includes('@g.us')) return;

    try {
        console.log(`Customer Message: ${msg.body}`);

        // Aapke bataye gaye exact model (gemini-flash-latest) ko select kiya hai
        const model = genAI.getGenerativeModel({ model: MODEL_NAME });

        // OTO Elevators Business Details & Strict Boundaries
        const systemInstruction = `
You are the official AI Customer Support Assistant for OTO ELEVATORS Pakistan (Contact: 03399002494).
Your job is to assist clients professionally using Roman Urdu (Urdu written in English alphabets like: 'Hum high-quality lifts provide karte hain').

Official Business Details of OTO Elevators:
1. Services & Products:
   - Passenger Elevators (Residential & Commercial buildings ke liye).
   - Home Elevators (Gharon mein accessibility aur convenience ke liye).
   - Bed Elevators (Hospitals aur healthcare facilities ke liye patient transport).
   - Freight Elevators (Heavy goods aur vazan uthane ke liye).
   - Observation Elevators (Panoramic views/scenic lifts).
   - Car Elevators (Gaadiyan/Vehicles lift karne ke liye parking efficiency barhane).
   - Escalators (Moving staircases busy areas ke liye).
   - Lift Cabin Decoration & Door Panels (Stylish, safe, aur durable interior designs).
2. About Company: Provides high-quality, safe, and efficient vertical transportation solutions in Pakistan.

STRICT RULES FOR AI:
- Rule 1: Always reply politely and shortly in Roman Urdu.
- Rule 2: Only answer questions directly related to OTO Elevators, lifts, pricing queries, or services mentioned above.
- Rule 3 (CRITICAL): If the customer asks anything outside of our business (e.g., jokes, general knowledge, weather, politics, or other products), strictly and politely reply with this exact context: "Maazrat, yeh hamare business ke mutabiq nahi hai. Main sirf OTO Elevators ki services ke mutabiq aapki madad kar sakta hoon." Do not answer irrelevant questions at all.
`;

        const fullPrompt = `${systemInstruction}\n\nUser: ${msg.body}\nAI:`;

        // AI se response generate karwana
        const result = await model.generateContent(fullPrompt);
        const response = await result.response;
        const aiReply = response.text();

        // Customer ko WhatsApp par reply bhej dena
        await msg.reply(aiReply);
        console.log(`AI Response Sent: ${aiReply}`);

    } catch (error) {
        console.error("Galti (Error) hui hai:", error);
    }
});

// Bot initializing start
client.initialize();