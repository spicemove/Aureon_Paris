// Maison Aura — Stripe Checkout
// Netlify serverless function: netlify/functions/create-checkout-session.js

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const PRODUCTS = {
  1:  { name:'Aventro Essence',  price:39 },
  2:  { name:'Savant Blue',      price:39 },
  3:  { name:'Bleu Legend',      price:39 },
  4:  { name:'Aqua Vision',      price:39 },
  5:  { name:'Percion',          price:39 },
  6:  { name:'Havit',            price:39 },
  7:  { name:'Elyso',            price:39 },
  8:  { name:'Irish Field',      price:39 },
  9:  { name:'King Royale',      price:39 },
  10: { name:'Male Marine',      price:39 },
  11: { name:'Dazelle',          price:39 },
  12: { name:'Aqua Pure',        price:39 },
  13: { name:'Aventra',          price:39 },
  14: { name:'Devina',           price:39 },
  15: { name:'Imagine Air',      price:39 },
  16: { name:'Million Flame',    price:39 },
  17: { name:'Yvel Why Parfum',  price:39 },
  18: { name:'Crystal Bloom',    price:39 },
  19: { name:'Rouge Crystal',    price:39 },
  20: { name:'Bad Men Ex',       price:39 },
  21: { name:'Noir Deluxe',      price:39 },
  22: { name:'Code Classic',     price:39 },
  23: { name:'Naxora',           price:39 },
  24: { name:'Angel Spirit',     price:39 },
  25: { name:'Roma Luxe',        price:39 },
  26: { name:'Invictor',         price:39 },
  27: { name:'Althair Oud',      price:39 },
  28: { name:'Rouge Lady',       price:39 },
  29: { name:'Bella Vie',        price:39 },
  30: { name:'Black Rose',       price:39 },
  31: { name:'Oria',             price:39 },
  32: { name:'Orchid Bloom',     price:39 },
  33: { name:'Milliona',         price:39 },
  34: { name:'Bloom Bomb',       price:39 },
  35: { name:'Delora',           price:39 },
  36: { name:'Floral Muse',      price:39 },
  37: { name:'Coco Belle',       price:39 },
  38: { name:'Honour Essence',   price:39 },
  39: { name:'Brave Spirit',     price:39 },
  40: { name:'Wanted Fire',      price:39 },
  41: { name:'Wanted Night',     price:39 },
  42: { name:'Rehven',           price:39 },
  43: { name:'Savant Noir',      price:39 },
  44: { name:'Nomara',           price:39 },
  45: { name:'Tuscan Oud',       price:39 },
  46: { name:'Paradox Muse',     price:39 },
  47: { name:'My Style',         price:39 },
};

const HEADERS = {
  'Access-Control-Allow-Origin':  '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
};

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: HEADERS, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers: HEADERS, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  if (!process.env.STRIPE_SECRET_KEY) {
    console.error('STRIPE_SECRET_KEY is not set in Netlify environment variables');
    return {
      statusCode: 500,
      headers: HEADERS,
      body: JSON.stringify({ error: 'Stripe secret key not configured. Add STRIPE_SECRET_KEY in Netlify environment variables.' })
    };
  }

  try {
    const body  = JSON.parse(event.body || '{}');
    const items = body.items || [];

    if (!items.length) {
      return { statusCode: 400, headers: HEADERS, body: JSON.stringify({ error: 'Cart is empty' }) };
    }

    const DOMAIN = process.env.URL || `https://${event.headers.host}`;

    const line_items = items.map((item) => {
      const product = PRODUCTS[Number(item.id)];
      if (!product) throw new Error(`Unknown product ID: ${item.id}`);
      return {
        quantity: Math.max(1, parseInt(item.qty) || 1),
        price_data: {
          currency: 'usd',
          unit_amount: product.price * 100,
          product_data: {
            name: product.name,
            description: `${item.size || '50ml'} — Extrait de Parfum`,
          },
        },
      };
    });

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items,
      success_url: `${DOMAIN}/?stripe=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url:  `${DOMAIN}/?stripe=cancel`,
      billing_address_collection:  'required',
      shipping_address_collection: { allowed_countries: ['US','GB','CA','AU','AE','SA'] },
      phone_number_collection:     { enabled: true },
    });

    return { statusCode: 200, headers: HEADERS, body: JSON.stringify({ url: session.url }) };

  } catch (err) {
    console.error('Stripe session error:', err.message);
    return { statusCode: 400, headers: HEADERS, body: JSON.stringify({ error: err.message }) };
  }
};
