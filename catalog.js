/*
  House of Barfi — product catalog.

  This is the ONE place prices live. The website reads it to show the menu,
  and the checkout function (netlify/functions/create-checkout-session.js)
  reads it to charge the right amount, so a shopper can't change a price
  in their browser.

  To change a price or add an item, edit this file and push. Fields:
    name      what the customer sees
    price     US dollars
    cat       which menu section: boxes, mixes, barfee, kalakand, mithai, trays
    note      short detail under the name (pieces, weight), optional
    img       photo in /images, optional. Items without one show a plain
              color card until a photo is added, so add photos as you shoot them.
    color     main color of the sweet, used for that color card
*/
(function (root) {
  var CATALOG = {
    categories: [
      { id: 'mixes', name: 'Signature mixes' },
      { id: 'barfee', name: 'Barfee by the pound' },
      { id: 'kalakand', name: 'Kalakand & katli' },
      { id: 'mithai', name: 'Mithai & halwa' },
      { id: 'trays', name: 'Trays & gifting' }
    ],

    // The five flavors a shopper can choose from in "Build your box".
    builder: {
      productId: 'mixBarfi',
      slots: 10,
      flavors: [
        { id: 'khoya', name: 'Khoya', color: '#EFD9AE', img: 'images/pieces/khoya.jpg' },
        { id: 'kesar', name: 'Saffron', color: '#F08A24', img: 'images/pieces/kesar.jpg' },
        { id: 'mango', name: 'Mango', color: '#FFC63A', img: 'images/pieces/mango.jpg' },
        { id: 'pista', name: 'Pistachio', color: '#9CC45E', img: 'images/pieces/pista.jpg' },
        { id: 'coffee', name: 'Coffee', color: '#8A5A3C', img: 'images/pieces/coffee.jpg' }
      ]
    },

    products: {
      // Signature boxes (shown at the top of the page)
      classic: { name: 'Classic barfi box', price: 18, cat: 'boxes', note: '12 pieces', img: 'images/classic-barfi-box.jpg', color: '#EFD9AE',
        blurb: 'Milk barfi, cut thick and finished with a whisper of cardamom and pistachio. One flavor, done right.' },
      mixBarfi: { name: 'Mix barfi box', price: 19, cat: 'boxes', note: '10 pieces', img: 'images/mix-barfi-box.jpg', color: '#FFC63A',
        blurb: 'Khoya, saffron, mango, pistachio and coffee barfi in one box. Pack it our way or build your own.' },
      mix: { name: 'Mithai mix box', price: 20, cat: 'boxes', note: '16 pieces', img: 'images/mithai-mix-box.jpg', color: '#C99A3D',
        blurb: 'A tour of the counter: barfi, kalakand, laddoo, halwa and more, side by side. Good for gifting, better for sharing.' },

      // Signature mixes
      sixteenPcMix: { name: 'Signature 16pc Mix', price: 28, cat: 'mixes', note: '16 pieces', img: 'images/signature-16pc-mix.jpg', color: '#C99A3D' },
      ninePcMix: { name: 'Signature 9pc Mix', price: 17.5, cat: 'mixes', note: '9 pieces', color: '#E4C077' },
      tenPcMixedBarfee: { name: '10 pc. Mixed Barfee Box', price: 17, cat: 'mixes', note: '10 pieces', color: '#D9BE97' },

      // Barfee, sold by the pound
      khoyaBarfee: { name: 'Khoya Barfee', price: 17, cat: 'barfee', note: '1 lb', color: '#EFD9AE' },
      almondBarfee: { name: 'Almond Barfee', price: 17, cat: 'barfee', note: '1 lb', img: 'images/almond-barfee.jpg', color: '#E6CBA0' },
      pistaBarfee: { name: 'Pista Barfee', price: 17, cat: 'barfee', note: '1 lb', img: 'images/pista-barfee.jpg', color: '#A9CC6A' },
      coffeeBarfee: { name: 'Coffee Barfee', price: 17, cat: 'barfee', note: '1 lb', img: 'images/coffee-barfee.jpg', color: '#9A6A48' },
      mangoBarfee: { name: 'Mango Barfee', price: 17, cat: 'barfee', note: '1 lb', img: 'images/mango-barfee.jpg', color: '#FFC63A' },
      besanBarfee: { name: 'Besan Barfee', price: 16, cat: 'barfee', note: '1 lb', color: '#D9A44A' },

      // Kalakand & katli
      kalakand: { name: 'Kalakand', price: 16, cat: 'kalakand', color: '#F2E6C8' },
      coconutKalakand: { name: 'Pink Coconut Kalakand', price: 16, cat: 'kalakand', color: '#F3A9C2' },
      chocoKalakand: { name: 'Chocolate Coated Kalakand', price: 16, cat: 'kalakand', color: '#F2E6C8' },
      kajuKatli: { name: 'Kaju Katli', price: 18, cat: 'kalakand', color: '#ECE3D2' },

      // Mithai & halwa
      motichoorLaddoo: { name: 'Motichoor Laddoo', price: 15, cat: 'mithai', note: 'Smallest size', color: '#F5A623' },
      balushahi: { name: 'BaluShahi', price: 11, cat: 'mithai', note: '4 pieces', color: '#D99A3C' },
      habshiHalwa: { name: 'Habshi Halwa', price: 17, cat: 'mithai', color: '#6B4128' },
      patisa: { name: 'Patisa', price: 16, cat: 'mithai', color: '#EBCB8B' },
      gulabJamun: { name: 'Gulab Jamun', price: 16, cat: 'mithai', note: '8 pieces', color: '#8E3B1E' },
      kalaJamun: { name: 'Kala Jamun', price: 16, cat: 'mithai', note: '8 pieces', color: '#3D1A12' },
      kheerMohan: { name: 'Kheer Mohan', price: 13, cat: 'mithai', note: '4 pieces', color: '#F1DFAF' },
      coconutJamun: { name: 'Coconut Jamun', price: 13, cat: 'mithai', note: '5 pieces', color: '#8E3B1E' },
      milkCake: { name: 'Milk Cake', price: 18, cat: 'mithai', color: '#E2B979' },
      sohanHalwa: { name: 'Sohan Halwa', price: 17, cat: 'mithai', note: '4 pieces', color: '#A8642F' },
      chamCham: { name: 'Cham Cham', price: 18, cat: 'mithai', note: 'Per lb', color: '#F3A9C2' },
      rusgulla: { name: 'Rusgulla', price: 16, cat: 'mithai', note: '8 pieces', color: '#F7F1E3' },
      coconutCutlets: { name: 'Coconut Cutlets', price: 13, cat: 'mithai', color: '#F4EBDD' },
      paanRoll: { name: 'Paan Roll', price: 18, cat: 'mithai', note: '12 pieces', color: '#7FA85A' },

      // Trays & gifting
      goldenTray: { name: 'Mixed Mithai Golden Tray', price: 55, cat: 'trays', note: 'Smallest size', color: '#C99A3D' },
      goldBox3lb: { name: '3 Lb Gold Box Mixed Mithai', price: 44, cat: 'trays', note: '3 lb', color: '#E4C077' },
      twoPcBox: { name: '2pc Mithai Box', price: 7.75, cat: 'trays', note: '2 pieces, a party favor', color: '#F4EBDD' },
      fourPcWhite: { name: '4pc Mithai White Box', price: 10.75, cat: 'trays', note: '4 pieces', color: '#F7F1E3' },
      fourPcGolden: { name: '4pc Mithai Golden Box', price: 10.75, cat: 'trays', note: '4 pieces', color: '#E4C077' },
      fourPcPink: { name: '4pc Mithai Pink Box', price: 10.75, cat: 'trays', note: '4 pieces', color: '#F3A9C2' },
      fourPcBlue: { name: '4pc Mithai Blue Box', price: 10.75, cat: 'trays', note: '4 pieces', color: '#8FB3E0' },
      giftWrap: { name: 'Gift wrap your order', price: 8.95, cat: 'trays', note: 'Add-on, wraps your whole order', color: '#C0392B' }
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = CATALOG;
  } else {
    root.HOB_CATALOG = CATALOG;
  }
})(typeof self !== 'undefined' ? self : this);
