/*
  House of Barfi — item names and prices.

  The cart reads this file to show prices, and the checkout function
  (netlify/functions/create-checkout-session.js) reads it to charge them, so
  a shopper can't change a price in their browser.

  TO CHANGE A PRICE: change it here, and in the menu text in index.html.
  WHEN YOU ADD A MENU ITEM: add it here, and its weight in shipping.js.
*/
(function (root) {
  const CATALOG = {
    products: {
      classic: { name: 'Classic barfi box', price: 18, color: '#E8C9A8' },
      mix: { name: 'Mithai mix box', price: 20, color: '#7C9463' },
      mixBarfi: { name: 'Mix barfi box', price: 19, color: '#D9BE97' },
      sixteenPcMix: { name: 'Signature 16pc Mix', price: 28, color: '#C99A3D' },
      ninePcMix: { name: 'Signature 9pc Mix', price: 17.5, color: '#E4C077' },
      tenPcMixedBarfee: { name: '10 pc. Mixed Barfee Box', price: 17, color: '#D9BE97' },
      khoyaBarfee: { name: 'Khoya Barfee', price: 17, color: '#E8C9A8' },
      almondBarfee: { name: 'Almond Barfee', price: 17, color: '#D9BE97' },
      pistaBarfee: { name: 'Pista Barfee', price: 17, color: '#7C9463' },
      coffeeBarfee: { name: 'Coffee Barfee', price: 17, color: '#8A5A3C' },
      mangoBarfee: { name: 'Mango Barfee', price: 17, color: '#E8A94B' },
      besanBarfee: { name: 'Besan Barfee', price: 16, color: '#C99A3D' },
      kalakand: { name: 'Kalakand', price: 16, color: '#F0E6CE' },
      coconutKalakand: { name: 'Pink Coconut Kalakand', price: 16, color: '#C97B85' },
      chocoKalakand: { name: 'Chocolate Coated Kalakand', price: 16, color: '#5B3A29' },
      kajuKatli: { name: 'Kaju Katli', price: 18, color: '#E4C077' },
      motichoorLaddoo: { name: 'Motichoor Laddoo', price: 15, color: '#E4C077' },
      balushahi: { name: 'BaluShahi', price: 11, color: '#C99A3D' },
      habshiHalwa: { name: 'Habshi Halwa', price: 17, color: '#8A5A3C' },
      patisa: { name: 'Patisa', price: 16, color: '#E8C9A8' },
      gulabJamun: { name: 'Gulab Jamun', price: 16, color: '#5B1B2E' },
      kalaJamun: { name: 'Kala Jamun', price: 16, color: '#431422' },
      kheerMohan: { name: 'Kheer Mohan', price: 13, color: '#E4C077' },
      coconutJamun2: { name: 'Coconut Jamun', price: 13, color: '#F0E6CE' },
      milkCake: { name: 'Milk Cake', price: 18, color: '#EFE4CC' },
      sohanHalwa: { name: 'Sohan Halwa', price: 17, color: '#C99A3D' },
      chamCham2: { name: 'Cham Cham', price: 18, color: '#C97B85' },
      rusgulla: { name: 'Rusgulla', price: 16, color: '#F6EEDD' },
      coconutCutlets: { name: 'Coconut Cutlets', price: 13, color: '#EFE4CC' },
      goldenTray: { name: 'Mixed Mithai Golden Tray', price: 55, color: '#C99A3D' },
      goldBox3lb: { name: '3 Lb Gold Box Mixed Mithai', price: 44, color: '#E4C077' },
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = CATALOG;
  } else {
    root.HOB_CATALOG = CATALOG;
  }
})(typeof self !== 'undefined' ? self : this);
