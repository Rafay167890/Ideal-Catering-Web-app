export default function handler(request, response) {
  if (request.method !== 'GET') return response.status(405).json({ error: 'Method not allowed' });
  return response.status(200).json({
    ok: true,
    database: process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY ? 'connected' : 'needs-configuration',
    aiConfigured: Boolean(process.env.OPENROUTER_API_KEY)
  });
}
