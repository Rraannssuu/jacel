export const config = {
  runtime: 'edge',
};

export default async function handler() {
  const token = process.env.DISCORD_BOT_TOKEN;
  const channelId = process.env.DISCORD_VOICE_CHANNEL_ID;

  if (!token || !channelId) {
    return new Response(JSON.stringify({ audioUrl: '/audio/mood-drained.mp3' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    // Fetches the most recent message in #to-ja
    const res = await fetch(
      `https://discord.com/api/v10/channels/${channelId}/messages?limit=1`,
      {
        headers: {
          Authorization: `Bot ${token}`,
        },
      }
    );

    if (!res.ok) throw new Error('Failed to fetch message');

    const messages = await res.json();
    const latestAttachment = messages[0]?.attachments?.[0];

    // If you posted a voice note or audio file, return its fresh signed URL
    if (latestAttachment?.url) {
      return new Response(JSON.stringify({ audioUrl: latestAttachment.url }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ audioUrl: '/audio/mood-drained.mp3' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ audioUrl: '/audio/mood-drained.mp3' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}