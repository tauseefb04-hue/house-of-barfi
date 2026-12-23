/*
  House of Barfi — item names and prices.

  The cart reads this file to show prices, and the checkout function
  (netlify/functions/create-checkout-session.js) reads it to charge them, so
  a shopper can't change a price in their browser.

  TO CHANGE A PRICE: change it here. The page picks it up by itself.
  WHEN YOU ADD A MENU ITEM: add it here, and its weight in shipping.js.

    cat    where it shows: boxes (top of the page), or a menu section below
    note   size or piece count, optional
    img    photo, optional. Items without one are listed by name and price.
*/
(function (root) {
  const CATALOG = {
    // Menu sections, in the order they show.
    categories: [
      { id: 'barfee', name: 'Barfi by the pound' },
      { id: 'mithai', name: 'Laddoo, jamun and halwa' },
      { id: 'kalakand', name: 'Kalakand and katli' },
      { id: 'gifts', name: 'Mixed boxes and trays' }
    ],

    // "Build your own box": sold as the Mix barfi box, with the shopper's picks.
    builder: {
      productId: 'mixBarfi',
      slots: 10,
      flavors: [
        { id: 'khoya', name: 'Khoya', img: 'images/pieces/khoya.webp' },
        { id: 'kesar', name: 'Saffron', img: 'images/pieces/kesar.webp' },
        { id: 'mango', name: 'Mango', img: 'images/pieces/mango.webp' },
        { id: 'pista', name: 'Pistachio', img: 'images/pieces/pista.webp' },
        { id: 'coffee', name: 'Coffee', img: 'images/pieces/coffee.webp' }
      ]
    },

    products: {
      classic: { name: 'Classic barfi box', price: 18, cat: 'boxes', note: '12 pieces', img: 'images/classic-barfi-box.jpg',
        blurb: 'Milk barfi, cut thick. One flavor, done right.' },
      mix: { name: 'Mithai mix box', price: 20, cat: 'boxes', note: '16 pieces', img: 'images/mithai-mix-box.jpg',
        blurb: 'Barfi, kalakand, laddoo, halwa and more. The one to send as a gift.' },
      mixBarfi: { name: 'Mix barfi box', price: 19, cat: 'boxes', note: '10 pieces', img: 'images/mix-barfi-box.jpg',
        blurb: 'Khoya, saffron, mango, pistachio and coffee barfi, two of each.' },
      sixteenPcMix: { name: 'Signature 16pc Mix', price: 28, cat: 'gifts', note: '16 pieces' },
      ninePcMix: { name: 'Signature 9pc Mix', price: 17.5, cat: 'gifts', note: '9 pieces' },
      tenPcMixedBarfee: { name: '10 pc. Mixed Barfee Box', price: 17, cat: 'gifts', note: '10 pieces' },
      khoyaBarfee: { name: 'Khoya Barfee', price: 17, cat: 'barfee', note: '1 lb' },
      almondBarfee: { name: 'Almond Barfee', price: 17, cat: 'barfee', note: '1 lb', img: 'images/almond-barfee.jpg' },
      pistaBarfee: { name: 'Pista Barfee', price: 17, cat: 'barfee', note: '1 lb', img: 'images/pista-barfee.jpg' },
      coffeeBarfee: { name: 'Coffee Barfee', price: 17, cat: 'barfee', note: '1 lb', img: 'images/coffee-barfee.jpg' },
      mangoBarfee: { name: 'Mango Barfee', price: 17, cat: 'barfee', note: '1 lb', img: 'images/mango-barfee.jpg' },
      besanBarfee: { name: 'Besan Barfee', price: 16, cat: 'barfee', note: '1 lb' },
      kalakand: { name: 'Kalakand', price: 16, cat: 'kalakand' },
      coconutKalakand: { name: 'Pink Coconut Kalakand', price: 16, cat: 'kalakand', img: 'images/pink-coconut-kalakand.jpg' },
      chocoKalakand: { name: 'Chocolate Coated Kalakand', price: 16, cat: 'kalakand' },
      kajuKatli: { name: 'Kaju Katli', price: 18, cat: 'kalakand' },
      motichoorLaddoo: { name: 'Motichoor Laddoo', price: 15, cat: 'mithai', note: 'Smallest size', img: 'images/motichoor-laddoo.jpg' },
      balushahi: { name: 'Balushahi', price: 11, cat: 'mithai', note: '4 pieces' },
      habshiHalwa: { name: 'Habshi Halwa', price: 17, cat: 'mithai', img: 'images/habshi-halwa.jpg' },
      patisa: { name: 'Patisa', price: 16, cat: 'mithai' },
      gulabJamun: { name: 'Gulab Jamun', price: 16, cat: 'mithai', note: '8 pieces' },
      kalaJamun: { name: 'Kala Jamun', price: 16, cat: 'mithai', note: '8 pieces' },
      kheerMohan: { name: 'Kheer Mohan', price: 13, cat: 'mithai', note: '4 pieces' },
      coconutJamun2: { name: 'Coconut Jamun', price: 13, cat: 'mithai', note: '5 pieces' },
      milkCake: { name: 'Milk Cake', price: 18, cat: 'mithai' },
      sohanHalwa: { name: 'Sohan Halwa', price: 17, cat: 'mithai', note: '4 pieces' },
      chamCham2: { name: 'Cham Cham', price: 18, cat: 'mithai', note: 'Per lb' },
      rusgulla: { name: 'Rusgulla', price: 16, cat: 'mithai', note: '8 pieces' },
      coconutCutlets: { name: 'Coconut Cutlets', price: 13, cat: 'mithai' },
      goldenTray: { name: 'Mixed Mithai Golden Tray', price: 55, cat: 'gifts', note: 'Smallest size' },
      goldBox3lb: { name: '3 Lb Gold Box Mixed Mithai', price: 44, cat: 'gifts', note: '3 lb' },
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = CATALOG;
  } else {
    root.HOB_CATALOG = CATALOG;
  }
})(typeof self !== 'undefined' ? self : this);
