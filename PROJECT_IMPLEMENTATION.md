# Ideal Catering — Implemented Work

## Project overview

Ideal Catering Karachi ke customers ke liye responsive catering website aur MVP backend banaya gaya hai. Website mein food menu, wedding event menus, event enquiry form, AI assistant aur direct WhatsApp contact shamil hain.

## Website mein implemented features

- Desktop, tablet aur mobile ke liye responsive layout.
- Hero section, About Us, menu, wedding packages, event booking form aur footer.
- User-provided Ideal Catering logo header aur footer mein original high-resolution transparent PNG ke taur par laga hua hai.
- Menu item ki photo clickable hai. Click karne par dish detail, price, included items aur taste notes khulte hain.
- Menu items aur prices:
  - Chicken Biryani — Rs. 450 per person
  - Chicken Karahi — Rs. 650 per person
  - BBQ Platter — Rs. 850 per person
  - Beef Qorma — Rs. 600 per person
  - Gulab Jamun — Rs. 180 per person
  - Shahi Kheer — Rs. 220 per person
- Wedding packages:
  - Mehndi / Mayoon: Chicken Biryani, BBQ Platter aur Gulab Jamun — sample total Rs. 1,480 per person.
  - Shaadi: Chicken Biryani, Chicken Karahi, BBQ Platter aur Shahi Kheer — sample total Rs. 2,170 per person.
  - Valima: Chicken Biryani, Beef Qorma, BBQ Platter aur Gulab Jamun — sample total Rs. 2,080 per person.
- Package prices listed menu item prices ko jor kar nikale gaye sample food-menu totals hain. Final quote guest count, Karachi area aur service requirements ke mutabiq confirm hoga.
- Package select karne se booking form mein event type aur selected menu details automatically fill hoti hain. Custom menu option bhi booking form kholta hai.
- Event enquiry form name, phone, date, event type, guest count, Karachi area aur optional notes leta hai.
- Form basic validation karta hai aur enquiry ko database mein save karta hai. Save hone par customer ko reference number milta hai.
- OpenRouter ke liye server-side AI chat endpoint bana hua hai. Assistant English, Urdu aur Roman Urdu mein menu, sample prices aur packages ke sawalon ka jawab de sakta hai.
- WhatsApp ke liye floating button, booking section link aur footer link number **0316-2883472** se linked hain.
- Customer reviews ya fake testimonials show nahi kiye jaate.

## Files aur unka kaam

| File | Kaam |
|---|---|
| `server.js` | Node.js backend handler; menu aur wedding-package APIs; enquiry validation/save; local SQLite / Vercel ke liye Supabase REST; OpenRouter chat; WhatsApp configuration; local preview ke static files serve karta hai. |
| `public/index.html` | Website ka page structure: hero, About Us, food menu, wedding packages, booking form, WhatsApp button, AI chat aur footer. |
| `public/styles.css` | Responsive design, typography, card layouts, image frames, modal, warm ivory/maroon/terracotta/gold colour theme aur chat/WhatsApp button styling. |
| `public/app.js` | Menu/package APIs se data load karta hai; dish detail modal; wedding package selection ko booking form se jorta hai; enquiry submit karta hai; AI chat chalata hai; WhatsApp link set karta hai. |
| `public/images/ideal-catering-logo.png` | User ka original transparent Ideal Catering logo. |
| `api/health.js`, `api/config.js`, `api/menu.js`, `api/wedding-packages.js`, `api/inquiries.js`, `api/chat.js` | Vercel par har backend endpoint ke liye serverless function entry points. |
| `package.json` | App metadata aur `npm start` command. Node.js 22.5 ya naya version required hai. |
| `.env.example` | OpenRouter key/model, website URL, WhatsApp number aur port ke liye environment-variable template. |
| `supabase-schema.sql` | Vercel par catering enquiries ko permanently save karne ke liye Supabase table schema. |
| `.gitignore` | Local `.env`, database files aur runtime dependencies ko version control se exclude karta hai. |
| `README.md` | Local run, API endpoints, database aur deployment setup instructions. |
| `data/ideal-catering.sqlite` | Local development database; Vercel production mein enquiries Supabase par persist hoti hain. Folder Git se ignored hai. |
| `PROJECT_IMPLEMENTATION.md` | Yeh implementation aur file-map documentation. |

## API endpoints

- `GET /api/health` — server, database aur AI configuration status.
- `GET /api/config` — WhatsApp contact number.
- `GET /api/menu` — menu data, price, description, taste notes aur image URL.
- `GET /api/wedding-packages` — Mehndi/Mayoon, Shaadi aur Valima package data.
- `POST /api/inquiries` — validate karke catering enquiry SQLite mein save karta hai.
- `POST /api/chat` — OpenRouter API ko server se request bhejta hai.

## Run karna

Node.js 22.5+ install karke project folder mein `npm start` chalayein, phir browser mein `http://localhost:3000` kholein. Menu photos Unsplash/Pexels se load hote hain, isliye unke liye internet connection chahiye.

## Setup aur deployment status

- Local preview is waqt `http://localhost:3000` par chal raha hai. Yeh address isi computer par kaam karta hai; phone ya internet se access ke liye public deployment zaroori hai.
- Public hosting par abhi deploy nahi hua, kyunki hosting account connected nahi hai.
- Chatbot ko live OpenRouter jawab dene ke liye `.env` mein `OPENROUTER_API_KEY` set karna hoga. Key frontend mein expose nahi hoti.
- Vercel par Supabase project bana kar `supabase-schema.sql` run karein, phir `SUPABASE_URL` aur `SUPABASE_SERVICE_ROLE_KEY` environment variables set karein. Vercel ka `/tmp` storage durable nahi hota.
- Wedding package prices sample totals hain; customer orders accept karne se pehle actual business pricing verify/update karein.
