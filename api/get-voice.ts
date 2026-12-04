export const config = {
  runtime: 'edge',
};

export default async function handler() {
  const token = process.env.DISCORD_BOT_TOKEN;
  const channelId = process.env.DISCORD_VOICE_CHANNEL_ID;

  if (!token || !channelId) {
    return new Response(
      JSON.stringify({ audioUrl: '/audio/mood-drained.mp3', source: 'fallback' }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  try {
    // Look up the last 10 messages in #to-ja
    const res = await fetch(
      `https://discord.com/api/v10/channels/${channelId}/messages?limit=10`,
      {
        headers: {
          Authorization: `Bot ${token}`,
        },
      }
    );

    if (!res.ok) {
      return new Response(
        JSON.stringify({ audioUrl: '/audio/mood-drained.mp3', error: 'Discord API error' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const messages = await res.json();

    // Find the latest message that contains an audio attachment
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
            'Cache-Control': 'no-cache, no-store, must-revalidate'
          },
        }
      );
    }

    // Default fallback if no voice note is found
    return new Response(
      JSON.stringify({ audioUrl: '/audio/mood-drained.mp3', source: 'fallback' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch {
    return new Response(
      JSON.stringify({ audioUrl: '/audio/mood-drained.mp3', source: 'fallback' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }
}