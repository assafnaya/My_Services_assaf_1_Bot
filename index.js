const { Client, GatewayIntentBits, Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');
const express = require('express'); 
const mongoose = require('mongoose'); 

// خادم الويب لمنصة Render
const app = express();
app.get('/', (req, res) => res.send('Anoshty Bot is Online!'));
app.listen(3000); 

const client = new Client({ 
 intents: [
    GatewayIntentBits.Guilds,          // وصول بيانات السيرفرات [cite: 4]
    GatewayIntentBits.GuildMessages,  // الرسائل بداخل السيرفر [cite: 4]
    GatewayIntentBits.MessageContent, // الوصول لمحتوى الرسائل [cite: 6]
 ],
});

// الربط بقاعدة بيانات MongoDB
mongoose.connect('ضع_رابط_اتصال_mongodb_هنا')
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err));

client.commands = new Collection(); // تخزين الأوامر 

// قراءة ملفات الأوامر من مجلد commands 
const commandFiles = fs.readdirSync(path.join(__dirname, 'commands')).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
    const command = require(`./commands/${file}`); 
    client.commands.set(command.name, command);   
}

client.once('ready', () => {
    console.log(`Bot is ready: ${client.user.tag}`); 
});

client.on('messageCreate', message => {
    if (!message.content.startsWith('!') || message.author.bot) return; 

    const args = message.content.slice(1).split(/ +/);
    const commandName = args.shift().toLowerCase();  

    const command = client.commands.get(commandName) || client.commands.find(cmd => cmd.alliases && cmd.alliases.includes(commandName)); 

    if (!command) return; 

    try {
        command.execute(message, args);
    } catch (error) {
        console.error(error);
        message.reply('حصل خطأ في تنفيذ هذا الأمر');
    }
});

// التوكن الذي قدمته
client.login('8250002521:AAFVBgBzr0uf8TtgmDDQ7vL7V1AwncRBoaI');