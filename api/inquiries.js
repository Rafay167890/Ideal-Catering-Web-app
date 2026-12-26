export default async function handler(request, response) {
  if (request.method !== 'POST') return response.status(405).json({ error: 'Method not allowed' });

  const supabaseUrl = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!supabaseUrl || !supabaseKey) return response.status(503).json({ error: 'Online booking storage is not configured yet. Please contact us on WhatsApp.' });

  const { name, phone, eventDate, eventType, guests, area, details = '' } = request.body || {};
  const count = Number(guests);
  if (![name, phone, eventDate, eventType, area].every((value) => typeof value === 'string' && value.trim()) || !Number.isInteger(count) || count < 10 || count > 5000 || typeof details !== 'string' || details.length > 1200) {
    return response.status(400).json({ error: 'Please complete all required fields. Guest count should be between 10 and 5,000.' });
  }
  if (!/^[-+\d\s()]{8,20}$/.test(phone.trim())) return response.status(400).json({ error: 'Please enter a valid phone number.' });

  try {
    const inquiry = {
      name: name.trim().slice(0, 100), phone: phone.trim(), event_date: eventDate,
      event_type: eventType.trim().slice(0, 80), guests: count,
      area: area.trim().slice(0, 120), details: details.trim()
    };
    const supabaseResponse = await fetch(`${supabaseUrl}/rest/v1/inquiries?select=id`, {
      method: 'POST',
      headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, 'Content-Type': 'application/json', Prefer: 'return=representation' },
      body: JSON.stringify(inquiry)
    });
    const rows = await supabaseResponse.json();
    if (!supabaseResponse.ok || !Array.isArray(rows) || !rows[0]?.id) throw new Error('Could not save the enquiry to the online database.');
    return response.status(201).json({ ok: true, reference: `IC-${String(rows[0].id).padStart(5, '0')}`, message: 'Your catering request has been saved.' });
  } catch (error) {
    console.error('Inquiry request failed:', error.message);
    return response.status(502).json({ error: 'Could not save this request. Please try WhatsApp.' });
  }
}
