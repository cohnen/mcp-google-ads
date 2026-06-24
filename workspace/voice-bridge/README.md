# Kimaki Voice Bridge Bot

This bot provides a conversational voice interface for Kimaki.

## Setup

1. Copy `.env.example` to `.env`.
2. Fill in your credentials:
   - `DISCORD_TOKEN`: Your Discord bot token.
   - `OPENAI_API_KEY`: Your OpenAI API key (for Whisper and TTS).
3. Install dependencies:
   ```bash
   npm install
   ```

## Running

Start the bot:
```bash
node voice-bridge.js
```

## How to use

1. Join a voice channel in your Discord server.
2. The bot will join you and say hello.
3. Speak normally. The bot will transcribe your audio, process it, and talk back.

## Troubleshooting

- Ensure you have `ffmpeg` installed on your system.
- Check the console logs for any error messages.
