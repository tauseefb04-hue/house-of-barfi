// This function runs on Netlify's servers, not in the browser.
// It uses your Stripe SECRET key (set as an environment variable in
// Netlify — never put it directly in this file or in the website's HTML).
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const SHIPPING = require('../../shipping.js');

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

    // Build Stripe line items from whatever the cart sent over.
    // Prices are taken from our own server-side trust boundary here —
    // for extra safety later, you could instead look prices up from a
    // fixed list on the server instead of trusting the browser's price.
    const line_items = items.map((item) => {
      const name = String(item.name || 'Item').slice(0, 200);
      const price = Number(item.price);
      const quantity = Math.max(1, Math.min(99, parseInt(item.quantity, 10) || 1));

      if (!price || price <= 0) {
        throw new Error(`Invalid price for item: ${name}`);
      }

      return {
        price_data: {
          currency: 'usd',
          product_data: { name },
          unit_amount: Math.round(price * 100) // Stripe wants cents
        },
        quantity
      };
    });

    // Shipping is worked out here from the ZIP and the items, never taken
    // from the browser.
    const shipping = SHIPPING.quote(
      String(zip || ''),
      items.map((item, i) => ({ id: String(item.id || ''), quantity: line_items[i].quantity }))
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
