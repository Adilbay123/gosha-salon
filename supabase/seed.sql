-- Демо-данные салона GOSHA. Выполнить ПОСЛЕ schema.sql и migration_002.sql (SQL Editor → Run).
truncate bookings, reviews, clients restart identity;
delete from services; delete from masters; delete from branches;

insert into branches (id, name_ky, name_ru, address_ky, address_ru, phone) values
(1, 'GOSHA — Борбор', 'GOSHA — Центр', 'Бишкек ш., Чүй пр., 100', 'г. Бишкек, пр. Чуй, 100', '+996700119590'),
(2, 'GOSHA — Асанбай', 'GOSHA — Асанбай', 'Бишкек ш., Асанбай мкр., 25', 'г. Бишкек, мкр. Асанбай, 25', '+996700119590');

insert into services (id, category, name_ky, name_ru, desc_ky, desc_ru, icon, price, duration) values
(1, 'hair', 'Аялдардын чачын кыркуу', 'Женская стрижка', 'Консультация, чач жуу, кыркуу жана жеңил жасалга.', 'Консультация, мытьё головы, стрижка и лёгкая укладка.', '✂️', 800, 60),
(2, 'hair', 'Эркектердин чачын кыркуу', 'Мужская стрижка', 'Классикалык же заманбап кыркуу, жуу жана жасалга.', 'Классическая или модельная стрижка, мытьё и укладка.', '💈', 500, 30),
(3, 'hair', 'Чачты боёо', 'Окрашивание волос', 'Бир түстүү боёо, кам көрүүчү каражаттар менен.', 'Окрашивание в один тон с уходовыми средствами.', '🎨', 3000, 120),
(4, 'hair', 'Чач жасалгасы', 'Укладка', 'Майрамдык же күнүмдүк жасалга.', 'Праздничная или повседневная укладка.', '💨', 700, 60),
(5, 'hair', 'Кератин менен калыбына келтирүү', 'Кератиновое восстановление', 'Чачты түздөйт, жылтырак жана жумшак кылат.', 'Выпрямляет волосы, придаёт блеск и мягкость.', '🌿', 4500, 150),
(6, 'nails', 'Маникюр + гель-лак', 'Маникюр + гель-лак', 'Аппараттык маникюр жана гель-лак менен жабуу.', 'Аппаратный маникюр и покрытие гель-лаком.', '💅', 1000, 90),
(7, 'nails', 'Педикюр', 'Педикюр', 'Толук педикюр жана жабуу.', 'Полный педикюр с покрытием.', '🦶', 1300, 90),
(8, 'nails', 'Тырмак узартуу', 'Наращивание ногтей', 'Гель менен узартуу жана дизайн.', 'Наращивание гелем и дизайн.', '💎', 1800, 120),
(9, 'makeup', 'Кечки макияж', 'Вечерний макияж', 'Майрамга же иш-чарага туруктуу макияж.', 'Стойкий макияж для праздника или мероприятия.', '💄', 1500, 60),
(10, 'makeup', 'Үйлөнүү тоюна макияж', 'Свадебный макияж', 'Келинге макияж, сыноо жана кирпик кошулат.', 'Макияж невесты, включая ресницы.', '👰', 3500, 90),
(11, 'brows', 'Каш оңдоо жана боёо', 'Коррекция и окрашивание бровей', 'Каштын формасын тандоо, оңдоо жана боёо.', 'Подбор формы, коррекция и окрашивание.', '✏️', 600, 30),
(12, 'brows', 'Кирпикти ламинациялоо', 'Ламинирование ресниц', 'Кирпиктер узун жана ийилген көрүнөт.', 'Ресницы выглядят длиннее и с изгибом.', '👁️', 1200, 60),
(13, 'brows', 'Кирпик узартуу', 'Наращивание ресниц', 'Классика же 2D көлөм.', 'Классика или 2D-объём.', '🦋', 1800, 120),
(14, 'face', 'Бетти тазалоо', 'Чистка лица', 'Комбинацияланган тазалоо жана маска.', 'Комбинированная чистка и маска.', '🧖‍♀️', 1800, 60),
(15, 'face', 'Бетке кам көрүү', 'Уходовая процедура для лица', 'Нымдатуу, азыктандыруу жана массаж.', 'Увлажнение, питание и массаж лица.', '🌸', 2000, 60);

insert into masters (id, branch_id, name, role_ky, role_ru, experience, categories, color) values
(1, 1, 'Айгерим Садыкова', 'Стилист-чачтарач', 'Стилист-парикмахер', 7, array['hair'], '#E75480'),
(2, 2, 'Тимур Алиев', 'Барбер', 'Барбер', 4, array['hair'], '#8B1E3F'),
(3, 1, 'Бермет Асанова', 'Маникюр чебери', 'Мастер маникюра', 5, array['nails'], '#C9A227'),
(4, 1, 'Динара Токтогулова', 'Визажист', 'Визажист', 6, array['makeup','brows'], '#D9668F'),
(5, 2, 'Камила Исмаилова', 'Лэшмейкер, бровист', 'Лэшмейкер, бровист', 3, array['brows'], '#B04A6E'),
(6, 2, 'Элнура Жумабаева', 'Косметолог', 'Косметолог', 8, array['face'], '#A8576F');

insert into reviews (master_id, client_name, rating, text, created_at) values
(1, 'Нургуль', 5, 'Эң сонун кыркуу! Айгеримге чоң рахмат.', now() - interval '3 days'),
(1, 'Алина', 5, 'Лучший мастер, хожу только к ней.', now() - interval '12 days'),
(1, 'Сезим', 4, 'Жакшы болду, бир аз күтүп калдым.', now() - interval '20 days'),
(2, 'Азамат', 5, 'Быстро и аккуратно, рекомендую.', now() - interval '5 days'),
(2, 'Бакыт', 4, 'Жакшы барбер.', now() - interval '30 days'),
(3, 'Айпери', 5, 'Маникюр 3 жумага чейин турду!', now() - interval '2 days'),
(3, 'Камила', 5, 'Очень аккуратная работа и приятная атмосфера.', now() - interval '9 days'),
(4, 'Жылдыз', 5, 'Тойго макияж абдан кооз болду.', now() - interval '7 days'),
(4, 'Диана', 4, 'Красиво, но хотелось чуть ярче.', now() - interval '15 days'),
(5, 'Асель', 5, 'Кирпиктер табигый көрүнөт, рахмат!', now() - interval '4 days'),
(6, 'Чолпон', 5, 'После чистки кожа как новая.', now() - interval '6 days'),
(6, 'Гулзат', 5, 'Абдан жумшак колдор, сунуштайм.', now() - interval '18 days');

select setval(pg_get_serial_sequence('services','id'), (select max(id) from services));
select setval(pg_get_serial_sequence('masters','id'), (select max(id) from masters));
select setval(pg_get_serial_sequence('branches','id'), (select max(id) from branches));

-- Записи за 60 дней назад и 7 дней вперёд, без пересечений у мастера
do $$
declare
  names text[] := array['Айгерим','Нургуль','Айпери','Жылдыз','Бермет','Асель','Динара','Камила','Мээрим','Алина','Сезим','Чолпон','Гулзат','Айжан','Элнура','Назира','Каныкей','Адина','Айдана','Диана','Бакыт','Тимур','Азамат','Эрлан','Айсулуу','Толгонай','Бегимай','Жибек','Нурай','Аруузат','Венера','Анара','Самара','Мадина','Эльвира','Айзада','Гулнара','Курманжан','Салтанат','Махабат'];
  d int; m record; s record; cnt int; cur int; r float; st text; cl int;
begin
  perform setseed(0.42);
  for d in -60..7 loop
    for m in select * from masters order by id loop
      cnt := case when d > 0 then floor(random() * 3) else 1 + floor(random() * 4) end;
      cur := 540 + floor(random() * 5)::int * 30;
      for i in 1..cnt loop
        select * into s from services where category = any (m.categories) order by random() limit 1;
        exit when cur + s.duration > 1200;
        cl := 1 + floor(random() * random() * array_length(names, 1));
        r := random();
        st := case
          when d < 0 then case when r < 0.88 then 'done' else 'cancelled' end
          when d = 0 then case when r < 0.5 then 'done' else 'confirmed' end
          else case when r < 0.5 then 'pending' when r < 0.94 then 'confirmed' else 'cancelled' end end;
        insert into bookings (client_name, phone, service_id, master_id, branch_id, date, time, duration, price, status)
        values (names[cl], '+996700' || lpad((100000 + (cl * 7919) % 900000)::text, 6, '0'),
                s.id, m.id, m.branch_id, current_date + d, make_time(cur / 60, cur % 60, 0), s.duration, s.price, st);
        cur := cur + s.duration + floor(random() * 3)::int * 30;
      end loop;
    end loop;
  end loop;
end $$;

-- Клиенты из демо-записей
insert into clients (name, phone, created_at)
select distinct on (phone) client_name, phone, (min(date) over (partition by phone))::timestamptz from bookings
on conflict (phone) do nothing;

select status, count(*) as bookings, sum(price) as total from bookings group by status order by status;
