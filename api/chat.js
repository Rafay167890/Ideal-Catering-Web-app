export default async function handler(request, response) {
  if (request.method !== 'POST') return response.status(405).json({ error: 'Method not allowed' });
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return response.status(503).json({ error: 'Our AI assistant is not connected yet. Please use the event form and we’ll help you directly.' });

  try {
    const messages = Array.isArray(request.body?.messages) ? request.body.messages.slice(-10) : [];
    if (!messages.length || messages.some((message) => !['user', 'assistant'].includes(message.role) || typeof message.content !== 'string' || message.content.length > 1500)) {
      return response.status(400).json({ error: 'Please send a valid message.' });
    }

    const whatsappNumber = (process.env.WHATSAPP_NUMBER || '923162883472').replace(/\D/g, '');
    const aiResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'HTTP-Referer': process.env.SITE_URL || 'https://ideal-catering-web-app-hf9g.vercel.app', 'X-Title': 'Ideal Catering Karachi' },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini',
        max_tokens: 450,
        messages: [{ role: 'system', content: `You are the friendly catering assistant for Ideal Catering in Karachi, Pakistan. Reply in the language the customer uses. Keep answers concise and warm. Minimum event booking is 10 guests. Never invent availability or confirm a booking. Invite customers to submit the event form or WhatsApp ${whatsappNumber}. Ask about guest count, date, area, and menu preferences when helpful.` }, ...messages]
      })
    });
    const data = await aiResponse.json();
    if (!aiResponse.ok) throw new Error(data?.error?.message || 'AI provider error');
    return response.status(200).json({ reply: data.choices?.[0]?.message?.content || 'Sorry, I could not prepare a reply. Please try again.' });
  } catch (error) {
    console.error('OpenRouter request failed:', error.message);
    return response.status(502).json({ error: 'The assistant is having a moment. Please try again.' });
  }
}
