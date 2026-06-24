require('dotenv').config();
const { Client, GatewayIntentBits, VoiceState } = require('discord.js');
const { joinVoiceChannel, createAudioPlayer, createAudioResource, VoiceConnectionStatus, EndBehaviorType, AudioPlayerStatus } = require('@discordjs/voice');
const { OpenAI } = require('openai');
const fs = require('fs');
const { pipeline, Readable } = require('stream');
const prism = require('prism-media');
const ffmpeg = require('ffmpeg-static');
const path = require('path');

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
});

const player = createAudioPlayer();

async function playTTS(text, connection) {
    console.log(`Generating TTS for: "${text}"`);
    try {
        const mp3 = await openai.audio.speech.create({
            model: "tts-1",
            voice: "alloy",
            input: text,
        });

        const buffer = Buffer.from(await mp3.arrayBuffer());
        const tempFile = path.join(__dirname, `reply-${Date.now()}.mp3`);
        fs.writeFileSync(tempFile, buffer);

        const resource = createAudioResource(tempFile);
        connection.subscribe(player);
        player.play(resource);

        player.on(AudioPlayerStatus.Idle, () => {
            if (fs.existsSync(tempFile)) fs.unlinkSync(tempFile);
        });
    } catch (error) {
        console.error('TTS Error:', error);
    }
}

client.on('ready', () => {
    console.log(`Voice Bridge Bot logged in as ${client.user.tag}`);
});

client.on('voiceStateUpdate', (oldState, newState) => {
    if (!oldState.channelId && newState.channelId && !newState.member.user.bot) {
        const channel = newState.channel;
        console.log(`User ${newState.member.user.tag} joined voice channel: ${channel.name}`);

        const connection = joinVoiceChannel({
            channelId: channel.id,
            guildId: channel.guild.id,
            adapterCreator: channel.guild.voiceAdapterCreator,
            selfDeaf: false,
        });

        connection.on(VoiceConnectionStatus.Ready, () => {
            console.log('Voice connection ready!');
            
            // Welcome message
            playTTS("Hello Jairo, I'm listening. How can I help you today?", connection);

            const receiver = connection.receiver;

            receiver.speaking.on('start', (userId) => {
                if (player.state.status === AudioPlayerStatus.Playing) return; // Don't interrupt myself

                console.log(`User ${userId} started speaking`);
                const audioStream = receiver.subscribe(userId, {
                    end: {
                        behavior: EndBehaviorType.AfterSilence,
                        duration: 1500,
                    },
                });

                // Convert Opus to WAV for Whisper
                const opusDecoder = new prism.opus.Decoder({ frameSize: 960, channels: 2, rate: 48000 });
                const audioFile = path.join(__dirname, `input-${userId}-${Date.now()}.wav`);
                const writer = fs.createWriteStream(audioFile);

                pipeline(audioStream, opusDecoder, writer, async (err) => {
                    if (err) {
                        console.error('Audio processing error:', err);
                        return;
                    }

                    console.log('Audio recorded, transcribing...');
                    try {
                        const transcription = await openai.audio.transcriptions.create({
                            file: fs.createReadStream(audioFile),
                            model: 'whisper-1',
                        });

                        const text = transcription.text.trim();
                        if (text.length < 2) return;

                        console.log(`User said: "${text}"`);
                        
                        // TODO: Integrate with Kimaki API to get real response
                        // For now, let's simulate a conversational response
                        const response = `I heard you say: ${text}. I'm processing your request.`;
                        
                        await playTTS(response, connection);
                        
                        fs.unlinkSync(audioFile); 
                    } catch (error) {
                        console.error('Transcription error:', error);
                    }
                });
            });
        });
    }
});

client.login(process.env.DISCORD_TOKEN);
