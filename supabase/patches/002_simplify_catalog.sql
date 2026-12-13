-- =====================================================================
--  AL HAWARY — patch 002: simpler catalog + mobile maintenance service.
--  Run once in the Supabase SQL Editor. Safe to re-run.
--  (New installs get all of this from schema.sql + seed.sql.)
-- =====================================================================

-- 1. Brands: mark which brands the company is an AUTHORIZED distributor for.
--    Every other brand is shown as "we provide spare parts".
alter table public.brands add column if not exists is_authorized boolean not null default false;
update public.brands set is_authorized = true where slug in ('vansan', 'caprari');

-- 2. Product categories: only five main categories.
--    Old categories are removed (products in them, if any, keep existing with no category).
delete from public.product_categories
 where slug in ('submersible-motors', 'water-pumps', 'deep-well-pumps', 'irrigation-equipment', 'installation-accessories');

insert into public.product_categories (slug, name_ar, name_en, description_ar, description_en, icon, sort_order, is_published) values
  ('motors-pumps', 'مواتير وطلمبات', 'Motors & Pumps',
   'مواتير غاطسة وسطحية وطلمبات مياه وطلمبات آبار.', 'Submersible and surface motors, water pumps and borehole pumps.', 'motor', 1, true),
  ('cables', 'كابلات', 'Cables',
   'كابلات كهربائية لتشغيل وتوصيل المواتير والطلمبات.', 'Electrical cables for powering and connecting motors and pumps.', 'cables', 2, true),
  ('solar-energy', 'طاقة شمسية', 'Solar Energy',
   'معدات الطاقة الشمسية لتشغيل الطلمبات والمواتير.', 'Solar energy equipment for running pumps and motors.', 'solar', 3, true),
  ('spare-parts', 'قطع غيار', 'Spare Parts',
   'قطع غيار للمواتير والطلمبات للعلامات التي نتعامل معها.', 'Spare parts for motors and pumps of the brands we work with.', 'parts', 4, true),
  ('agricultural-machinery', 'آلات زراعية', 'Agricultural Machinery',
   'آلات ومعدات زراعية.', 'Agricultural machines and equipment.', 'tractor', 5, true)
on conflict (slug) do update
  set name_ar = excluded.name_ar, name_en = excluded.name_en,
      description_ar = excluded.description_ar, description_en = excluded.description_en,
      icon = excluded.icon, sort_order = excluded.sort_order, is_published = true;

-- 3. New service: vehicle-based maintenance (collection -> center -> return -> follow-up).
insert into public.services (slug, title_ar, title_en, summary_ar, summary_en, details_ar, details_en, icon,
                             cta_label_ar, cta_label_en, cta_href, sort_order, is_featured, is_published) values
  ('mobile-maintenance', 'خدمة صيانة متكاملة لحد عندك', 'Maintenance service that comes to you',
   'سيارة صيانة مجهزة وفريق من المهندسين والفنيين الكهربائيين يستلم الموتور من موقعك وينقله لمركز الصيانة ثم يعيده بعد الإصلاح، مع متابعة بعد أسبوعين وضمان 4 أشهر.',
   'An equipped service vehicle and a team of electrical engineers and technicians collect the motor from your site, take it to our maintenance center and return it after repair — with a follow-up visit after two weeks and a 4-month warranty.',
   E'استلام الموتور من موقع العميل\nالفحص والإصلاح في مركز الصيانة\nإعادة الموتور بعد الانتهاء من الصيانة\nمتابعة بعد أسبوعين من الصيانة\nضمان 4 أشهر على أعمال الصيانة',
   E'Motor collected from your site\nInspection and repair at our maintenance center\nMotor returned after maintenance\nFollow-up visit two weeks after maintenance\n4-month warranty on maintenance work',
   'field', 'اطلب خدمة الصيانة', 'Request maintenance', '/maintenance#request', 0, true, true)
on conflict (slug) do nothing;
