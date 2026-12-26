import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read local .env without adding a runtime dependency.
try {
  for (const line of fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (match && !Object.hasOwn(process.env, match[1])) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
  }
} catch {}

const port = Number(process.env.PORT || 3000);
const whatsappNumber = (process.env.WHATSAPP_NUMBER || '923162883472').replace(/\D/g, '');
const supabaseUrl = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const useSupabase = Boolean(supabaseUrl && supabaseKey);
let db = null;
if (!process.env.VERCEL) {
  // SQLite is only for local development. Do not load node:sqlite in Vercel's
  // serverless runtime; production inquiries use the hosted Supabase REST API.
  const { DatabaseSync } = await import('node:sqlite');
  const dataDir = path.join(__dirname, 'data');
  fs.mkdirSync(dataDir, { recursive: true });
  db = new DatabaseSync(path.join(dataDir, 'ideal-catering.sqlite'));
  db.exec(`CREATE TABLE IF NOT EXISTS inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL, phone TEXT NOT NULL, event_date TEXT NOT NULL,
    event_type TEXT NOT NULL, guests INTEGER NOT NULL, area TEXT NOT NULL,
    details TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );`);
}

const menu = [
  { id: 'biryani', name: 'Chicken Biryani', category: 'Signature', price: 450, unit: 'per person', description: 'Karachi-style chicken biryani layered with fragrant basmati rice and warm whole spices. Savoury, aromatic and gently spicy; served with cooling raita.', includes: 'Chicken, long-grain basmati rice, fried onion, whole spices and raita.', taste: 'Fragrant and savoury with a warming medium spice; raita adds a cool, tangy balance.', image: 'https://images.unsplash.com/photo-1666190092689-e3968aa0c32c?auto=format&fit=crop&w=1000&q=82', imageAlt: 'Pakistani chicken biryani served in a generous daawat tray' },
  { id: 'karahi', name: 'Chicken Karahi', category: 'Live favourite', price: 650, unit: 'per person', description: 'Tender chicken cooked in a fresh tomato masala, then finished with ginger, green chilli and coriander. Rich, tangy and full of warming spice.', includes: 'Chicken pieces, tomato, ginger, green chilli and fresh coriander.', taste: 'Rich, tangy tomato flavour with fresh ginger and a lively chilli kick.', image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=1000&q=82', imageAlt: 'Rich chicken curry finished with fresh herbs and spices' },
  { id: 'bbq', name: 'BBQ Platter', category: 'Crowd pleaser', price: 850, unit: 'per person', description: 'A smoky mix of seekh kebab, malai boti and chicken tikka. Char-grilled with a savoury spice rub; served hot with chutney and fresh sides.', includes: 'Seekh kebab, malai boti and chicken tikka with chutney.', taste: 'Smoky and savoury; malai boti is creamy and mild while tikka brings a spiced char.', image: 'https://images.unsplash.com/photo-1779086646395-00668466d0d0?auto=format&fit=crop&w=1000&q=82', imageAlt: 'Chicken kebabs grilling over a barbecue for a feast' },
  { id: 'qorma', name: 'Beef Qorma', category: 'Wedding favourite', price: 600, unit: 'per person', description: 'Tender beef simmered in a rich, aromatic qorma gravy with a balanced blend of warming spices. Creamy, savoury and gently spiced; delicious with naan.', includes: 'Slow-cooked beef in a traditional spiced qorma gravy; served with naan.', taste: 'Rich and aromatic with gentle warmth, a creamy texture and savoury beef flavour.', image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1000&q=82', imageAlt: 'A hearty beef qorma curry served for a South Asian wedding daawat' },
  { id: 'dessert', name: 'Gulab Jamun', category: 'Sweet ending', price: 180, unit: 'per person', description: 'Soft khoya dumplings served warm in fragrant cardamom syrup. Delicate, milky and sweet—a classic finish to a wedding daawat.', includes: 'Soft khoya dumplings in cardamom-scented sugar syrup.', taste: 'Very sweet, milky and fragrant; soft inside with a syrup-soaked finish.', image: 'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=1000&q=82', imageAlt: 'Gulab jamun sweets arranged on a silver serving tray' },
  { id: 'kheer', name: 'Shahi Kheer', category: 'Sweet ending', price: 220, unit: 'per person', description: 'Slow-simmered rice pudding with milk, cardamom and a hint of saffron, topped with nuts. Creamy, fragrant and gently sweet.', includes: 'Rice, milk, cardamom, saffron and a nut garnish.', taste: 'Cool, creamy and gently sweet with a soft cardamom aroma.', image: 'https://images.pexels.com/photos/31109623/pexels-photo-31109623/free-photo-of-traditional-indian-kheer-in-ceramic-bowl.jpeg?auto=compress&dpr=1&h=750&w=1260', imageAlt: 'Traditional kheer in a ceramic bowl topped with nuts and cardamom' }
];
const weddingPackages = [
  { id: 'mehndi', title: 'Mehndi / Mayoon', subtitle: 'Colourful, lively and made for a long evening with family.', dishes: ['Chicken Biryani', 'BBQ Platter', 'Gulab Jamun'], price: 1480, eventType: 'Mehndi / Mayoon', note: 'A fragrant main, smoky grill favourites and a sweet finish.' },
  { id: 'shaadi', title: 'Shaadi', subtitle: 'A generous classic daawat for the main celebration.', dishes: ['Chicken Biryani', 'Chicken Karahi', 'BBQ Platter', 'Shahi Kheer'], price: 2170, eventType: 'Wedding / Shaadi', note: 'Biryani, rich karahi, BBQ and creamy kheer for the table.' },
  { id: 'valima', title: 'Valima', subtitle: 'A warm, elegant spread to welcome everyone to the table.', dishes: ['Chicken Biryani', 'Beef Qorma', 'BBQ Platter', 'Gulab Jamun'], price: 2080, eventType: 'Valima', note: 'Aromatic biryani, rich beef qorma, BBQ and gulab jamun.' }
];
const mimeTypes = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };

function send(res, status, body, contentType = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': contentType, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' });
  res.end(contentType.startsWith('application/json') ? JSON.stringify(body) : body);
}
async function readJson(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 32 * 1024) throw new Error('Request is too large.');
  }
  try { return JSON.parse(raw || '{}'); } catch { throw new Error('Please send valid form data.'); }
}
async function handler(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (req.method === 'GET' && url.pathname === '/api/health') return send(res, 200, { ok: true, database: process.env.VERCEL && !useSupabase ? 'needs-configuration' : 'connected', aiConfigured: Boolean(process.env.OPENROUTER_API_KEY) });
  if (req.method === 'GET' && url.pathname === '/api/config') return send(res, 200, { whatsappNumber });
  if (req.method === 'GET' && url.pathname === '/api/menu') return send(res, 200, menu);
  if (req.method === 'GET' && url.pathname === '/api/wedding-packages') return send(res, 200, weddingPackages);

  if (req.method === 'POST' && url.pathname === '/api/inquiries') {
    try {
      const { name, phone, eventDate, eventType, guests, area, details = '' } = await readJson(req);
      const count = Number(guests);
      if (![name, phone, eventDate, eventType, area].every(v => typeof v === 'string' && v.trim()) || !Number.isInteger(count) || count < 10 || count > 5000 || typeof details !== 'string' || details.length > 1200) {
        return send(res, 400, { error: 'Please complete all required fields. Guest count should be between 10 and 5,000.' });
      }
      if (!/^[+\d\s()-]{8,20}$/.test(phone.trim())) return send(res, 400, { error: 'Please enter a valid phone number.' });
      const inquiry = { name: name.trim().slice(0,100), phone: phone.trim(), event_date: eventDate, event_type: eventType.trim().slice(0,80), guests: count, area: area.trim().slice(0,120), details: details.trim() };
      if (process.env.VERCEL) {
        if (!useSupabase) return send(res, 503, { error: 'Online booking storage is not configured yet. Please contact us on WhatsApp.' });
        const response = await fetch(`${supabaseUrl}/rest/v1/inquiries?select=id`, {
          method: 'POST', headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, 'Content-Type': 'application/json', Prefer: 'return=representation' }, body: JSON.stringify(inquiry)
        });
        const rows = await response.json();
        if (!response.ok || !Array.isArray(rows) || !rows[0]?.id) throw new Error('Could not save the enquiry to the online database.');
        return send(res, 201, { ok: true, reference: `IC-${String(rows[0].id).padStart(5, '0')}`, message: 'Your catering request has been saved.' });
      }
      const result = db.prepare('INSERT INTO inquiries (name,phone,event_date,event_type,guests,area,details) VALUES (?,?,?,?,?,?,?)')
        .run(inquiry.name, inquiry.phone, inquiry.event_date, inquiry.event_type, inquiry.guests, inquiry.area, inquiry.details);
      return send(res, 201, { ok: true, reference: `IC-${String(result.lastInsertRowid).padStart(5, '0')}`, message: 'Your catering request has been saved.' });
    } catch (error) { return send(res, 400, { error: error.message || 'Could not save this request.' }); }
  }

  if (req.method === 'POST' && url.pathname === '/api/chat') {
    const key = process.env.OPENROUTER_API_KEY;
    if (!key) return send(res, 503, { error: 'Our AI assistant is not connected yet. Please use the event form and we’ll help you directly.' });
    try {
      const body = await readJson(req);
      const messages = Array.isArray(body.messages) ? body.messages.slice(-10) : [];
      if (!messages.length || messages.some(m => !['user','assistant'].includes(m.role) || typeof m.content !== 'string' || m.content.length > 1500)) return send(res, 400, { error: 'Please send a valid message.' });
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'HTTP-Referer': process.env.SITE_URL || `http://localhost:${port}`, 'X-Title': 'Ideal Catering Karachi' },
        body: JSON.stringify({ model: process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini', max_tokens: 450,
          messages: [{ role: 'system', content: `You are the friendly catering assistant for Ideal Catering in Karachi, Pakistan. Reply in the language the customer uses (English, Urdu, or Roman Urdu). Keep answers concise and warm. Individual sample menu prices in PKR per person: Chicken Biryani 450, Chicken Karahi 650, BBQ Platter 850, Beef Qorma 600, Gulab Jamun 180, Shahi Kheer 220. Sample wedding food menus per person: Mehndi/Mayoon Rs. 1,480 includes biryani, BBQ platter and gulab jamun; Shaadi Rs. 2,170 includes biryani, chicken karahi, BBQ platter and shahi kheer; Valima Rs. 2,080 includes biryani, beef qorma, BBQ platter and gulab jamun. These are sample food-menu prices; final quote depends on guest count, Karachi area and service requirements. Minimum event booking is 10 guests. We cater weddings, birthdays, office events and family gatherings across Karachi. Never invent availability or confirm a booking. For a quote, invite customers to submit the event form or WhatsApp ${whatsappNumber}. Ask about guest count, date, area, and menu preferences when helpful.` }, ...messages] })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error?.message || 'AI provider error');
      return send(res, 200, { reply: data.choices?.[0]?.message?.content || 'Sorry, I could not prepare a reply. Please try again.' });
    } catch (error) { console.error('OpenRouter request failed:', error.message); return send(res, 502, { error: 'The assistant is having a moment. Please try again.' }); }
  }

  const relativePath = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname).replace(/^\/+/, '');
  const filePath = path.resolve(__dirname, 'public', relativePath);
  if (!filePath.startsWith(path.resolve(__dirname, 'public') + path.sep)) return send(res, 403, { error: 'Forbidden' });
  try {
    const file = await fs.promises.readFile(filePath);
    return send(res, 200, file, mimeTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream');
  } catch { return send(res, 404, { error: 'Page not found' }); }
}

async function vercelHandler(req, res) {
  try {
    await handler(req, res);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) send(res, 500, { error: 'Something went wrong.' });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  http.createServer(vercelHandler).listen(port, '127.0.0.1', () => console.log(`Ideal Catering preview: http://localhost:${port}`));
}

export default vercelHandler;
