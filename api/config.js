export default function handler(request, response) {
  if (request.method !== 'GET') return response.status(405).json({ error: 'Method not allowed' });
  const whatsappNumber = (process.env.WHATSAPP_NUMBER || '923162883472').replace(/\D/g, '');
  return response.status(200).json({ whatsappNumber });
}
