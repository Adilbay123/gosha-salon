// Начальные данные салона GOSHA (услуги, мастера, отзывы, акции)
// и генератор демо-записей для аналитики.
import { addDays, toMin, toTime } from '../logic/dates.js';
import { CLOSE_MIN } from '../logic/slots.js';

export const SERVICES = [
  { id: 1, category: 'hair', icon: '✂️', price: 800, duration: 60,
    name_ky: 'Аялдардын чачын кыркуу', name_ru: 'Женская стрижка',
    desc_ky: 'Консультация, чач жуу, кыркуу жана жеңил жасалга.', desc_ru: 'Консультация, мытьё головы, стрижка и лёгкая укладка.' },
  { id: 2, category: 'hair', icon: '💈', price: 500, duration: 30,
    name_ky: 'Эркектердин чачын кыркуу', name_ru: 'Мужская стрижка',
    desc_ky: 'Классикалык же заманбап кыркуу, жуу жана жасалга.', desc_ru: 'Классическая или модельная стрижка, мытьё и укладка.' },
  { id: 3, category: 'hair', icon: '🎨', price: 3000, duration: 120,
    name_ky: 'Чачты боёо', name_ru: 'Окрашивание волос',
    desc_ky: 'Бир түстүү боёо, кам көрүүчү каражаттар менен.', desc_ru: 'Окрашивание в один тон с уходовыми средствами.' },
  { id: 4, category: 'hair', icon: '💨', price: 700, duration: 60,
    name_ky: 'Чач жасалгасы', name_ru: 'Укладка',
    desc_ky: 'Майрамдык же күнүмдүк жасалга.', desc_ru: 'Праздничная или повседневная укладка.' },
  { id: 5, category: 'hair', icon: '🌿', price: 4500, duration: 150,
    name_ky: 'Кератин менен калыбына келтирүү', name_ru: 'Кератиновое восстановление',
    desc_ky: 'Чачты түздөйт, жылтырак жана жумшак кылат.', desc_ru: 'Выпрямляет волосы, придаёт блеск и мягкость.' },
  { id: 6, category: 'nails', icon: '💅', price: 1000, duration: 90,
    name_ky: 'Маникюр + гель-лак', name_ru: 'Маникюр + гель-лак',
    desc_ky: 'Аппараттык маникюр жана гель-лак менен жабуу.', desc_ru: 'Аппаратный маникюр и покрытие гель-лаком.' },
  { id: 7, category: 'nails', icon: '🦶', price: 1300, duration: 90,
    name_ky: 'Педикюр', name_ru: 'Педикюр',
    desc_ky: 'Толук педикюр жана жабуу.', desc_ru: 'Полный педикюр с покрытием.' },
  { id: 8, category: 'nails', icon: '💎', price: 1800, duration: 120,
    name_ky: 'Тырмак узартуу', name_ru: 'Наращивание ногтей',
    desc_ky: 'Гель менен узартуу жана дизайн.', desc_ru: 'Наращивание гелем и дизайн.' },
  { id: 9, category: 'makeup', icon: '💄', price: 1500, duration: 60,
    name_ky: 'Кечки макияж', name_ru: 'Вечерний макияж',
    desc_ky: 'Майрамга же иш-чарага туруктуу макияж.', desc_ru: 'Стойкий макияж для праздника или мероприятия.' },
  { id: 10, category: 'makeup', icon: '👰', price: 3500, duration: 90,
    name_ky: 'Үйлөнүү тоюна макияж', name_ru: 'Свадебный макияж',
    desc_ky: 'Келинге макияж, сыноо жана кирпик кошулат.', desc_ru: 'Макияж невесты, включая ресницы.' },
  { id: 11, category: 'brows', icon: '✏️', price: 600, duration: 30,
    name_ky: 'Каш оңдоо жана боёо', name_ru: 'Коррекция и окрашивание бровей',
    desc_ky: 'Каштын формасын тандоо, оңдоо жана боёо.', desc_ru: 'Подбор формы, коррекция и окрашивание.' },
  { id: 12, category: 'brows', icon: '👁️', price: 1200, duration: 60,
    name_ky: 'Кирпикти ламинациялоо', name_ru: 'Ламинирование ресниц',
    desc_ky: 'Кирпиктер узун жана ийилген көрүнөт.', desc_ru: 'Ресницы выглядят длиннее и с изгибом.' },
  { id: 13, category: 'brows', icon: '🦋', price: 1800, duration: 120,
    name_ky: 'Кирпик узартуу', name_ru: 'Наращивание ресниц',
    desc_ky: 'Классика же 2D көлөм.', desc_ru: 'Классика или 2D-объём.' },
  { id: 14, category: 'face', icon: '🧖‍♀️', price: 1800, duration: 60,
    name_ky: 'Бетти тазалоо', name_ru: 'Чистка лица',
    desc_ky: 'Комбинацияланган тазалоо жана маска.', desc_ru: 'Комбинированная чистка и маска.' },
  { id: 15, category: 'face', icon: '🌸', price: 2000, duration: 60,
    name_ky: 'Бетке кам көрүү', name_ru: 'Уходовая процедура для лица',
    desc_ky: 'Нымдатуу, азыктандыруу жана массаж.', desc_ru: 'Увлажнение, питание и массаж лица.' },
].map((s) => ({ ...s, photo_url: '', active: true }));

// Филиалы. Адреса — примеры: администратор меняет их в панели «Филиалдар».
export const BRANCHES = [
  { id: 1, name_ky: 'GOSHA — Борбор', name_ru: 'GOSHA — Центр',
    address_ky: 'Бишкек ш., Чүй пр., 100', address_ru: 'г. Бишкек, пр. Чуй, 100', phone: '+996700119590' },
  { id: 2, name_ky: 'GOSHA — Асанбай', name_ru: 'GOSHA — Асанбай',
    address_ky: 'Бишкек ш., Асанбай мкр., 25', address_ru: 'г. Бишкек, мкр. Асанбай, 25', phone: '+996700119590' },
].map((b) => ({ ...b, active: true }));

export const MASTERS = [
  { id: 1, branch_id: 1, name: 'Айгерим Садыкова', categories: ['hair'], experience: 7, color: '#E75480',
    role_ky: 'Стилист-чачтарач', role_ru: 'Стилист-парикмахер' },
  { id: 2, branch_id: 2, name: 'Тимур Алиев', categories: ['hair'], experience: 4, color: '#8B1E3F',
    role_ky: 'Барбер', role_ru: 'Барбер' },
  { id: 3, branch_id: 1, name: 'Бермет Асанова', categories: ['nails'], experience: 5, color: '#C9A227',
    role_ky: 'Маникюр чебери', role_ru: 'Мастер маникюра' },
  { id: 4, branch_id: 1, name: 'Динара Токтогулова', categories: ['makeup', 'brows'], experience: 6, color: '#D9668F',
    role_ky: 'Визажист', role_ru: 'Визажист' },
  { id: 5, branch_id: 2, name: 'Камила Исмаилова', categories: ['brows'], experience: 3, color: '#B04A6E',
    role_ky: 'Лэшмейкер, бровист', role_ru: 'Лэшмейкер, бровист' },
  { id: 6, branch_id: 2, name: 'Элнура Жумабаева', categories: ['face'], experience: 8, color: '#A8576F',
    role_ky: 'Косметолог', role_ru: 'Косметолог' },
].map((m) => ({ ...m, photo_url: '', active: true }));

export const REVIEWS = [
  { id: 1, master_id: 1, client_name: 'Нургуль', rating: 5, text: 'Эң сонун кыркуу! Айгеримге чоң рахмат.', daysAgo: 3 },
  { id: 2, master_id: 1, client_name: 'Алина', rating: 5, text: 'Лучший мастер, хожу только к ней.', daysAgo: 12 },
  { id: 3, master_id: 1, client_name: 'Сезим', rating: 4, text: 'Жакшы болду, бир аз күтүп калдым.', daysAgo: 20 },
  { id: 4, master_id: 2, client_name: 'Азамат', rating: 5, text: 'Быстро и аккуратно, рекомендую.', daysAgo: 5 },
  { id: 5, master_id: 2, client_name: 'Бакыт', rating: 4, text: 'Жакшы барбер.', daysAgo: 30 },
  { id: 6, master_id: 3, client_name: 'Айпери', rating: 5, text: 'Маникюр 3 жумага чейин турду!', daysAgo: 2 },
  { id: 7, master_id: 3, client_name: 'Камила', rating: 5, text: 'Очень аккуратная работа и приятная атмосфера.', daysAgo: 9 },
  { id: 8, master_id: 4, client_name: 'Жылдыз', rating: 5, text: 'Тойго макияж абдан кооз болду.', daysAgo: 7 },
  { id: 9, master_id: 4, client_name: 'Диана', rating: 4, text: 'Красиво, но хотелось чуть ярче.', daysAgo: 15 },
  { id: 10, master_id: 5, client_name: 'Асель', rating: 5, text: 'Кирпиктер табигый көрүнөт, рахмат!', daysAgo: 4 },
  { id: 11, master_id: 6, client_name: 'Чолпон', rating: 5, text: 'После чистки кожа как новая.', daysAgo: 6 },
  { id: 12, master_id: 6, client_name: 'Гулзат', rating: 5, text: 'Абдан жумшак колдор, сунуштайм.', daysAgo: 18 },
];

export const PROMOS = [
  { id: 'wed', icon: '💅', ky: { title: 'Шаршемби — маникюр күнү', text: 'Ар шаршемби маникюрга −20%' },
    ru: { title: 'Среда — день маникюра', text: 'Каждую среду −20% на маникюр' } },
  { id: 'first', icon: '🎁', ky: { title: 'Биринчи келүү', text: 'Жаңы кардарларга бардык кызматка −10%' },
    ru: { title: 'Первый визит', text: 'Новым клиентам −10% на любую услугу' } },
  { id: 'loyal', icon: '⭐', ky: { title: 'Ар бир 5-келүү', text: '5-келүүдө −20% арзандатуу' },
    ru: { title: 'Каждый 5-й визит', text: 'На 5-й визит скидка −20%' } },
];

// ---------------- Генератор демо-записей ----------------

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CLIENT_NAMES = ['Айгерим', 'Нургуль', 'Айпери', 'Жылдыз', 'Бермет', 'Асель', 'Динара', 'Камила',
  'Мээрим', 'Алина', 'Сезим', 'Чолпон', 'Гулзат', 'Айжан', 'Элнура', 'Назира', 'Каныкей', 'Адина',
  'Айдана', 'Диана', 'Бакыт', 'Тимур', 'Азамат', 'Эрлан', 'Айсулуу', 'Толгонай', 'Бегимай', 'Жибек',
  'Нурай', 'Аруузат', 'Венера', 'Анара', 'Самара', 'Мадина', 'Эльвира', 'Айзада', 'Гулнара', 'Курманжан',
  'Салтанат', 'Махабат'];

/**
 * Генерирует записи за последние 60 дней и на 7 дней вперёд.
 * dayOffset — смещение от сегодняшнего дня (нужно для SQL-сида).
 */
export function generateDemoBookings(today, seed = 2026) {
  const rnd = mulberry32(seed);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const clients = CLIENT_NAMES.map((name, i) => ({
    name,
    phone: '+996700' + String(100000 + ((i * 7919) % 900000)).padStart(6, '0'),
  }));
  const bookings = [];
  let n = 0;
  for (let offset = -60; offset <= 7; offset++) {
    const date = addDays(today, offset);
    for (const m of MASTERS) {
      const services = SERVICES.filter((s) => m.categories.includes(s.category));
      const count = offset > 0 ? Math.floor(rnd() * 3) : 1 + Math.floor(rnd() * 4);
      let cursor = toMin('09:00') + Math.floor(rnd() * 5) * 30;
      for (let i = 0; i < count; i++) {
        const s = pick(services);
        if (cursor + s.duration > CLOSE_MIN) break;
        // постоянные клиенты встречаются чаще
        const c = clients[Math.floor(rnd() * rnd() * clients.length)];
        let status;
        const r = rnd();
        if (offset < 0) status = r < 0.88 ? 'done' : 'cancelled';
        else if (offset === 0) status = r < 0.5 ? 'done' : 'confirmed';
        else status = r < 0.5 ? 'pending' : r < 0.94 ? 'confirmed' : 'cancelled';
        n += 1;
        bookings.push({
          id: `demo-${n}`,
          client_name: c.name,
          phone: c.phone,
          service_id: s.id,
          master_id: m.id,
          branch_id: m.branch_id,
          date,
          dayOffset: offset,
          time: toTime(cursor),
          duration: s.duration,
          price: s.price,
          status,
          comment: '',
          created_at: new Date().toISOString(),
        });
        cursor += s.duration + Math.floor(rnd() * 3) * 30;
      }
    }
  }
  return bookings;
}
