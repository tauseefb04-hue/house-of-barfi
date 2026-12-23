// This function runs on Netlify's servers, not in the browser.
// It uses your Stripe SECRET key (set as an environment variable in
// Netlify — never put it directly in this file or in the website's HTML).
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const SHIPPING = require('../../shipping.js');
const CATALOG = require('../../catalog.js');

// "Build your own box" orders carry the shopper's flavors, so they show on the
// Stripe order. Returns '' for a normal item, null if the picks aren't valid.
function describePicks(item) {
  if (item.picks === undefined || item.picks === null) return '';
  const { productId, slots, flavors } = CATALOG.builder;
  const { picks } = item;
  if (item.id !== productId || !Array.isArray(picks) || picks.length !== slots) return null;
  if (!picks.every((pick) => flavors.some((flavor) => flavor.id === pick))) return null;
  return flavors
    .map((flavor) => ({ name: flavor.name, count: picks.filter((pick) => pick === flavor.id).length }))
    .filter(({ count }) => count > 0)
    .map(({ name, count }) => `${name} x${count}`)
    .join(', ');
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const { items, zip } = JSON.parse(event.body || '{}');

    if (!Array.isArray(items) || items.length === 0) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'No items in cart' })
      };
    }

    // The browser only says which items and how many. Names and prices come
    // from catalog.js here on the server, so nobody can pay less by editing
    // what their browser sends.
    const unknown = items.some(
      (item) => !item || !Object.prototype.hasOwnProperty.call(CATALOG.products, String(item.id))
    );
    if (unknown) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'An item in your cart is no longer on the menu. Please refresh the page.' })
      };
    }

    if (items.some((item) => describePicks(item) === null)) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: `A build-your-own box needs exactly ${CATALOG.builder.slots} pieces.` })
      };
    }

    const line_items = items.map((item) => {
      const picks = describePicks(item);
      const product = CATALOG.products[String(item.id)];
      const quantity = Math.max(1, Math.min(99, parseInt(item.quantity, 10) || 1));

      return {
        price_data: {
          currency: 'usd',
          product_data: picks ? { name: `${product.name} (your picks)`, description: picks } : { name: product.name },
          unit_amount: Math.round(product.price * 100) // Stripe wants cents
        },
        quantity
      };
    });

    // Shipping is worked out here from the ZIP and the items, never taken
    // from the browser.
    const shipping = SHIPPING.quote(
      String(zip || ''),
      items.map((item, i) => ({ id: String(item.id), quantity: line_items[i].quantity }))
    );
    if (!shipping) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Please enter a valid US ZIP code.' })
      };
    }
    // Shown on the order in Stripe, to compare with the address given.
    const metadata = {
      shipping_zip: shipping.zip,
      shipping_zone: String(shipping.zone),
      shipping_weight_lb: String(shipping.pounds),
      shipping_packages: String(shipping.packages)
    };

    const origin = event.headers.origin || `https://${event.headers.host}`;

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items,
      success_url: `${origin}/?success=true`,
      cancel_url: `${origin}/?canceled=true`,
      shipping_address_collection: {
        allowed_countries: ['US']
      },
      custom_text: {
        shipping_address: {
          message: `Shipping is priced for ZIP ${shipping.zip}. Sending it somewhere else? Go back and change the ZIP in your cart first.`
        }
      },
      metadata,
      payment_intent_data: { metadata },
      shipping_options: [
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            fixed_amount: { amount: shipping.cents, currency: 'usd' },
            display_name: `USPS Priority Mail to ZIP ${shipping.zip}`,
            delivery_estimate: {
              minimum: { unit: 'business_day', value: 2 },
              maximum: { unit: 'business_day', value: 3 }
            }
          }
        }
      ]
    });

    return {
      statusCode: 200,
      body: JSON.stringify({ url: session.url })
    };
  } catch (err) {
    console.error('Stripe checkout session error:', err);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message || 'Something went wrong' })
    };
  }
};
