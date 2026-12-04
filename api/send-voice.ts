export const config = {
  runtime: 'edge',
};

export default async function handler(req: Request) {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) {
    return new Response(JSON.stringify({ error: 'Webhook not configured' }), { status: 500 });
  }

  try {
    const formData = await req.formData();
    const discordRes = await fetch(webhookUrl, {
      method: 'POST',
      body: formData,
    });

    if (!discordRes.ok) {
      return new Response(JSON.stringify({ error: 'Failed to send to Discord' }), { status: 500 });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Internal Error' }), { status: 500 });
  }
}