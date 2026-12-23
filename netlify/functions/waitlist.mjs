// Saves waitlist signups to Netlify Blobs, one entry per email address.
// See them in Netlify under the project's Blobs tab, store "waitlist".
import { getStore } from '@netlify/blobs';

export default async (request) => {
  if (request.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });

  const form = new URLSearchParams(await request.text());
  if (form.get('bot-field')) return new Response(null, { status: 204 });

  const email = (form.get('email') || '').trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return new Response('Please enter a valid email', { status: 400 });
  }

  const zip = form.get('zip') || '';
  await getStore('waitlist').setJSON(encodeURIComponent(email), {
    email,
    zip: /^\d{5}$/.test(zip) ? zip : '',
    source: (form.get('source') || 'direct').slice(0, 40),
    joined: new Date().toISOString()
  });
  return new Response(null, { status: 204 });
};
