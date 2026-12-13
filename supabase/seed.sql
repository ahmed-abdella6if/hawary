-- =====================================================================
--  AL HAWARY — initial data. Run after schema.sql.
--  Only real, company-provided structure is seeded (categories, services,
--  brands, project categories). Products, projects, phone numbers and
--  addresses are intentionally left empty: add the real ones from /admin.
-- =====================================================================

insert into public.contact_info (id) values (1) on conflict (id) do nothing;

insert into public.product_categories (slug, name_ar, name_en, description_ar, description_en, icon, sort_order) values
  ('motors-pumps', 'مواتير وطلمبات', 'Motors & Pumps',
   'مواتير غاطسة وسطحية وطلمبات مياه وطلمبات آبار.', 'Submersible and surface motors, water pumps and borehole pumps.', 'motor', 1),
  ('cables', 'كابلات', 'Cables',
   'كابلات كهربائية لتشغيل وتوصيل المواتير والطلمبات.', 'Electrical cables for powering and connecting motors and pumps.', 'cables', 2),
  ('solar-energy', 'طاقة شمسية', 'Solar Energy',
   'معدات الطاقة الشمسية لتشغيل الطلمبات والمواتير.', 'Solar energy equipment for running pumps and motors.', 'solar', 3),
  ('spare-parts', 'قطع غيار', 'Spare Parts',
   'قطع غيار للمواتير والطلمبات للعلامات التي نتعامل معها.', 'Spare parts for motors and pumps of the brands we work with.', 'parts', 4),
  ('agricultural-machinery', 'آلات زراعية', 'Agricultural Machinery',
   'آلات ومعدات زراعية.', 'Agricultural machines and equipment.', 'tractor', 5)
on conflict (slug) do nothing;

insert into public.brands (slug, name, tagline_ar, tagline_en, description_ar, description_en,
                           distributor_info_ar, distributor_info_en, country, sort_order, is_authorized) values
  ('vansan', 'VANSAN', 'موزع معتمد', 'Authorized Distributor',
   'فانسان علامة متخصصة في تصنيع المواتير والطلمبات الغاطسة لتطبيقات الآبار والمياه.',
   'VANSAN is a manufacturer specialised in submersible motors and pumps for borehole and water applications.',
   'الهواري موزع معتمد لمنتجات VANSAN، مع توفير قطع الغيار والدعم الفني وخدمات الصيانة.',
   'AL HAWARY is an authorized distributor of VANSAN products, backed by spare parts, technical support and maintenance services.',
   'Türkiye', 1, true),
  ('caprari', 'CAPRARI', 'موزع معتمد', 'Authorized Distributor',
   'كابراري علامة إيطالية متخصصة في حلول ضخ المياه والطلمبات للقطاعات الزراعية والصناعية والمدنية.',
   'CAPRARI is an Italian brand specialised in water pumping solutions for agricultural, industrial and civil sectors.',
   'الهواري موزع معتمد لمنتجات CAPRARI، مع توفير قطع الغيار والدعم الفني وخدمات الصيانة.',
   'AL HAWARY is an authorized distributor of CAPRARI products, backed by spare parts, technical support and maintenance services.',
   'Italy', 2, true)
on conflict (slug) do nothing;

insert into public.services (slug, title_ar, title_en, summary_ar, summary_en, details_ar, details_en, icon,
                             cta_label_ar, cta_label_en, cta_href, sort_order) values
  ('equipment-supply', 'توريد المعدات', 'Equipment Supply',
   'توريد طلمبات ومواتير المياه ومنتجات الري الحديث والمعدات المرتبطة بها.',
   'Supply of water pumps, motors, irrigation products and related equipment.',
   E'اختيار الطلمبة والموتور المناسبين لطبيعة المشروع\nمنتجات أصلية من علامات معتمدة\nتوريد مستلزمات التركيب والتشغيل',
   E'Selecting the right pump and motor for each project\nGenuine products from authorized brands\nSupply of installation and operation accessories',
   'supply', 'اطلب عرض سعر', 'Request a quotation', '/contact?form=quote', 1),
  ('installation-commissioning', 'التركيب والتشغيل', 'Installation & Commissioning',
   'تركيب وتشغيل احترافي وفقًا لمتطلبات كل مشروع.',
   'Professional installation and commissioning according to project requirements.',
   E'معاينة الموقع وتحديد متطلبات التركيب\nتركيب المعدات وتوصيلها\nالتشغيل التجريبي والتأكد من الأداء',
   E'Site survey and installation requirements\nEquipment installation and connection\nTrial run and performance verification',
   'install', 'تواصل مع فريقنا الفني', 'Talk to our technical team', '/contact?form=quote', 2),
  ('maintenance-repair', 'الصيانة والإصلاح', 'Maintenance & Repair',
   'فحص ميكانيكي وكهربائي وتشخيص الأعطال وإصلاح احترافي.',
   'Mechanical and electrical inspection, fault diagnosis and professional repair.',
   E'تشخيص دقيق للأعطال\nإصلاح المواتير والطلمبات\nاختبار المعدات قبل التسليم',
   E'Accurate fault diagnosis\nMotor and pump repair\nEquipment testing before delivery',
   'maintenance', 'اطلب خدمة صيانة', 'Request maintenance', '/contact?form=maintenance', 3),
  ('field-services', 'الخدمات الميدانية', 'Field Services',
   'دعم فني ومعاينات ميدانية ومتابعة في موقع العمل.',
   'Technical support, site inspections and field follow-up.',
   E'معاينة المعدات في الموقع\nدعم فني ومتابعة ميدانية\nتوصيات فنية لتحسين الأداء',
   E'On-site equipment inspection\nField technical support and follow-up\nTechnical recommendations to improve performance',
   'field', 'اطلب زيارة فنية', 'Request a site visit', '/contact?form=maintenance', 4),
  ('spare-parts', 'قطع الغيار', 'Spare Parts',
   'توريد قطع الغيار ومكونات المعدات المناسبة.',
   'Supply of suitable spare parts and equipment components.',
   E'قطع غيار أصلية\nتحديد القطعة المناسبة للموديل\nتوافر سريع حسب المخزون',
   E'Original spare parts\nMatching the right part to your model\nFast availability subject to stock',
   'parts', 'اطلب قطعة غيار', 'Request a spare part', '/contact?form=quote', 5),
  ('general-contracting', 'المقاولات العامة', 'General Contracting',
   'تنفيذ وتوريد الأعمال المرتبطة بالمقاولات وفقًا لمتطلبات المشروع.',
   'Execution and supply of contracting-related works according to project requirements.',
   E'دراسة متطلبات المشروع\nتنفيذ الأعمال المرتبطة بمجال المياه والري\nالتنسيق والمتابعة حتى التسليم',
   E'Studying project requirements\nExecuting water and irrigation related works\nCoordination and follow-up through handover',
   'contracting', 'ناقش مشروعك معنا', 'Discuss your project', '/contact?form=quote', 6)
on conflict (slug) do nothing;

insert into public.services (slug, title_ar, title_en, summary_ar, summary_en, details_ar, details_en, icon,
                             cta_label_ar, cta_label_en, cta_href, sort_order, is_featured, is_published) values
  ('mobile-maintenance', 'خدمة صيانة متكاملة لحد عندك', 'Maintenance service that comes to you',
   'سيارة صيانة مجهزة وفريق من المهندسين والفنيين الكهربائيين يستلم الموتور من موقعك وينقله لمركز الصيانة ثم يعيده بعد الإصلاح، مع متابعة بعد أسبوعين وضمان 4 أشهر.',
   'An equipped service vehicle and a team of electrical engineers and technicians collect the motor from your site, take it to our maintenance center and return it after repair — with a follow-up visit after two weeks and a 4-month warranty.',
   E'استلام الموتور من موقع العميل\nالفحص والإصلاح في مركز الصيانة\nإعادة الموتور بعد الانتهاء من الصيانة\nمتابعة بعد أسبوعين من الصيانة\nضمان 4 أشهر على أعمال الصيانة',
   E'Motor collected from your site\nInspection and repair at our maintenance center\nMotor returned after maintenance\nFollow-up visit two weeks after maintenance\n4-month warranty on maintenance work',
   'field', 'اطلب خدمة الصيانة', 'Request maintenance', '/maintenance#request', 0, true, true)
on conflict (slug) do nothing;

insert into public.project_categories (slug, name_ar, name_en, sort_order) values
  ('deep-well', 'مشروعات الآبار العميقة', 'Deep Well Projects', 1),
  ('pump-motor-supply', 'توريد الطلمبات والمواتير', 'Pump & Motor Supply', 2),
  ('irrigation', 'مشروعات الري', 'Irrigation Projects', 3),
  ('maintenance', 'مشروعات الصيانة', 'Maintenance Projects', 4),
  ('general-contracting', 'المقاولات العامة', 'General Contracting', 5),
  ('industrial', 'مشروعات صناعية كبرى', 'Major Industrial Projects', 6)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------
-- First administrator
--   1. Supabase Dashboard → Authentication → Users → "Add user" (email + password,
--      tick "Auto Confirm User").
--   2. Replace the email below and run this statement:
-- ---------------------------------------------------------------------
-- insert into public.admin_users (id, email, full_name, role)
-- select id, email, 'Site Owner', 'owner' from auth.users where email = 'owner@example.com'
-- on conflict (id) do update set role = 'owner', is_active = true;
