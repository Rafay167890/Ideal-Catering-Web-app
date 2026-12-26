// Keep About Us immediately after the intro strip and before the menu.
document.querySelector('#menu').before(document.querySelector('#story'));
const menuGrid = document.querySelector('#menu-grid');
const rupees = new Intl.NumberFormat('en-PK');
fetch('/api/menu').then(r => { if (!r.ok) throw new Error(); return r.json(); }).then(items => {
  menuGrid.innerHTML = items.map(item => `<article class="menu-card"><button class="menu-art art-${item.id}" type="button" data-menu-id="${item.id}" aria-label="Open ${item.name} details"><img src="${item.image}" alt="${item.imageAlt}" loading="lazy" decoding="async"><span class="menu-tag">${item.category}</span><span class="photo-open-hint">View dish details ↗</span></button><div class="menu-card-copy"><div><h3>${item.name}</h3><p>${item.description}</p></div><div class="price">Rs. ${rupees.format(item.price)}<small>${item.unit}</small></div></div></article>`).join('');
  menuGrid.querySelectorAll('[data-menu-id]').forEach(button => button.addEventListener('click', () => openDish(items.find(item => item.id === button.dataset.menuId))));
}).catch(() => { menuGrid.innerHTML = '<p class="load-error">Our menu could not load. Please refresh the page.</p>'; });

const packageGrid = document.querySelector('#package-grid');
let weddingPackages = [];
fetch('/api/wedding-packages').then(response => { if (!response.ok) throw new Error(); return response.json(); }).then(packages => {
  weddingPackages = packages;
  packageGrid.innerHTML = packages.map((pkg, index) => `<article class="wedding-package-card"><div class="package-card-top"><span class="package-index">0${index + 1}</span><span class="package-event-label">WEDDING EVENT MENU</span></div><h3>${pkg.title}</h3><p class="package-subtitle">${pkg.subtitle}</p><div class="package-dish-list"><span>MENU INCLUDES</span><ul>${pkg.dishes.map(dish => `<li>${dish}</li>`).join('')}</ul></div><p class="package-taste">${pkg.note}</p><div class="package-price"><span>FOOD MENU</span><strong>Rs. ${rupees.format(pkg.price)}<small>per person</small></strong></div><button class="package-select" type="button" data-package-id="${pkg.id}">Choose this menu <span>↗</span></button></article>`).join('');
  packageGrid.querySelectorAll('[data-package-id]').forEach(button => button.addEventListener('click', () => {
    const selected = weddingPackages.find(pkg => pkg.id === button.dataset.packageId);
    if (selected) prepareBooking(selected.eventType, `${selected.title} package — Rs. ${rupees.format(selected.price)} per person. Menu: ${selected.dishes.join(', ')}. Please confirm availability and the final quote.`);
  }));
}).catch(() => { packageGrid.innerHTML = '<p class="package-loading">Wedding menus could not load. Please refresh the page.</p>'; });

const dishDialog = document.querySelector('#dish-dialog');
function openDish(item) {
  if (!item) return;
  const image = document.querySelector('#dish-image'); image.src = item.image; image.alt = item.imageAlt;
  document.querySelector('#dish-title').textContent = item.name;
  document.querySelector('#dish-description').textContent = item.description;
  document.querySelector('#dish-price').textContent = `Rs. ${rupees.format(item.price)} ${item.unit}`;
  document.querySelector('#dish-includes').textContent = item.includes;
  document.querySelector('#dish-taste').textContent = item.taste;
  dishDialog.showModal();
}
document.querySelector('#dish-close').addEventListener('click', () => dishDialog.close());
dishDialog.addEventListener('click', event => { if (event.target === dishDialog) dishDialog.close(); });
document.querySelector('#dish-quote-link').addEventListener('click', () => dishDialog.close());

const form = document.querySelector('#booking-form');
const formMessage = document.querySelector('#form-message');
const dateInput = form.elements.eventDate;
dateInput.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0,10);
function prepareBooking(eventType, details) {
  if (eventType) form.elements.eventType.value = eventType;
  const detailField = form.elements.details;
  if (!detailField.value.trim()) detailField.value = details;
  else if (!detailField.value.includes(details)) detailField.value += `\n\n${details}`;
  document.querySelector('#booking').scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => detailField.focus({ preventScroll: true }), 450);
}
document.querySelector('#build-custom-menu').addEventListener('click', () => prepareBooking('', 'I would like to build my own menu for my event. Please help me choose dishes and confirm the per-person price.'));
form.addEventListener('submit', async e => {
  e.preventDefault(); const button = form.querySelector('button[type=submit]');
  button.disabled = true; button.querySelector('span').textContent = 'Sending your request…'; formMessage.textContent = ''; formMessage.className = 'form-message';
  const data = Object.fromEntries(new FormData(form));
  try {
    const response = await fetch('/api/inquiries', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) });
    const result = await response.json(); if (!response.ok) throw new Error(result.error || 'Please try again.');
    formMessage.textContent = `Request received — your reference is ${result.reference}. We’ll be in touch soon!`;
    formMessage.classList.add('success'); form.reset(); dateInput.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0,10);
  } catch (err) { formMessage.textContent = err.message || 'Could not send your request. Please try again.'; formMessage.classList.add('error'); }
  finally { button.disabled = false; button.querySelector('span').textContent = 'Send my event request'; }
});

const launcher = document.querySelector('#chat-launcher'), panel = document.querySelector('#chat-panel'), messagesEl = document.querySelector('#chat-messages'), chatForm = document.querySelector('#chat-form'), chatText = document.querySelector('#chat-text');
let conversation = [], pending = false;
function setChat(open) { panel.classList.toggle('open', open); panel.setAttribute('aria-hidden', String(!open)); launcher.classList.toggle('active', open); if(open) chatText.focus(); }
launcher.addEventListener('click', () => setChat(!panel.classList.contains('open'))); document.querySelector('#chat-close').addEventListener('click', () => setChat(false));
function addMessage(text, who) { const el = document.createElement('div'); el.className = `chat-msg ${who}-msg`; el.textContent = text; messagesEl.append(el); messagesEl.scrollTop = messagesEl.scrollHeight; return el; }
messagesEl.querySelectorAll('.quick-asks button').forEach(btn => btn.addEventListener('click', () => { chatText.value = btn.textContent; chatForm.requestSubmit(); }));
chatForm.addEventListener('submit', async e => {
  e.preventDefault(); const text = chatText.value.trim(); if (!text || pending) return;
  messagesEl.querySelector('.quick-asks')?.remove(); chatText.value = ''; addMessage(text, 'user'); conversation.push({role:'user',content:text}); pending = true;
  const wait = addMessage('One sec, let me think…', 'assistant'); wait.classList.add('thinking'); chatForm.querySelector('button').disabled = true;
  try { const response = await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:conversation})}); const result = await response.json(); if(!response.ok) throw new Error(result.error || 'Please try again.'); wait.textContent = result.reply; wait.classList.remove('thinking'); conversation.push({role:'assistant',content:result.reply}); }
  catch(err) { wait.textContent = err.message || 'Sorry, something went wrong. Please try again.'; wait.classList.remove('thinking'); conversation.pop(); }
  finally { pending = false; chatForm.querySelector('button').disabled = false; messagesEl.scrollTop = messagesEl.scrollHeight; }
});
const toggle = document.querySelector('.menu-toggle'), nav = document.querySelector('.nav'); toggle.addEventListener('click', () => { const open = nav.classList.toggle('nav-open'); toggle.setAttribute('aria-expanded', String(open)); }); nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('nav-open'); toggle.setAttribute('aria-expanded','false'); }));
document.querySelector('#year').textContent = new Date().getFullYear();
fetch('/api/config').then(r => r.json()).then(config => {
  if (config.whatsappNumber) document.querySelectorAll('[data-whatsapp-link]').forEach(link => {
    const number = config.whatsappNumber.replace(/\D/g, '');
    const message = 'Assalam o Alaikum, I would like to ask about Ideal Catering.';
    link.href = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  });
}).catch(() => {});
