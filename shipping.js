/*
  House of Barfi — shipping prices.

  Shipping is priced like the post office does it: by how far the package
  goes (USPS zone, worked out from the customer's ZIP) and how much it weighs.
  The cart reads this file to show the price, and the checkout function
  (netlify/functions/create-checkout-session.js) reads it to charge it.

  WHEN USPS CHANGES ITS PRICES: replace the numbers in RATES.
    Source: USPS Notice 123, "Priority Mail Retail", https://pe.usps.com
    These are the October 4, 2026 prices, which include the holiday add-on
    that ends January 17, 2027.

  IF YOU SHIP FROM SOMEWHERE ELSE: replace ZONES with the chart for the first
  3 digits of the new ZIP, from https://postcalc.usps.com/DomesticZoneChart

  WHEN YOU ADD A MENU ITEM: add its weight in pounds to WEIGHTS.
*/
(function (root) {
  const ORIGIN_ZIP = '11428';

  // Box, padding and tape, in pounds, added once per package.
  const PACKING_LB = 0.5;

  // The heaviest single package we price. Bigger orders are split up.
  const MAX_PACKAGE_LB = 20;

  // Dollars. One row per pound (1 lb first), one column per zone (1 to 9).
  const RATES = [
    [11.50, 12.00, 12.15, 12.40, 14.05, 15.50, 16.60, 17.95, 35.25],
    [12.45, 13.15, 13.95, 14.85, 17.85, 19.15, 20.45, 22.55, 43.40],
    [12.95, 13.80, 14.50, 15.65, 19.05, 21.95, 24.85, 28.10, 54.45],
    [14.25, 14.85, 15.85, 17.15, 22.85, 27.45, 30.50, 33.95, 65.05],
    [15.10, 15.75, 16.85, 18.30, 24.20, 29.10, 34.80, 39.00, 75.10],
    [15.70, 16.15, 17.25, 19.00, 25.35, 31.75, 39.10, 43.95, 85.05],
    [16.35, 16.85, 17.90, 19.85, 27.20, 34.40, 43.25, 48.85, 94.75],
    [17.05, 17.30, 18.40, 20.50, 28.50, 37.20, 47.45, 53.80, 104.60],
    [17.65, 17.95, 18.90, 21.65, 29.55, 39.80, 51.55, 58.55, 114.05],
    [18.60, 19.05, 20.00, 22.55, 30.75, 42.70, 55.65, 63.40, 123.65],
    [19.95, 20.55, 21.55, 24.15, 34.25, 47.95, 62.15, 70.55, 135.65],
    [20.75, 21.25, 22.15, 25.05, 35.40, 50.85, 66.50, 75.60, 145.60],
    [21.60, 22.00, 22.75, 25.65, 36.80, 53.70, 70.95, 80.85, 156.05],
    [22.45, 22.65, 23.35, 26.60, 38.30, 56.80, 75.55, 86.10, 166.40],
    [23.25, 23.45, 24.20, 27.50, 39.95, 59.35, 79.10, 90.25, 174.65],
    [24.15, 24.35, 25.05, 28.55, 41.85, 62.15, 83.20, 95.15, 184.35],
    [25.00, 25.30, 25.85, 29.75, 43.95, 65.25, 87.30, 99.95, 193.90],
    [25.80, 26.10, 26.70, 31.00, 46.30, 68.55, 91.45, 104.80, 203.50],
    [26.30, 26.65, 27.75, 31.55, 48.40, 71.65, 94.95, 108.95, 211.80],
    [26.80, 27.05, 28.80, 32.35, 51.25, 75.05, 98.85, 113.70, 221.25]
  ];

  // USPS zone for the first 3 digits of the customer's ZIP, shipping from 114xx.
  // Chart effective December 1, 2026.
  const ZONES = {
    1: '005 066 068-077 079 088-089 100-118',
    2: '010-013 015-016 028-029 060-065 067 078 080-087 119 122-127 137 139 175-176 178-187 189-198 219',
    3: '014 017-027 030-034 036-041 050-058 120-121 128-136 138 140 144-149 155-159 162-163 166-174 177 188 199-212 214-218 220-227 231-232 235-237 254 267',
    4: '035 042-049 059 141-143 150-154 160-161 164-165 228-230 233-234 238-253 255-266 268 270-286 288 292-293 295 297 376 403 405 408-418 430-459 468 473 480-489 492',
    // 090-099 and 962-966 are military addresses, which USPS prices as zone 5.
    5: '090-099 287 289-291 294 296 298-324 326-329 335 338 344 346-347 350-352 354-364 367-375 377-386 388 397-402 404 406-407 420-427 460-467 469-472 474-479 490-491 493-499 501 506-507 520-528 530-532 534-535 537-549 556 559 600-620 622-631 633-639 650-652 654 723-724 962-966',
    6: '325 330-334 336-337 339-342 349 365-366 387 389-396 500 502-505 508-516 550-551 553-555 557-558 560-567 570-575 580-584 640-641 644-649 653 655-658 660-662 664-676 680-681 683-689 692 700-701 703-708 710-714 716-722 725-731 734 737 740-741 743-759 762 773 775-777',
    7: '006-009 576-577 585-588 591-593 595 677-679 690-691 693 733 735-736 738-739 760-761 763-770 772 774 778-797 800-812 816 820 822-823 826-828 875 877 881-882 884',
    8: '590 594 596-599 798-799 813-815 821 824-825 829-838 840-847 850-853 855-857 859-860 863-865 870-871 873-874 876 878-880 883 885 889-891 893-895 897-898 900-908 910-928 930-961 967-968 970-986 988-999',
    9: '969'
  };

  // Pounds of sweets in each menu item (Shaheen's listed shipping weights).
  // Items marked "estimate" aren't in Shaheen's list.
  const WEIGHTS = {
    classic: 1, // estimate, 12 pieces
    mixBarfi: 1, // estimate, 10 pieces
    mix: 2, // estimate, 16 pieces
    sixteenPcMix: 2,
    ninePcMix: 1,
    tenPcMixedBarfee: 1,
    khoyaBarfee: 1,
    almondBarfee: 1,
    pistaBarfee: 1,
    coffeeBarfee: 1,
    mangoBarfee: 1,
    besanBarfee: 1,
    kalakand: 1,
    coconutKalakand: 1,
    chocoKalakand: 1,
    kajuKatli: 1,
    motichoorLaddoo: 1,
    balushahi: 1,
    habshiHalwa: 1,
    patisa: 1,
    gulabJamun: 1,
    kalaJamun: 1,
    kheerMohan: 1,
    coconutJamun2: 1,
    milkCake: 1,
    sohanHalwa: 1,
    chamCham2: 1,
    rusgulla: 1,
    coconutCutlets: 1,
    goldenTray: 3,
    goldBox3lb: 3
  };

  const zoneByPrefix = {};
  Object.keys(ZONES).forEach((zone) => {
    ZONES[zone].split(' ').forEach((range) => {
      const [from, to = from] = range.split('-');
      for (let n = Number(from); n <= Number(to); n++) {
        zoneByPrefix[String(n).padStart(3, '0')] = Number(zone);
      }
    });
  });

  // USPS zone (1-9) for a 5-digit ZIP, or null if it isn't one USPS delivers to.
  function zoneForZip(zip) {
    if (!/^\d{5}$/.test(zip)) return null;
    // Most Pacific 969xx ZIPs, such as Guam, are zone 8. Only a few are zone 9.
    if (zip.startsWith('969')) {
      const n = Number(zip);
      const zone9 = (n >= 96939 && n <= 96944) || n === 96960 || n === 96970;
      return zone9 ? 9 : 8;
    }
    return zoneByPrefix[zip.slice(0, 3)] || null;
  }

  // items: [{ id, quantity }]. Returns { zip, zone, pounds, packages, cents },
  // or null if the ZIP isn't valid. Throws if an item has no weight.
  function quote(zip, items) {
    const zone = zoneForZip(zip);
    if (!zone) return null;

    let sweets = 0;
    items.forEach(({ id, quantity }) => {
      if (!Object.prototype.hasOwnProperty.call(WEIGHTS, id)) throw new Error(`No shipping weight for item: ${id}`);
      sweets += WEIGHTS[id] * quantity;
    });

    let cents = 0;
    let pounds = 0;
    let packages = 0;
    while (sweets > 0) {
      const inThisBox = Math.min(sweets, MAX_PACKAGE_LB - PACKING_LB);
      const billed = Math.ceil(inThisBox + PACKING_LB); // USPS rounds up to the next pound
      cents += Math.round(RATES[billed - 1][zone - 1] * 100);
      pounds += billed;
      packages += 1;
      sweets -= inThisBox;
    }
    return { zip, zone, pounds, packages, cents };
  }

  const SHIPPING = { ORIGIN_ZIP, WEIGHTS, zoneForZip, quote };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SHIPPING;
  } else {
    root.HOB_SHIPPING = SHIPPING;
  }
})(typeof self !== 'undefined' ? self : this);
