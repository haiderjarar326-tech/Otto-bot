const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

console.log("Bot starting process... Please wait.");

// 1. WhatsApp Client ka mukammal setup Render server ke liye
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--no-zygote',
            '--single-process'
        ],
        // Ye line Render par Chrome ko dhoondhne mein madad karegi
        executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || '/usr/bin/google-chrome',
    }
});

// 2. QR Code generate karne ka event (Jab bot login ke liye tayar ho)
client.on('qr', (qr) => {
    console.log('\n==================================================');
    console.log('👉 SCAN THIS QR CODE WITH YOUR WHATSAPP TO CONNECT 👈');
    console.log('==================================================\n');
    qrcode.generate(qr, { small: true });
});

// 3. Jab WhatsApp kamyabi se connect ho jaye (Ready Event)
client.on('ready', () => {
    console.log('\n==================================================');
    console.log('🎉 SUCCESS: WhatsApp Bot is Ready and Connected! 🎉');
    console.log('==================================================\n');
});

// 4. Authenticated hone par message
client.on('authenticated', () => {
    console.log('Authentication successful! Loading sessions...');
});

// 5. Agar auth fail ho jaye to error log
client.on('auth_failure', (msg) => {
    console.error('Authentication failure, resetting session...', msg);
});

// 6. Jab bot disconnect ho jaye
client.on('disconnected', (reason) => {
    console.log('Client was logged out or disconnected:', reason);
});

// 7. Message receiving aur auto-reply ka mukammal system
client.on('message', async (msg) => {
    // User ke message ko lowercase (choti ABC) mein convert karna taake matching aasan ho
    const userMessage = msg.body.toLowerCase().trim();

    console.log(`Received message from ${msg.from}: ${msg.body}`);

    // Basic Greetings
    if (userMessage === 'hello' || userMessage === 'hi' || userMessage === 'assalam o alaikum' || userMessage === 'aoa') {
        await msg.reply('Walaikum Assalam / Hello! Main aapka automated WhatsApp Bot hoon. Main Render par successfully chal raha hoon. Main aapki kya madad kar sakta hoon?');
    }
    
    // Help Command
    else if (userMessage === '!help' || userMessage === 'help' || userMessage === 'menu') {
        const menuText = `*🤖 AVAILABLE COMMANDS 🤖*\n\n` +
                         `1. *Hi / Hello* - Bot se baat shuru karne ke liye.\n` +
                         `2. *Info* - Bot aur server ki details check karne ke liye.\n` +
                         `3. *Status* - Yeh dekhne ke liye ke bot active hai ya nahi.\n\n` +
                         `Aap inme se koi bhi shabd likh kar bhej sakte hain!`;
        await msg.reply(menuText);
    }
    
    // Bot Info
    else if (userMessage === 'info') {
        await msg.reply('ℹ️ *Bot Information*:\n• Engine: whatsapp-web.js\n• Platform: Render Cloud\n• Environment: Node.js Linux');
    }
    
    // Status Check
    else if (userMessage === 'status') {
        await msg.reply('🟢 *Status*: Bot bilkul theek kaam kar raha hai aur online hai!');
    }
});

// 8. Bot ko completely start/initialize karna
client.initialize();
