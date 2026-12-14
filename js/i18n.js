// Переводы интерфейса: кыргызский (ky) и русский (ru)

const dict = {
  ky: {
    tagline: 'Сулуулук салону',
    nav_home: 'Башкы', nav_services: 'Кызматтар', nav_masters: 'Чеберлер', nav_bookings: 'Жазылуулар', nav_profile: 'Профиль',
    hero_title: 'Сулуулугуңузга кам көрөбүз',
    hero_text: 'Бишкектеги заманбап салон. Онлайн жазылып, ыңгайлуу убакытты тандаңыз.',
    book_now: 'Жазылуу', all_services: 'Бардык кызматтар', see_all: 'Баары',
    promos: 'Акциялар', categories: 'Категориялар', popular: 'Популярдуу кызматтар', our_masters: 'Биздин чеберлер',
    next_visit: 'Кийинки жазылууңуз',
    cat_all: 'Баары', cat_hair: 'Чач', cat_nails: 'Тырмак', cat_makeup: 'Макияж', cat_brows: 'Каш жана кирпик', cat_face: 'Бетке кам көрүү',
    search_ph: 'Кызматты издөө…', sort_popular: 'Популярдуу', sort_price_asc: 'Арзанынан баштап', sort_price_desc: 'Кымбатынан баштап', sort_duration: 'Узактыгы боюнча',
    nothing_found: 'Эч нерсе табылган жок', min: 'мүн', som: 'сом', price: 'Баасы', duration: 'Узактыгы',
    masters_for_service: 'Бул кызматты аткарган чеберлер', book_service: 'Бул кызматка жазылуу',
    experience: 'Тажрыйбасы', years: 'жыл', reviews: 'Пикирлер', no_reviews: 'Азырынча пикир жок. Биринчи болуңуз!',
    leave_review: 'Пикир калтыруу', your_name: 'Атыңыз', your_rating: 'Баа', your_review: 'Пикириңиз', send: 'Жөнөтүү',
    review_thanks: 'Пикириңиз үчүн рахмат!', master_services: 'Чебердин кызматтары', book_master: 'Бул чеберге жазылуу',
    booking_title: 'Онлайн жазылуу', step_service: 'Кызматты тандаңыз', step_master: 'Чеберди тандаңыз', step_datetime: 'Күнү жана убактысы',
    step_contacts: 'Байланыш маалыматы', choose: '— Тандаңыз —', date: 'Күнү', time: 'Убактысы', free_slots: 'Бош убакыттар',
    choose_master_first: 'Адегенде кызматты, чеберди жана күндү тандаңыз', no_slots: 'Бул күнү бош убакыт жок. Башка күндү тандаңыз.',
    phone: 'Телефон', phone_ph: '+996 555 123 456', comment: 'Кошумча (милдеттүү эмес)', comment_ph: 'Мисалы: чачым узун',
    confirm_booking: 'Жазылууну ырастоо', total: 'Жалпы', booking_success: 'Сиз ийгиликтүү жазылдыңыз!',
    booking_success_text: 'Администратор жазылууну ырастайт. Келгениңизди күтөбүз!',
    add_calendar: 'Календарга кошуу', my_bookings: 'Менин жазылууларым', write_whatsapp: 'WhatsApp аркылуу жазуу',
    enter_phone: 'Жазылууларды көрүү үчүн телефон номериңизди жазыңыз', show: 'Көрсөтүү', upcoming: 'Алдыдагы', history: 'Тарых',
    no_bookings: 'Жазылуулар жок', reschedule: 'Убакытты өзгөртүү', cancel_booking: 'Жокко чыгаруу',
    confirm_cancel: 'Бул жазылууну жокко чыгарасызбы?', cancelled_ok: 'Жазылуу жокко чыгарылды', rescheduled_ok: 'Убакыт өзгөртүлдү',
    save: 'Сактоо', cancel: 'Жокко чыгаруу', close: 'Жабуу', yes: 'Ооба', no: 'Жок', edit: 'Өзгөртүү', delete: 'Өчүрүү', add: 'Кошуу',
    loyalty_title: 'Бонус программасы', loyalty_text: 'Ар бир 5-келүүдө −20% арзандатуу',
    loyalty_left: 'Арзандатууга чейин дагы {n} келүү', loyalty_next: 'Кийинки келүүңүз −20% арзандатуу менен! 🎉', visits: 'келүү',
    status_pending: 'Күтүүдө', status_confirmed: 'Ырасталды', status_done: 'Аткарылды', status_cancelled: 'Жокко чыгарылды',
    profile_title: 'Профиль', language: 'Тил', my_data: 'Менин маалыматым', not_saved: 'Маалымат сакталган эмес. Биринчи жазылууда сакталат.',
    clear_data: 'Маалыматты тазалоо', favorites: 'Тандалмалар', no_favorites: 'Тандалмалар жок. ♡ белгисин басыңыз.',
    contacts: 'Байланыш', address: 'Дарек', address_val: 'Бишкек ш., Чүй пр., 100', work_hours: 'Иш убактысы', work_hours_val: 'Күн сайын 09:00–20:00',
    call: 'Чалуу', map: '2GIS картасы', admin_panel: 'Администратор панели', demo_mode: 'Демо режим: маалымат ушул телефондо гана сакталат',
    db_mode: 'Маалымат базасы туташкан', app_version: 'Версия',
    // Админ
    admin_login: 'Администратор катары кирүү', email: 'Email', password: 'Сырсөз', login: 'Кирүү', logout: 'Чыгуу',
    login_error: 'Email же сырсөз туура эмес', demo_password_hint: 'Демо режимде сырсөз: admin',
    tab_analytics: 'Аналитика', tab_bookings: 'Жазылуулар', tab_services: 'Кызматтар', tab_masters: 'Чеберлер',
    period_today: 'Бүгүн', period_7: '7 күн', period_30: '30 күн', period_all: 'Баары',
    kpi_revenue: 'Киреше', kpi_bookings: 'Жазылуулар', kpi_avg: 'Орточо чек', kpi_cancel: 'Жокко чыгаруу',
    kpi_new: 'Жаңы кардарлар', kpi_returning: 'Туруктуу кардарлар', kpi_upcoming: 'Алдыдагы жазылуулар',
    chart_revenue: 'Күн боюнча киреше', chart_services: 'Эң популярдуу кызматтар', chart_masters: 'Чеберлердин жүктөмү',
    chart_hours: 'Эң көп келген убакыт', bookings_count: 'жазылуу', revenue_label: 'Киреше', count_label: 'Саны',
    filter_status: 'Статус', all_statuses: 'Бардык статустар', all_dates: 'Бардык күндөр', status_changed: 'Статус өзгөртүлдү',
    service_form: 'Кызмат', master_form: 'Чебер', name_ky: 'Аталышы (кыргызча)', name_ru: 'Аталышы (орусча)',
    desc_ky: 'Сүрөттөмө (кыргызча)', desc_ru: 'Сүрөттөмө (орусча)', icon: 'Иконка', category: 'Категория',
    full_name: 'Аты-жөнү', role_ky: 'Кесиби (кыргызча)', role_ru: 'Кесиби (орусча)', experience_years: 'Тажрыйба (жыл)',
    color: 'Түсү', saved_ok: 'Сакталды', deleted_ok: 'Өчүрүлдү', confirm_delete: 'Чын эле өчүрөсүзбү?',
    // Ошибки
    err_name: 'Атыңызды жазыңыз (2–40 тамга)', err_phone: 'Номер туура эмес. Мисал: +996 555 123 456',
    err_service: 'Кызматты тандаңыз', err_master: 'Чеберди тандаңыз', err_date: 'Бүгүндөн 30 күнгө чейинки күндү тандаңыз',
    err_time: 'Убакытты тандаңыз', err_comment: 'Эң көп 300 белги', err_rating: 'Бааны тандаңыз (1–5)',
    err_review_text: 'Пикир 3–500 белгиден турушу керек', err_required: 'Милдеттүү талаа', err_min3: 'Кеминде 3 белги',
    err_price: 'Баасы 100–100 000 сом', err_duration: '30 мүнөттөн 300 мүнөткө чейин, 30га эселүү',
    err_experience: '0–50 жыл', err_categories: 'Жок дегенде бир категорияны тандаңыз',
    err_slot_taken: 'Бул убакыт бош эмес болуп калды. Башка убакытты тандаңыз.',
    err_network: 'Байланыш катасы. Интернетти текшерип, кайра аракет кылыңыз.', err_generic: 'Ката кетти. Кайра аракет кылыңыз.',
    not_found: 'Барак табылган жок', go_home: 'Башкы бетке', loading: 'Жүктөлүүдө…', retry: 'Кайра аракет кылуу',

    welcome_title: 'Кош келиңиз!', welcome_text: 'Кирүү ыкмасын тандаңыз', role_client: 'Кардар', role_admin: 'Администратор',
    client_login_title: 'Телефон номери менен кирүү', client_login_hint: 'Атыңызды жана номериңизди жазыңыз — жазылууларыңыз ушул номерге сакталат.',
    enter: 'Кирүү', logout_client: 'Чыгуу', hello: 'Саламатсызбы, {name}!',
    branch: 'Филиал', branches: 'Филиалдар', our_branches: 'Биздин филиалдар', step_branch: 'Филиалды тандаңыз', all_branches: 'Бардык филиалдар',
    tab_branches: 'Филиалдар', tab_clients: 'Кардарлар', branch_form: 'Филиал', address_ky: 'Дарек (кыргызча)', address_ru: 'Дарек (орусча)',
    err_branch: 'Филиалды тандаңыз', err_address: 'Даректи толук жазыңыз', no_service_in_branch: 'Бул филиалда бул кызмат жок',
    no_masters_branch: 'Бул филиалда азырынча чеберлер жок', on_map: '2GIS картасында',
    photo: 'Сүрөт', upload_photo: 'Сүрөт жүктөө', change_photo: 'Сүрөттү алмаштыруу', remove_photo: 'Сүрөттү өчүрүү', uploading: 'Сүрөт жүктөлүүдө…',
    photo_error: 'Сүрөттү жүктөө мүмкүн болгон жок', clients_total: 'Жалпы кардарлар', registered: 'Катталган', last_visit: 'Акыркы келүү',
    search_client: 'Аты же номери боюнча издөө',
  },
  ru: {
    tagline: 'Салон красоты',
    nav_home: 'Главная', nav_services: 'Услуги', nav_masters: 'Мастера', nav_bookings: 'Записи', nav_profile: 'Профиль',
    hero_title: 'Заботимся о вашей красоте',
    hero_text: 'Современный салон в Бишкеке. Запишитесь онлайн и выберите удобное время.',
    book_now: 'Записаться', all_services: 'Все услуги', see_all: 'Все',
    promos: 'Акции', categories: 'Категории', popular: 'Популярные услуги', our_masters: 'Наши мастера',
    next_visit: 'Ваша следующая запись',
    cat_all: 'Все', cat_hair: 'Волосы', cat_nails: 'Ногти', cat_makeup: 'Макияж', cat_brows: 'Брови и ресницы', cat_face: 'Уход за лицом',
    search_ph: 'Поиск услуги…', sort_popular: 'Популярные', sort_price_asc: 'Сначала дешевле', sort_price_desc: 'Сначала дороже', sort_duration: 'По длительности',
    nothing_found: 'Ничего не найдено', min: 'мин', som: 'сом', price: 'Цена', duration: 'Длительность',
    masters_for_service: 'Мастера, выполняющие услугу', book_service: 'Записаться на услугу',
    experience: 'Опыт', years: 'лет', reviews: 'Отзывы', no_reviews: 'Пока нет отзывов. Будьте первым!',
    leave_review: 'Оставить отзыв', your_name: 'Ваше имя', your_rating: 'Оценка', your_review: 'Ваш отзыв', send: 'Отправить',
    review_thanks: 'Спасибо за отзыв!', master_services: 'Услуги мастера', book_master: 'Записаться к мастеру',
    booking_title: 'Онлайн-запись', step_service: 'Выберите услугу', step_master: 'Выберите мастера', step_datetime: 'Дата и время',
    step_contacts: 'Контактные данные', choose: '— Выберите —', date: 'Дата', time: 'Время', free_slots: 'Свободное время',
    choose_master_first: 'Сначала выберите услугу, мастера и дату', no_slots: 'На эту дату свободного времени нет. Выберите другой день.',
    phone: 'Телефон', phone_ph: '+996 555 123 456', comment: 'Комментарий (необязательно)', comment_ph: 'Например: длинные волосы',
    confirm_booking: 'Подтвердить запись', total: 'Итого', booking_success: 'Вы успешно записаны!',
    booking_success_text: 'Администратор подтвердит запись. Ждём вас!',
    add_calendar: 'Добавить в календарь', my_bookings: 'Мои записи', write_whatsapp: 'Написать в WhatsApp',
    enter_phone: 'Введите номер телефона, чтобы увидеть свои записи', show: 'Показать', upcoming: 'Предстоящие', history: 'История',
    no_bookings: 'Записей нет', reschedule: 'Перенести', cancel_booking: 'Отменить запись',
    confirm_cancel: 'Отменить эту запись?', cancelled_ok: 'Запись отменена', rescheduled_ok: 'Время изменено',
    save: 'Сохранить', cancel: 'Отмена', close: 'Закрыть', yes: 'Да', no: 'Нет', edit: 'Изменить', delete: 'Удалить', add: 'Добавить',
    loyalty_title: 'Бонусная программа', loyalty_text: 'Каждый 5-й визит со скидкой −20%',
    loyalty_left: 'До скидки осталось визитов: {n}', loyalty_next: 'Ваш следующий визит со скидкой −20%! 🎉', visits: 'визитов',
    status_pending: 'Ожидает', status_confirmed: 'Подтверждена', status_done: 'Выполнена', status_cancelled: 'Отменена',
    profile_title: 'Профиль', language: 'Язык', my_data: 'Мои данные', not_saved: 'Данные не сохранены. Они сохранятся при первой записи.',
    clear_data: 'Очистить данные', favorites: 'Избранное', no_favorites: 'В избранном пусто. Нажмите ♡.',
    contacts: 'Контакты', address: 'Адрес', address_val: 'г. Бишкек, пр. Чуй, 100', work_hours: 'Часы работы', work_hours_val: 'Ежедневно 09:00–20:00',
    call: 'Позвонить', map: 'Карта 2GIS', admin_panel: 'Панель администратора', demo_mode: 'Демо-режим: данные хранятся только на этом телефоне',
    db_mode: 'База данных подключена', app_version: 'Версия',
    admin_login: 'Вход для администратора', email: 'Email', password: 'Пароль', login: 'Войти', logout: 'Выйти',
    login_error: 'Неверный email или пароль', demo_password_hint: 'В демо-режиме пароль: admin',
    tab_analytics: 'Аналитика', tab_bookings: 'Записи', tab_services: 'Услуги', tab_masters: 'Мастера',
    period_today: 'Сегодня', period_7: '7 дней', period_30: '30 дней', period_all: 'Всё время',
    kpi_revenue: 'Выручка', kpi_bookings: 'Записи', kpi_avg: 'Средний чек', kpi_cancel: 'Отмены',
    kpi_new: 'Новые клиенты', kpi_returning: 'Постоянные клиенты', kpi_upcoming: 'Предстоящие записи',
    chart_revenue: 'Выручка по дням', chart_services: 'Популярные услуги', chart_masters: 'Загрузка мастеров',
    chart_hours: 'Пиковые часы', bookings_count: 'записей', revenue_label: 'Выручка', count_label: 'Количество',
    filter_status: 'Статус', all_statuses: 'Все статусы', all_dates: 'Все даты', status_changed: 'Статус изменён',
    service_form: 'Услуга', master_form: 'Мастер', name_ky: 'Название (кыргызский)', name_ru: 'Название (русский)',
    desc_ky: 'Описание (кыргызский)', desc_ru: 'Описание (русский)', icon: 'Иконка', category: 'Категория',
    full_name: 'ФИО', role_ky: 'Должность (кыргызский)', role_ru: 'Должность (русский)', experience_years: 'Опыт (лет)',
    color: 'Цвет', saved_ok: 'Сохранено', deleted_ok: 'Удалено', confirm_delete: 'Точно удалить?',
    err_name: 'Введите имя (2–40 букв)', err_phone: 'Неверный номер. Пример: +996 555 123 456',
    err_service: 'Выберите услугу', err_master: 'Выберите мастера', err_date: 'Выберите дату в пределах 30 дней от сегодня',
    err_time: 'Выберите время', err_comment: 'Максимум 300 символов', err_rating: 'Поставьте оценку (1–5)',
    err_review_text: 'Отзыв должен быть от 3 до 500 символов', err_required: 'Обязательное поле', err_min3: 'Минимум 3 символа',
    err_price: 'Цена от 100 до 100 000 сом', err_duration: 'От 30 до 300 минут, кратно 30',
    err_experience: 'От 0 до 50 лет', err_categories: 'Выберите хотя бы одну категорию',
    err_slot_taken: 'Это время уже занято. Выберите другое.',
    err_network: 'Ошибка соединения. Проверьте интернет и попробуйте снова.', err_generic: 'Произошла ошибка. Попробуйте снова.',
    not_found: 'Страница не найдена', go_home: 'На главную', loading: 'Загрузка…', retry: 'Повторить',

    welcome_title: 'Добро пожаловать!', welcome_text: 'Выберите, как войти', role_client: 'Клиент', role_admin: 'Администратор',
    client_login_title: 'Вход по номеру телефона', client_login_hint: 'Введите имя и номер — ваши записи будут сохраняться на этот номер.',
    enter: 'Войти', logout_client: 'Выйти', hello: 'Здравствуйте, {name}!',
    branch: 'Филиал', branches: 'Филиалы', our_branches: 'Наши филиалы', step_branch: 'Выберите филиал', all_branches: 'Все филиалы',
    tab_branches: 'Филиалы', tab_clients: 'Клиенты', branch_form: 'Филиал', address_ky: 'Адрес (кыргызский)', address_ru: 'Адрес (русский)',
    err_branch: 'Выберите филиал', err_address: 'Введите адрес полностью', no_service_in_branch: 'В этом филиале нет этой услуги',
    no_masters_branch: 'В этом филиале пока нет мастеров', on_map: 'На карте 2GIS',
    photo: 'Фото', upload_photo: 'Загрузить фото', change_photo: 'Заменить фото', remove_photo: 'Удалить фото', uploading: 'Фото загружается…',
    photo_error: 'Не удалось загрузить фото', clients_total: 'Всего клиентов', registered: 'Зарегистрирован', last_visit: 'Последний визит',
    search_client: 'Поиск по имени или номеру',
  },
};

const MONTHS = {
  ky: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'],
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
};
const WEEKDAYS = {
  ky: ['жекшемби', 'дүйшөмбү', 'шейшемби', 'шаршемби', 'бейшемби', 'жума', 'ишемби'],
  ru: ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'],
};
const WEEKDAYS_SHORT = {
  ky: ['Жк', 'Дш', 'Шш', 'Шр', 'Бш', 'Жм', 'Иш'],
  ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
};

const LANG_KEY = 'gosha_lang';
let lang = 'ky';
try { lang = localStorage.getItem(LANG_KEY) || 'ky'; } catch { /* приватный режим */ }
const listeners = new Set();

export const getLang = () => lang;

export function setLang(l) {
  if (!dict[l] || l === lang) return;
  lang = l;
  try { localStorage.setItem(LANG_KEY, l); } catch { /* ignore */ }
  document.documentElement.lang = l;
  listeners.forEach((fn) => fn(l));
}

export const onLangChange = (fn) => listeners.add(fn);

export function t(key, vars = {}) {
  let s = dict[lang][key] ?? dict.ru[key] ?? key;
  for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, v);
  return s;
}

/** Берёт поле на текущем языке: loc(service, 'name') → service.name_ky */
export const loc = (obj, field) => obj?.[`${field}_${lang}`] || obj?.[`${field}_ru`] || '';

export function fmtDate(str, withWeekday = true) {
  const [y, m, d] = str.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const wd = WEEKDAYS[lang][date.getDay()];
  const main = lang === 'ky' ? `${d}-${MONTHS.ky[m - 1]}` : `${d} ${MONTHS.ru[m - 1]}`;
  return withWeekday ? `${main}, ${wd}` : main;
}

export function fmtDateShort(str) {
  const [y, m, d] = str.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return `${WEEKDAYS_SHORT[lang][date.getDay()]} ${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}`;
}

export const fmtPrice = (n) => `${Number(n).toLocaleString('ru-RU')} ${t('som')}`;
