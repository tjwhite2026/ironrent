# ⚙ IronRent — Construction Equipment Rental

A complete static ecommerce website for construction tool and equipment rental. Built with plain HTML, CSS, and JavaScript — no frameworks, no build step, ready to deploy instantly.

## 🗂 Project Structure

```
ironrent/
├── index.html    # All pages (single-page app via JS routing)
├── style.css     # All styles, variables, responsive breakpoints
├── script.js     # All interactivity, state, data, and logic
├── vercel.json   # Vercel deployment config with security headers
├── .gitignore
└── README.md
```

## ✨ Features

- **Product catalog** — 12 equipment listings with search, category filters, price filters, and sort
- **Availability calendar** — per-product calendar showing booked/limited/available dates
- **Rental modal** — date picker, delivery address, auto-calculated totals, 30% weekly discount
- **Shopping cart** — sidebar cart with quantity management
- **Stripe-style checkout** — delivery info, card input with live brand detection, damage protection upsell, promo codes (`IRON10` for 10% off)
- **Order success page** — confirmation with delivery ETA
- **Auth system** — sign in, create account, guest mode
- **Account dashboard** — rental history, profile, saved addresses, payment methods
- **Quote request form** — for bulk/long-term rentals
- **Email templates** — 4 transactional email previews (booking confirmation, delivery reminder, return reminder, payment receipt)
- **Responsive** — mobile-first, works from 320px to 4K
- **Accessible** — semantic HTML, ARIA labels, keyboard navigation, reduced-motion support

## 🚀 Deploy to Vercel

### Option 1 — Vercel CLI (fastest)
```bash
npm i -g vercel
cd ironrent
vercel
```
Follow the prompts. Your site will be live in ~30 seconds.

### Option 2 — GitHub + Vercel Dashboard
1. Push this folder to a GitHub repository:
   ```bash
   cd ironrent
   git init
   git add .
   git commit -m "Initial commit — IronRent v1.0"
   git remote add origin https://github.com/YOUR_USERNAME/ironrent.git
   git push -u origin main
   ```
2. Go to [vercel.com](https://vercel.com) → **Add New Project**
3. Import your GitHub repository
4. Framework preset: **Other** (it's a static site)
5. Click **Deploy** — done!

### Option 3 — Drag & Drop
Go to [vercel.com/new](https://vercel.com/new) and drag the `ironrent/` folder into the browser.

## 🌐 Other Deployment Options

**Netlify**
```bash
npm i -g netlify-cli
netlify deploy --prod --dir .
```

**GitHub Pages**
1. Push to GitHub
2. Settings → Pages → Source: `main` branch, `/ (root)`

**Any static host** — just upload the three files (`index.html`, `style.css`, `script.js`).

## 🛠 Customization Guide

### Products
Edit the `PRODUCTS` array at the top of `script.js`:
```js
{ id: 13, name: 'My New Tool', cat: 'Category', icon: '🔩', desc: 'Description here.', price: 99, badge: 'available' }
```

### Availability Calendar
Edit `BOOKED_DATES` and `LIMITED_DATES` in `script.js`. In production, replace with an API call:
```js
const res = await fetch(`/api/availability?productId=${id}`);
const { booked, limited } = await res.json();
```

### Stripe Integration
Replace the `doCheckout()` function's mock logic with a real Stripe.js call:
```js
const stripe = Stripe('pk_live_YOUR_KEY');
const { paymentMethod } = await stripe.createPaymentMethod({ type: 'card', card: cardElement });
await fetch('/api/charge', { method: 'POST', body: JSON.stringify({ paymentMethodId: paymentMethod.id, amount: grand }) });
```

### Email Sending
Connect the confirmation emails to SendGrid, Postmark, or Resend via a serverless function (Vercel Edge Functions work great with this stack).

### Promo Codes
Add more codes to `applyPromo()` in `script.js`:
```js
const PROMOS = { 'IRON10': 0.10, 'SUMMER20': 0.20, 'CONTRACTOR15': 0.15 };
if (PROMOS[code]) { discount = PROMOS[code]; ... }
```

### Colors & Branding
All colors are CSS custom properties in `style.css`:
```css
:root {
  --steel:  #1B3A5C;   /* Primary brand color */
  --orange: #F5720A;   /* Accent / CTA color  */
}
```

## 📋 Promo Code for Testing
Use `IRON10` at checkout for 10% off.

## 📄 License
MIT — free to use, modify, and deploy commercially.
