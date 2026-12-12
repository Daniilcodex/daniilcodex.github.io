const dishes = [
  [
    'caesar',
    'Цезарь с курицей',
    'Салат романо, куриное филе, пармезан, соус цезарь',
    590,
    '250 г',
    'Закуски',
  ],
  ['steak', 'Стейк из говядины', 'Говяжья вырезка, спаржа, томаты черри, демиглас', 1490, '340 г', 'Горячее'],
  ['pasta', 'Паста Карбонара', 'Спагетти с беконом, сливочным соусом и пармезаном', 690, '310 г', 'Горячее'],
  ['cake', 'Чизкейк Нью-Йорк', 'Нежный сливочный чизкейк с ягодным соусом', 450, '160 г', 'Десерты'],
  ['salmon', 'Лосось на гриле', 'Филе лосося, брокколи, лимон и оливковое масло', 1190, '280 г', 'Горячее'],
  ['soup', 'Тыквенный суп', 'Печёная тыква, сливки, тыквенные семечки', 430, '300 г', 'Супы'],
  ['coffee', 'Капучино', 'Двойной эспрессо и молоко с бархатной пенкой', 250, '250 мл', 'Напитки'],
  ['tea', 'Айс-ти Pause', 'Чёрный чай, апельсин, свежая мята и лёд', 320, '350 мл', 'Напитки'],
].map(([id, name, description, price, size, category]) => ({ id, name, description, price, size, category }));

// Dates in the café's time zone, always starting tomorrow.
function bookingDays(now = Date.now()) {
  const format = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Tallinn' });
  const today = Date.parse(format.format(now));
  return Array.from({ length: 14 }, (_, i) =>
    new Date(today + (i + 1) * 86400000).toISOString().slice(0, 10),
  );
}
if (typeof module !== 'undefined') module.exports = { dishes, bookingDays };
