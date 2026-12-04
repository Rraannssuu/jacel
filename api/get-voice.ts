export const config = {
  runtime: 'edge',
};

export default async function handler() {
  const token = process.env.DISCORD_BOT_TOKEN;
  const channelId = process.env.DISCORD_VOICE_CHANNEL_ID;

  // 1. Check if environment variables are detected
  if (!token || !channelId) {
    return new Response(
      JSON.stringify({
        reason: 'Missing environment variables in Vercel',
        hasToken: Boolean(token),
        hasChannelId: Boolean(channelId),
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    // 2. Fetch from Discord
    const res = await fetch(
      `https://discord.com/api/v10/channels/${channelId}/messages?limit=10`,
      {
        headers: {
          Authorization: `Bot ${token}`,
        },
      }
    );

    // 3. Check for Discord API errors (401, 403, 404)
    if (!res.ok) {
      const errText = await res.text();
      return new Response(
        JSON.stringify({
          reason: 'Discord API Error',
          status: res.status,
          details: errText,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const messages = await res.json();

    // 4. Look for an audio attachment
    const messageWithAudio = messages.find((m: any) =>
      m.attachments?.some((att: any) =>
        att.content_type?.startsWith('audio/') ||
        /\.(mp3|m4a|wav|ogg|aac|webm)(\?.*)?$/i.test(att.filename || att.url)
      )
    );

    if (messageWithAudio) {
      const attachment = messageWithAudio.attachments.find((att: any) =>
        att.content_type?.startsWith('audio/') ||
        /\.(mp3|m4a|wav|ogg|aac|webm)(\?.*)?$/i.test(att.filename || att.url)
      );

      return new Response(
        JSON.stringify({
          audioUrl: attachment.url,
          timestamp: messageWithAudio.timestamp,
          source: 'discord',
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
          },
        }
      );
    }

    // 5. Channel has messages, but none with audio
    return new Response(
      JSON.stringify({
        reason: 'No audio file found in channel',
        messagesCount: messages.length,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        reason: 'Server Exception',
        message: err.message,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }
}