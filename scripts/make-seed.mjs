// Генерирует supabase/seed.sql: услуги, мастера, отзывы и ~900 демо-записей.
// Записи создаются прямо в базе (PL/pgSQL), поэтому файл короткий и легко вставляется в SQL Editor.
// Запуск: npm run seed
import { writeFileSync } from 'node:fs';
import { SERVICES, MASTERS, REVIEWS, BRANCHES } from '../js/data/seed.js';

const q = (v) => `'${String(v).replace(/'/g, "''")}'`;
const NAMES = ['Айгерим', 'Нургуль', 'Айпери', 'Жылдыз', 'Бермет', 'Асель', 'Динара', 'Камила', 'Мээрим', 'Алина',
  'Сезим', 'Чолпон', 'Гулзат', 'Айжан', 'Элнура', 'Назира', 'Каныкей', 'Адина', 'Айдана', 'Диана', 'Бакыт', 'Тимур',
  'Азамат', 'Эрлан', 'Айсулуу', 'Толгонай', 'Бегимай', 'Жибек', 'Нурай', 'Аруузат', 'Венера', 'Анара', 'Самара',
  'Мадина', 'Эльвира', 'Айзада', 'Гулнара', 'Курманжан', 'Салтанат', 'Махабат'];

const sql = `-- Демо-данные салона GOSHA. Выполнить ПОСЛЕ schema.sql и migration_002.sql (SQL Editor → Run).
truncate bookings, reviews, clients restart identity;
delete from services; delete from masters; delete from branches;

insert into branches (id, name_ky, name_ru, address_ky, address_ru, phone) values
${BRANCHES.map((b) => `(${b.id}, ${q(b.name_ky)}, ${q(b.name_ru)}, ${q(b.address_ky)}, ${q(b.address_ru)}, ${q(b.phone)})`).join(',\n')};

insert into services (id, category, name_ky, name_ru, desc_ky, desc_ru, icon, price, duration) values
${SERVICES.map((s) => `(${s.id}, ${q(s.category)}, ${q(s.name_ky)}, ${q(s.name_ru)}, ${q(s.desc_ky)}, ${q(s.desc_ru)}, ${q(s.icon)}, ${s.price}, ${s.duration})`).join(',\n')};

insert into masters (id, branch_id, name, role_ky, role_ru, experience, categories, color) values
${MASTERS.map((m) => `(${m.id}, ${m.branch_id}, ${q(m.name)}, ${q(m.role_ky)}, ${q(m.role_ru)}, ${m.experience}, array[${m.categories.map(q).join(',')}], ${q(m.color)})`).join(',\n')};

insert into reviews (master_id, client_name, rating, text, created_at) values
${REVIEWS.map((r) => `(${r.master_id}, ${q(r.client_name)}, ${r.rating}, ${q(r.text)}, now() - interval '${r.daysAgo} days')`).join(',\n')};

select setval(pg_get_serial_sequence('services','id'), (select max(id) from services));
select setval(pg_get_serial_sequence('masters','id'), (select max(id) from masters));
select setval(pg_get_serial_sequence('branches','id'), (select max(id) from branches));

-- Записи за 60 дней назад и 7 дней вперёд, без пересечений у мастера
do $$
declare
  names text[] := array[${NAMES.map(q).join(',')}];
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
`;
writeFileSync(new URL('../supabase/seed.sql', import.meta.url), sql);
console.log('seed.sql:', sql.length, 'bytes');
