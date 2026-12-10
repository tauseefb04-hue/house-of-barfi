// This function runs on Netlify's servers, not in the browser.
// It uses your Stripe SECRET key (set as an environment variable in
// Netlify — never put it directly in this file or in the website's HTML).
//
// Prices come from catalog.js on the server. The browser only says WHICH
// items and HOW MANY, so nobody can edit the page and pay less.
const CATALOG = require('../../catalog.js');

const SHIPPING_CENTS = 1999; // $19.99 flat rate
const MAX_QTY = 99;
const MAX_LINES = 50;

function bad(message) {
  const err = new Error(message);
  err.statusCode = 400;
  return err;
}

// Turn what the cart sent into Stripe line items, using our own prices.
function buildLineItems(items) {
  if (!Array.isArray(items) || items.length === 0) throw bad('Your cart is empty.');
  if (items.length > MAX_LINES) throw bad('Too many different items in one order.');

  const flavors = CATALOG.builder.flavors;
  const flavorIds = flavors.map((f) => f.id);

  return items.map((item) => {
    const id = String((item && item.id) || '');
    const product = Object.prototype.hasOwnProperty.call(CATALOG.products, id) ? CATALOG.products[id] : null;
    if (!product) throw bad('One of the items in your cart is no longer on the menu. Please refresh the page.');

    const quantity = parseInt(item.quantity, 10);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QTY) throw bad(`Please pick a quantity between 1 and ${MAX_QTY}.`);

    let name = product.name;
    let description = product.note || undefined;

    // A "Build your box" order: the shopper's chosen flavors ride along on the Stripe order.
    if (item.picks !== undefined && item.picks !== null) {
      if (id !== CATALOG.builder.productId) throw bad('Only the mix barfi box can be built piece by piece.');
      const picks = item.picks;
      if (!Array.isArray(picks) || picks.length !== CATALOG.builder.slots || !picks.every((p) => flavorIds.includes(p))) {
        throw bad(`A custom box needs exactly ${CATALOG.builder.slots} pieces.`);
      }
      name = `${product.name} (custom)`;
      description = flavors
        .map((f) => {
          const n = picks.filter((p) => p === f.id).length;
          return n ? `${f.name} x${n}` : '';
        })
        .filter(Boolean)
        .join(', ');
    }

    return {
      price_data: {
        currency: 'usd',
        product_data: description ? { name, description } : { name },
        unit_amount: Math.round(product.price * 100) // Stripe wants cents
      },
      quantity
    };
  });
}

async function handler(event, stripeClient) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch (e) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Bad request.' }) };
  }

  let line_items;
  try {
    line_items = buildLineItems(body.items);
  } catch (err) {
    return { statusCode: err.statusCode || 400, body: JSON.stringify({ error: err.message }) };
  }

  try {
    const stripe = stripeClient || require('stripe')(process.env.STRIPE_SECRET_KEY);
    const origin = (event.headers && event.headers.origin) || `https://${event.headers.host}`;

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items,
      success_url: `${origin}/?success=true`,
      cancel_url: `${origin}/?canceled=true`,
      shipping_address_collection: { allowed_countries: ['US'] },
      shipping_options: [
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            fixed_amount: { amount: SHIPPING_CENTS, currency: 'usd' },
            display_name: 'USPS Priority Mail (2-3 business days)',
            delivery_estimate: {
              minimum: { unit: 'business_day', value: 2 },
              maximum: { unit: 'business_day', value: 3 }
            }
          }
        }
      ]
    });

    return { statusCode: 200, body: JSON.stringify({ url: session.url }) };
  } catch (err) {
    console.error('Stripe checkout session error:', err);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Checkout could not start. Try again in a minute, or email hello@houseofbarfi.com.' })
    };
  }
}

exports.handler = (event) => handler(event);
// For tests only.
exports._handler = handler;
exports._buildLineItems = buildLineItems;
