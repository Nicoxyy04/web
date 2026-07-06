require("dotenv").config();

const { Client, GatewayIntentBits } = require("discord.js");
const {
    joinVoiceChannel,
    VoiceConnectionStatus,
    entersState
} = require("@discordjs/voice");

const config = require("./config.json");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildVoiceStates
    ]
});

let connection = null;

async function connectVoice() {
    const guild = client.guilds.cache.get(config.guildId);

    if (!guild) return;

    const channel = guild.channels.cache.get(config.voiceChannelId);

    if (!channel) return;

    connection = joinVoiceChannel({
        channelId: channel.id,
        guildId: guild.id,
        adapterCreator: guild.voiceAdapterCreator,
        selfDeaf: false,
        selfMute: false
    });

    connection.on(VoiceConnectionStatus.Disconnected, async () => {
        try {
            await entersState(connection, VoiceConnectionStatus.Connecting, 5000);
        } catch {
            connectVoice();
        }
    });

    console.log("Bot berhasil masuk voice channel.");
}

client.once("ready", () => {
    console.log(`${client.user.tag} aktif.`);
    connectVoice();
});

client.on("voiceStateUpdate", () => {
    if (!connection) {
        connectVoice();
    }
});

client.login(process.env.TOKEN);