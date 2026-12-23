// House of Barfi storefront: draws the menu from catalog.js, keeps the cart,
// prices shipping with shipping.js and sends the order to checkout.
{
  const { products, categories, builder } = HOB_CATALOG;
  const $ = (id) => document.getElementById(id);
  const usd = (n) => '$' + (Number.isInteger(n) ? n : n.toFixed(2));
  const money = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const src = (path) => '/' + path;
  const BOXES = ['mix', 'mixBarfi', 'classic'];
  const MAX_QTY = 99;

  // ---------- saved cart ----------
  // A line is { id, quantity, picks? }. picks holds the flavors of a build-your-own box.
  const KEY = 'hob-cart-v2';
  let cart = [];
  let zip = '';
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) || {};
    cart = (saved.cart || []).filter((line) => products[line.id] && line.quantity > 0);
    zip = /^\d{5}$/.test(saved.zip) ? saved.zip : '';
  } catch (err) { /* no saved cart, or storage is blocked */ }
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify({ cart, zip })); } catch (err) { /* storage is blocked */ }
  };

  const lineKey = (line) => line.id + (line.picks ? ':' + [...line.picks].sort().join() : '');
  function addToCart(id, quantity, picks) {
    const line = { id, quantity, ...(picks && { picks }) };
    const same = cart.find((other) => lineKey(other) === lineKey(line));
    if (same) same.quantity = Math.min(MAX_QTY, same.quantity + quantity);
    else cart.push(line);
    renderCart();
    openCart();
  }

  // ---------- products ----------
  const addButton = (id, small) =>
    `<button class="btn${small ? ' small' : ''}" type="button" data-add="${id}" aria-label="Add ${products[id].name} to cart">Add to cart</button>`;

  $('boxGrid').innerHTML = BOXES.map((id) => {
    const p = products[id];
    const half = p.img.replace('.jpg', '-800.jpg');
    return `<article class="box">
      <img src="${src(half)}" srcset="${src(half)} 800w, ${src(p.img)} 1600w" sizes="(max-width: 860px) 100vw, 390px" width="800" height="800" loading="lazy" alt="${p.name}">
      <h3>${p.name}</h3>
      <p class="price">${usd(p.price)}<small>${p.note}</small></p>
      <p>${p.blurb}</p>
      <div class="buy">
        <div class="qty" data-qty="${id}">
          <button type="button" data-step="-1" aria-label="One less ${p.name}">&minus;</button>
          <output aria-label="Quantity">1</output>
          <button type="button" data-step="1" aria-label="One more ${p.name}">+</button>
        </div>
        ${addButton(id)}
      </div>
    </article>`;
  }).join('');

  $('jump').innerHTML = categories.map((c) => `<a href="#menu-${c.id}">${c.name}</a>`).join('');
  $('menuSections').innerHTML = categories.map((c) => {
    const ids = Object.keys(products).filter((id) => products[id].cat === c.id);
    // Three or more photos get a row of big pictures. Fewer sit small in the list.
    const withPhoto = ids.filter((id) => products[id].img);
    const photos = withPhoto.length >= 3 ? withPhoto : [];
    const listed = ids.filter((id) => !photos.includes(id)).sort((a, b) => !products[a].img - !products[b].img);
    return `<section id="menu-${c.id}"><h3>${c.name}</h3>
      ${photos.length ? `<div class="photos">${photos.map((id) => {
        const p = products[id];
        return `<article><img src="${src(p.img)}" width="560" height="560" loading="lazy" alt="${p.name}">
          <h4>${p.name}</h4><p><b>${usd(p.price)}</b>${p.note ? ' &nbsp;' + p.note : ''}</p>${addButton(id, true)}</article>`;
      }).join('')}</div>` : ''}
      <div class="list">${listed.map((id) => {
        const p = products[id];
        return `<article>${p.img ? `<img src="${src(p.img)}" width="84" height="84" loading="lazy" alt="">` : ''}<div><h4>${p.name}</h4>${p.note ? `<small>${p.note}</small>` : ''}</div><b class="p">${usd(p.price)}</b>${addButton(id, true)}</article>`;
      }).join('')}</div></section>`;
  }).join('');

  document.querySelectorAll('[data-price]').forEach((el) => { el.textContent = usd(products[el.dataset.price].price); });
  document.querySelectorAll('[data-from]').forEach((el) => { el.textContent = usd(Math.min(...BOXES.map((id) => products[id].price))); });

  document.addEventListener('click', (event) => {
    const step = event.target.closest('.box [data-step]');
    if (step) {
      const out = step.parentElement.querySelector('output');
      out.textContent = Math.min(MAX_QTY, Math.max(1, Number(out.textContent) + Number(step.dataset.step)));
      return;
    }
    const add = event.target.closest('[data-add]');
    if (add) {
      const out = document.querySelector(`[data-qty="${add.dataset.add}"] output`);
      addToCart(add.dataset.add, out ? Number(out.textContent) : 1);
      if (out) out.textContent = 1;
    }
  });

  // ---------- build your own ----------
  let picks = [];
  const flavorOf = (id) => builder.flavors.find((f) => f.id === id);

  $('flavors').innerHTML = builder.flavors.map((f) => `<li>
    <img src="${src(f.img)}" width="64" height="64" loading="lazy" alt=""><b>${f.name}</b>
    <div class="qty"><button type="button" data-less="${f.id}" aria-label="Remove a ${f.name} piece">&minus;</button>
    <output data-count="${f.id}">0</output>
    <button type="button" data-more="${f.id}" aria-label="Add a ${f.name} piece">+</button></div></li>`).join('');
  $('tray').innerHTML = Array.from({ length: builder.slots }, () => '<span></span>').join('');

  function renderTray() {
    // Only redraw the places that changed, so only a new piece drops in.
    [...$('tray').children].forEach((slot, i) => {
      if ((slot.dataset.flavor || '') === (picks[i] || '')) return;
      slot.dataset.flavor = picks[i] || '';
      slot.innerHTML = picks[i] ? `<img src="${src(flavorOf(picks[i]).img)}" alt="${flavorOf(picks[i]).name}">` : '';
    });
    const left = builder.slots - picks.length;
    builder.flavors.forEach((f) => {
      const count = picks.filter((id) => id === f.id).length;
      document.querySelector(`[data-count="${f.id}"]`).textContent = count;
      document.querySelector(`[data-less="${f.id}"]`).disabled = count === 0;
      document.querySelector(`[data-more="${f.id}"]`).disabled = left === 0;
    });
    $('trayStatus').textContent = left === 0 ? 'Your box is full and ready.'
      : picks.length === 0 ? `Your box has room for ${builder.slots} pieces.`
      : `${left} more ${left === 1 ? 'piece' : 'pieces'} to go.`;
    $('trayAdd').disabled = left > 0;
    $('trayFill').hidden = left === 0;
    $('trayClear').hidden = picks.length === 0;
  }
  $('flavors').addEventListener('click', (event) => {
    const { more, less } = (event.target.closest('button') || { dataset: {} }).dataset;
    if (more && picks.length < builder.slots) picks.push(more);
    if (less) picks.splice(picks.lastIndexOf(less), 1);
    renderTray();
  });
  $('trayFill').addEventListener('click', () => {
    while (picks.length < builder.slots) {
      const count = (f) => picks.filter((id) => id === f.id).length;
      picks.push(builder.flavors.reduce((a, b) => (count(b) < count(a) ? b : a)).id);
    }
    renderTray();
  });
  $('trayClear').addEventListener('click', () => { picks = []; renderTray(); });
  $('trayAdd').addEventListener('click', () => {
    addToCart(builder.productId, 1, picks);
    picks = [];
    renderTray();
  });

  // ---------- cart ----------
  const shippingFor = (lines) => (zip.length === 5 ? HOB_SHIPPING.quote(zip, lines) : null);
  const describe = (chosen) => builder.flavors
    .map((f) => [f.name, chosen.filter((id) => id === f.id).length])
    .filter(([, n]) => n).map(([name, n]) => `${name} ×${n}`).join(', ');

  function renderCart() {
    save();
    const count = cart.reduce((n, line) => n + line.quantity, 0);
    const subtotal = cart.reduce((n, line) => n + line.quantity * products[line.id].price, 0);
    $('cartCount').textContent = count;
    $('cartBar').hidden = count === 0;
    document.body.classList.toggle('has-cart', count > 0);
    $('cartBarText').textContent = `${count} ${count === 1 ? 'item' : 'items'}, ${money(subtotal)}`;
    $('cartFoot').hidden = count === 0;

    $('cartLines').innerHTML = count === 0
      ? '<div class="empty"><p>Your cart is empty.</p><button class="btn" type="button" data-close>See the boxes</button></div>'
      : cart.map((line, i) => {
        const p = products[line.id];
        return `<div class="cart-line"><h3>${p.name}${line.picks ? ', your picks' : ''}</h3><b>${money(p.price * line.quantity)}</b>
          ${line.picks ? `<p>${describe(line.picks)}</p>` : ''}
          <div class="qty"><button type="button" data-line="${i}" data-by="-1" aria-label="One less ${p.name}">&minus;</button>
          <output>${line.quantity}</output><button type="button" data-line="${i}" data-by="1" aria-label="One more ${p.name}">+</button></div>
          <button class="link" type="button" data-remove="${i}" aria-label="Remove ${p.name}">Remove</button></div>`;
      }).join('');

    $('subtotal').textContent = money(subtotal);
    const quote = count ? shippingFor(cart) : null;
    $('shipping').textContent = quote ? money(quote.cents / 100) : 'Enter ZIP code';
    $('total').textContent = quote ? money(subtotal + quote.cents / 100) : '';

    const one = shippingFor([{ id: 'mixBarfi', quantity: 1 }]);
    const wrongZip = zip.length === 5 && !one;
    $('zipTopResult').textContent = one ? `One small box ships to ${zip} for ${money(one.cents / 100)}.`
      : wrongZip ? "We don't recognize that ZIP code. Please check it."
      : 'Type a 5-digit ZIP code to see the price for one box.';
    $('cartError').textContent = wrongZip ? "We don't recognize that ZIP code. Please check it." : '';
  }

  $('cartLines').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.remove) cart.splice(Number(button.dataset.remove), 1);
    else if (button.dataset.line) {
      const line = cart[Number(button.dataset.line)];
      line.quantity = Math.min(MAX_QTY, line.quantity + Number(button.dataset.by));
      cart = cart.filter((l) => l.quantity > 0);
    } else return;
    renderCart();
  });

  const zipInputs = document.querySelectorAll('[data-zip]');
  zipInputs.forEach((input) => {
    input.value = zip;
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\D/g, '').slice(0, 5);
      zip = input.value;
      zipInputs.forEach((other) => { if (other !== input) other.value = zip; });
      renderCart();
    });
  });

  function openCart() { if (!$('cart').open) $('cart').showModal(); }
  $('cartOpen').addEventListener('click', openCart);
  $('cartBar').addEventListener('click', openCart);
  document.querySelectorAll('dialog').forEach((dialog) => dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target.closest('[data-close]')) dialog.close();
  }));

  function showNote(title, text) {
    $('noteTitle').textContent = title;
    $('noteText').textContent = text;
    $('note').showModal();
  }

  // ---------- checkout ----------
  $('checkout').addEventListener('click', async () => {
    if (!shippingFor(cart)) {
      $('cartError').textContent = 'Please enter your 5-digit delivery ZIP code first.';
      $('zipCart').focus();
      return;
    }
    const button = $('checkout');
    button.disabled = true;
    button.textContent = 'Opening checkout…';
    try {
      const response = await fetch('/.netlify/functions/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cart, zip })
      });
      const data = await response.json();
      if (!response.ok || !data.url) throw new Error(data.error);
      window.location.href = data.url;
    } catch (err) {
      $('cartError').textContent = "Checkout didn't open. Please try again, or call (929) 461-1044 and we'll take your order.";
      button.disabled = false;
      button.textContent = 'Go to checkout';
    }
  });
  // Coming back with the browser's Back button restores the page as it was left.
  window.addEventListener('pageshow', () => {
    $('checkout').disabled = false;
    $('checkout').textContent = 'Go to checkout';
  });

  // Stripe sends the shopper back here with ?success or ?canceled.
  const params = new URLSearchParams(window.location.search);
  if (params.get('success') === 'true') {
    cart = [];
    showNote('Thank you for your order', "Your payment went through. We'll be in touch to confirm the details.");
  } else if (params.get('canceled') === 'true') {
    showNote('Nothing was charged', 'Your cart is still saved if you want to try again.');
  }
  if (params.has('success') || params.has('canceled')) window.history.replaceState({}, '', window.location.pathname);

  renderTray();
  renderCart();
}
