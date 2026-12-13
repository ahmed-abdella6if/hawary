import type { Field } from "./fields";

/**
 * Every editable page section. The dashboard renders an editor from `fields`;
 * the public site falls back to `defaults` until the section is saved in the database.
 */
export type SectionDef = {
  key: string; // page.section
  page: PageKey;
  label: string; // admin label (Arabic)
  fields: Field[];
  defaults: Record<string, unknown>;
  /** sections that can be hidden / reordered on their page */
  orderable?: boolean;
};

export type PageKey = "home" | "about" | "products" | "maintenance" | "services" | "warranty" | "projects" | "contact";

export const PAGES: { key: PageKey; label: string; path: string }[] = [
  { key: "home", label: "الصفحة الرئيسية", path: "" },
  { key: "about", label: "من نحن (معلومات الشركة)", path: "/about" },
  { key: "products", label: "المنتجات والعلامات", path: "/products" },
  { key: "maintenance", label: "مركز الصيانة", path: "/maintenance" },
  { key: "services", label: "خدماتنا", path: "/services" },
  { key: "warranty", label: "الضمان وما بعد البيع", path: "/warranty" },
  { key: "projects", label: "المشروعات", path: "/projects" },
  { key: "contact", label: "تواصل معنا", path: "/contact" },
];

// ---- reusable field groups ---------------------------------------------------
const eyebrow: Field = { name: "eyebrow", type: "i18n", label: "عنوان صغير (Eyebrow)" };
const title: Field = { name: "title", type: "i18n", label: "العنوان", required: true };
const description: Field = { name: "description", type: "i18n-textarea", label: "الوصف", rows: 3 };
const body: Field = { name: "body", type: "i18n-textarea", label: "النص", rows: 6 };
const image: Field = { name: "image", type: "image", label: "الصورة" };
const ctaLabel: Field = { name: "cta_label", type: "i18n", label: "نص الزر" };
const ctaHref: Field = { name: "cta_href", type: "text", label: "رابط الزر", help: "مثال: /contact أو /products" };
const titled = (itemLabel: string, extra: Field[] = []): Field => ({
  name: "items",
  type: "repeater",
  label: "العناصر",
  itemLabel,
  fields: [{ name: "title", type: "i18n", label: "العنوان", required: true }, { name: "description", type: "i18n-textarea", label: "الوصف", rows: 2 }, ...extra],
});
const header = (ar: [string, string, string], en: [string, string, string]) => ({
  eyebrow_ar: ar[0], eyebrow_en: en[0], title_ar: ar[1], title_en: en[1], description_ar: ar[2], description_en: en[2],
});
const it = (tAr: string, tEn: string, dAr = "", dEn = "", extra: Record<string, unknown> = {}) => ({
  title_ar: tAr, title_en: tEn, description_ar: dAr, description_en: dEn, ...extra,
});

export const SECTIONS: SectionDef[] = [
  // ================================ HOME ======================================
  {
    key: "home.hero",
    page: "home",
    label: "الواجهة الرئيسية (Hero)",
    fields: [
      eyebrow,
      { ...title, help: "الجزء قبل العلامة | يظهر باللون الذهبي في سطر مستقل. مثال: الهواري | خبرة تمتد.. وثقة تستمر" },
      description,
      { name: "primary_label", type: "i18n", label: "نص الزر الأساسي" },
      { name: "primary_href", type: "text", label: "رابط الزر الأساسي" },
      { name: "secondary_label", type: "i18n", label: "نص الزر الثانوي" },
      { name: "secondary_href", type: "text", label: "رابط الزر الثانوي" },
      { name: "images", type: "images", label: "صور الخلفية", folder: "hero", max: 5, help: "صورة أفقية عالية الجودة (2400px على الأقل) تظهر خلف النص بطبقة داكنة. عند إضافة أكثر من صورة تُعرض تلقائيًا بالتناوب. شعارات البراندات والأرقام تظهر تلقائيًا من البراندات و«مؤشرات الثقة»." },
    ],
    defaults: {
      eyebrow_ar: "خبرة منذ 1989 • موزع معتمد VANSAN وCAPRARI", eyebrow_en: "Since 1989 • Authorized VANSAN & CAPRARI distributor",
      title_ar: "الهواري | خبرة تمتد.. وثقة تستمر", title_en: "AL HAWARY | Expertise that lasts, trust that continues",
      description_ar: "توريد مواتير وطلمبات وكابلات ومعدات طاقة شمسية وآلات زراعية وقطع غيار، مع خدمة صيانة متكاملة تستلم الموتور من موقعك وضمان 4 أشهر على أعمال الصيانة.",
      description_en: "Motors, pumps, cables, solar energy equipment, agricultural machinery and spare parts — plus a complete maintenance service that collects your motor from site, with a 4-month warranty on maintenance work.",
      primary_label_ar: "استعرض منتجاتنا", primary_label_en: "Explore our products", primary_href: "/products",
      secondary_label_ar: "تواصل مع فريقنا الفني", secondary_label_en: "Talk to our technical team", secondary_href: "/contact",
      images: [],
    },
  },
  {
    key: "home.trust",
    page: "home",
    label: "مؤشرات الثقة",
    orderable: true,
    fields: [titled("مؤشر", [{ name: "value", type: "text", label: "القيمة البارزة", help: "مثال: 1989 — اتركه فارغًا لعرض أيقونة" }])],
    defaults: {
      items: [
        it("خبرة منذ 1989", "Experience since 1989", "أكثر من ثلاثة عقود في قطاع المياه والري.", "More than three decades in the water and irrigation sector.", { value: "1989" }),
        it("موزع معتمد", "Authorized distributor", "موزع معتمد لعلامتي VANSAN وCAPRARI.", "Authorized distributor of VANSAN and CAPRARI.", { value: "02" }),
        it("مركز صيانة متخصص", "Specialised maintenance center", "فحص وتشخيص وإصلاح واختبار قبل التسليم.", "Inspection, diagnosis, repair and testing before delivery.", { value: "" }),
        it("ضمان 4 أشهر على الصيانة", "4-month maintenance warranty", "على كل أعمال الصيانة، مع متابعة بعد أسبوعين.", "On every maintenance job, with a follow-up visit after two weeks.", { value: "4" }),
      ],
    },
  },
  {
    key: "home.intro",
    page: "home",
    label: "نبذة عن الشركة",
    orderable: true,
    fields: [eyebrow, title, body, image, ctaLabel, ctaHref],
    defaults: {
      eyebrow_ar: "من نحن", eyebrow_en: "Who we are",
      title_ar: "خبرة تمتد منذ 1989", title_en: "Expertise that extends since 1989",
      body_ar: "منذ عام 1989، تعمل الهواري في توريد المواتير والطلمبات والكابلات ومعدات الطاقة الشمسية والآلات الزراعية وقطع الغيار، مع مركز صيانة متخصص وفريق من المهندسين والفنيين الكهربائيين.",
      body_en: "Since 1989, AL HAWARY has supplied motors, pumps, cables, solar energy equipment, agricultural machinery and spare parts — backed by a specialised maintenance center and a team of electrical engineers and technicians.",
      image: "", cta_label_ar: "تعرّف علينا", cta_label_en: "About AL HAWARY", cta_href: "/about",
    },
  },
  {
    key: "home.brands",
    page: "home",
    label: "البراندات وقطع الغيار",
    orderable: true,
    fields: [eyebrow, title, description],
    defaults: header(
      ["البراندات وقطع الغيار", "البراندات التي نتعامل معها ونوفر قطع غيارها", "نوفر قطع الغيار لكل البراندات المعروضة هنا، إلى جانب الصيانة والدعم الفني."],
      ["Brands & spare parts", "Brands we work with and supply spare parts for", "We supply spare parts for every brand shown here, along with maintenance and technical support."],
    ),
  },
  {
    key: "home.products",
    page: "home",
    label: "فئات المنتجات",
    orderable: true,
    fields: [eyebrow, title, description],
    defaults: header(
      ["المنتجات", "ماذا نوفر لك؟", "مواتير وطلمبات، كابلات، طاقة شمسية، قطع غيار، وآلات زراعية."],
      ["Products", "What we supply", "Motors & pumps, cables, solar energy, spare parts and agricultural machinery."],
    ),
  },
  {
    key: "home.services",
    page: "home",
    label: "الخدمات",
    orderable: true,
    fields: [eyebrow, title, description],
    defaults: header(
      ["خدماتنا", "من التوريد حتى ما بعد التسليم", "منظومة خدمات متكاملة تغطي دورة حياة المعدات بالكامل."],
      ["Our services", "From supply to after handover", "An integrated service offering that covers the entire equipment life cycle."],
    ),
  },
  {
    key: "home.maintenance",
    page: "home",
    label: "خدمة الصيانة",
    orderable: true,
    fields: [
      eyebrow, title, body, image,
      { name: "points", type: "repeater", label: "المزايا", itemLabel: "ميزة", fields: [{ name: "title", type: "i18n", label: "النص", required: true }] },
      ctaLabel, ctaHref,
    ],
    defaults: {
      eyebrow_ar: "خدمة الصيانة", eyebrow_en: "Maintenance service",
      title_ar: "خدمة صيانة متكاملة لحد عندك",
      title_en: "A complete maintenance service that comes to you",
      body_ar: "من خلال سيارة صيانة مجهزة وفريق متخصص من المهندسين والفنيين الكهربائيين، بنوفر خدمة استلام المواتير من موقع العميل، ونقلها لمركز الصيانة لإجراء الفحص والإصلاح اللازم، ثم إعادتها بعد الانتهاء من الصيانة.",
      body_en: "With an equipped service vehicle and a specialised team of electrical engineers and technicians, we collect motors from the customer's site, take them to our maintenance center for inspection and repair, then return them once maintenance is complete.",
      image: "",
      points: [
        { title_ar: "استلام الموتور من موقع العميل", title_en: "Motor collected from your site" },
        { title_ar: "متابعة بعد أسبوعين من الصيانة", title_en: "Follow-up two weeks after maintenance" },
        { title_ar: "ضمان 4 أشهر على أعمال الصيانة", title_en: "4-month warranty on maintenance work" },
      ],
      cta_label_ar: "اطلب خدمة الصيانة", cta_label_en: "Request maintenance", cta_href: "/maintenance#request",
    },
  },
  {
    key: "home.why",
    page: "home",
    label: "لماذا الهواري؟",
    orderable: true,
    fields: [eyebrow, title, titled("ميزة")],
    defaults: {
      eyebrow_ar: "لماذا الهواري؟", eyebrow_en: "Why AL HAWARY?",
      title_ar: "شريك فني تعتمد عليه", title_en: "A technical partner you can rely on",
      items: [
        it("خبرة منذ 1989", "Experience since 1989"),
        it("توزيع معتمد", "Authorized distribution"),
        it("فريق فني ذو خبرة", "Experienced technical team"),
        it("مركز صيانة متخصص", "Specialised maintenance center"),
        it("منتجات عالية الجودة", "Quality products"),
        it("تنفيذ احترافي", "Professional execution"),
        it("دعم ما بعد البيع", "After-sales support"),
        it("ضمان 4 أشهر على الصيانة", "4-month maintenance warranty"),
      ],
    },
  },
  {
    key: "home.projects",
    page: "home",
    label: "المشروعات المختارة",
    orderable: true,
    fields: [eyebrow, title, description],
    defaults: header(
      ["أعمالنا", "مشروعات نفخر بها", "نماذج من أعمال التوريد والتركيب والصيانة التي نفذها فريق الهواري."],
      ["Our work", "Projects we are proud of", "Selected supply, installation and maintenance work delivered by the AL HAWARY team."],
    ),
  },
  {
    key: "home.cta",
    page: "home",
    label: "دعوة التواصل الختامية",
    orderable: true,
    fields: [title, description, ctaLabel, ctaHref, image],
    defaults: {
      title_ar: "تبحث عن حلول موثوقة لمشروعك؟", title_en: "Looking for reliable solutions for your project?",
      description_ar: "فريق الهواري جاهز لمساعدتك في اختيار الحل المناسب لاحتياجات مشروعك.",
      description_en: "The AL HAWARY team is ready to help you choose the right solution for your project.",
      cta_label_ar: "تواصل معنا الآن", cta_label_en: "Contact us now", cta_href: "/contact", image: "",
    },
  },

  // ================================ ABOUT =====================================
  {
    key: "about.hero",
    page: "about",
    label: "رأس الصفحة",
    fields: [eyebrow, title, description, image],
    defaults: {
      ...header(
        ["من نحن", "الهواري.. خبرة تمتد وثقة تستمر", "شركة متخصصة في توريدات الري الحديث ومواتير وطلمبات المياه والمقاولات العامة منذ 1989."],
        ["About us", "AL HAWARY: experience that extends, trust that endures", "A company specialised in modern irrigation supplies, water pumps, motors and general contracting since 1989."],
      ),
      image: "",
    },
  },
  {
    key: "about.history",
    page: "about",
    label: "تاريخ الشركة",
    fields: [title, body, { name: "images", type: "images", label: "صور", folder: "about", max: 3 }],
    defaults: {
      title_ar: "من 1989.. رحلة خبرة وثقة", title_en: "Since 1989: a journey of expertise and trust",
      body_ar:
        "منذ عام 1989، بدأت رحلة الهواري في مجال توريدات الري الحديث والمعدات والحلول المرتبطة بقطاع المياه، واضعين الجودة والالتزام والثقة مع العميل في مقدمة أولوياتنا.\n\nوعلى مدار سنوات العمل، تطورت خبراتنا وإمكاناتنا لتشمل توريد مواتير وطلمبات المياه وقطع الغيار، وخدمات الصيانة والإصلاح، إلى جانب أعمال المقاولات والخدمات الفنية المرتبطة بمجال عملنا.\n\nنؤمن أن علاقتنا بالعميل لا تنتهي عند توريد المنتج، بل تبدأ منها؛ لذلك نحرص على تقديم الدعم الفني وخدمات ما بعد البيع والمتابعة المستمرة.",
      body_en:
        "AL HAWARY's journey began in 1989 in modern irrigation supplies and water-sector equipment and solutions — with quality, commitment and customer trust at the top of our priorities.\n\nOver the years our expertise and capabilities grew to include the supply of water pumps, motors and spare parts, maintenance and repair services, as well as contracting works and technical services related to our field.\n\nWe believe our relationship with a customer does not end when a product is delivered — it begins there. That is why we provide technical support, after-sales service and continuous follow-up.",
      images: [],
    },
  },
  {
    key: "about.vision_mission",
    page: "about",
    label: "الرؤية والرسالة",
    fields: [
      { name: "vision", type: "i18n-textarea", label: "الرؤية", rows: 3, required: true },
      { name: "mission", type: "i18n-textarea", label: "الرسالة", rows: 3, required: true },
    ],
    defaults: {
      vision_ar: "أن نكون من الشركات الرائدة والموثوقة في مجال مواتير وطلمبات المياه وتوريدات الري الحديث وخدمات الصيانة، من خلال التطوير المستمر والالتزام بأعلى معايير الجودة.",
      vision_en: "To be among the leading and most trusted companies in water pumps, motors, modern irrigation supplies and maintenance services — through continuous development and a commitment to the highest quality standards.",
      mission_ar: "تقديم حلول عملية وموثوقة لعملائنا، تجمع بين جودة المنتجات وكفاءة التنفيذ والخبرة الفنية والالتزام بخدمات ما بعد البيع.",
      mission_en: "To deliver practical, reliable solutions that combine product quality, efficient execution, technical expertise and a firm commitment to after-sales service.",
    },
  },
  {
    key: "about.values",
    page: "about",
    label: "القيم",
    fields: [title, titled("قيمة")],
    defaults: {
      title_ar: "قيمنا", title_en: "Our values",
      items: [
        it("الجودة والاحترافية", "Quality & professionalism", "نلتزم بمعايير الجودة في كل منتج وخدمة.", "We hold every product and service to high quality standards."),
        it("الالتزام والمصداقية", "Commitment & credibility", "نفي بما نعد به لعملائنا.", "We deliver on what we promise."),
        it("الخبرة والتطوير المستمر", "Experience & continuous development", "نبني على خبرتنا ونطور قدراتنا باستمرار.", "We build on our experience and keep developing our capabilities."),
        it("سرعة الاستجابة", "Fast response", "نستجيب لاحتياجات العملاء في الوقت المناسب.", "We respond to customer needs when it matters."),
        it("رضا العملاء", "Customer satisfaction", "رضا العميل هو مقياس نجاحنا.", "Customer satisfaction is how we measure success."),
        it("المسؤولية", "Responsibility", "نتحمل مسؤولية عملنا قبل التسليم وبعده.", "We take responsibility for our work before and after handover."),
      ],
    },
  },
  {
    key: "about.timeline",
    page: "about",
    label: "الخط الزمني",
    fields: [title, description, titled("محطة", [{ name: "year", type: "text", label: "السنة", help: "اتركها فارغة إن لم تكن السنة مؤكدة" }])],
    defaults: {
      title_ar: "محطات في رحلتنا", title_en: "Milestones in our journey",
      description_ar: "", description_en: "",
      items: [
        it("البداية", "The beginning", "انطلاق الهواري في مجال توريدات الري الحديث والمعدات المرتبطة بقطاع المياه.", "AL HAWARY starts out in modern irrigation supplies and water-sector equipment.", { year: "1989" }),
        it("المواتير والطلمبات", "Pumps & motors", "توسيع النشاط ليشمل توريد مواتير وطلمبات المياه وقطع الغيار.", "Expanding into the supply of water pumps, motors and spare parts.", { year: "" }),
        it("التوزيع المعتمد", "Authorized distribution", "موزع معتمد لعلامتي VANSAN وCAPRARI.", "Becoming an authorized distributor of VANSAN and CAPRARI.", { year: "" }),
        it("مركز الصيانة", "Maintenance center", "إنشاء مركز صيانة متخصص بفريق من المهندسين والفنيين.", "Establishing a specialised maintenance center with engineers and technicians.", { year: "" }),
        it("اليوم", "Today", "حلول متكاملة تشمل التوريد والتركيب والصيانة والمقاولات وخدمات ما بعد البيع.", "Integrated solutions covering supply, installation, maintenance, contracting and after-sales.", { year: "" }),
      ],
    },
  },

  // ============================== PRODUCTS ===================================
  {
    key: "products.hero",
    page: "products",
    label: "رأس الصفحة",
    fields: [eyebrow, title, description, image],
    defaults: {
      ...header(
        ["المنتجات والعلامات", "كل ما تحتاجه.. في مكان واحد", "مواتير وطلمبات، كابلات، طاقة شمسية، قطع غيار، وآلات زراعية. اطلب عرض سعر لأي منتج وسيتواصل معك فريقنا."],
        ["Products & brands", "Everything you need, in one place", "Motors & pumps, cables, solar energy, spare parts and agricultural machinery. Request a quotation for any product and our team will contact you."],
      ),
      image: "",
    },
  },

  // ============================ MAINTENANCE ==================================
  {
    key: "maintenance.hero",
    page: "maintenance",
    label: "رأس الصفحة",
    fields: [eyebrow, title, body, { name: "images", type: "images", label: "صور", folder: "maintenance", max: 3 }],
    defaults: {
      eyebrow_ar: "مركز الصيانة", eyebrow_en: "Maintenance center",
      title_ar: "مركز صيانة متخصص.. خبرة وكفاءة في كل عملية إصلاح",
      title_en: "A specialised maintenance center: expertise and efficiency in every repair",
      body_ar:
        "تمتلك الهواري مركز صيانة متخصصًا في فحص وإصلاح وصيانة مواتير وطلمبات المياه، مجهزًا للتعامل مع أعمال الصيانة المختلفة وفقًا لطبيعة المعدات وحالتها الفنية.\n\nويضم المركز فريقًا من المهندسين والفنيين ذوي الخبرة والكفاءة المهنية، يعملون باستخدام أدوات ومعدات فحص وصيانة متخصصة، مع الاهتمام بالدقة في التشخيص وجودة الإصلاح واختبار المعدات بعد الانتهاء من أعمال الصيانة.",
      body_en:
        "AL HAWARY operates a specialised center for the inspection, repair and maintenance of water pumps and motors, equipped to handle a wide range of maintenance work according to each unit's type and technical condition.\n\nThe center's experienced engineers and technicians work with specialised inspection and maintenance tools, with a focus on accurate diagnosis, quality repair and testing equipment once maintenance is complete.",
      images: [],
    },
  },
  {
    key: "maintenance.mobile",
    page: "maintenance",
    label: "خدمة الصيانة لحد عندك (سيارة الصيانة)",
    fields: [
      eyebrow, title, body,
      { name: "followup", type: "i18n-textarea", label: "نص المتابعة بعد التسليم", rows: 2 },
      image,
      { name: "points", type: "repeater", label: "المزايا البارزة", itemLabel: "ميزة", max: 4, fields: [{ name: "title", type: "i18n", label: "النص", required: true }, { name: "value", type: "text", label: "رقم بارز (اختياري)", help: "مثال: 4" }] },
      ctaLabel,
    ],
    defaults: {
      eyebrow_ar: "سيارة الصيانة", eyebrow_en: "Service vehicle",
      title_ar: "خدمة صيانة متكاملة لحد عندك", title_en: "A complete maintenance service that comes to you",
      body_ar: "من خلال سيارة صيانة مجهزة وفريق متخصص من المهندسين والفنيين الكهربائيين، بنوفر خدمة استلام المواتير من موقع العميل، ونقلها لمركز الصيانة لإجراء الفحص والإصلاح اللازم، ثم إعادتها بعد الانتهاء من الصيانة.",
      body_en: "With an equipped service vehicle and a specialised team of electrical engineers and technicians, we collect motors from the customer's site, take them to our maintenance center for the required inspection and repair, then return them once maintenance is complete.",
      followup_ar: "ومش بتنتهي خدمتنا عند التسليم؛ بنرجعلك بعد أسبوعين لمراجعة الصيانة والتأكد من كفاءة التشغيل.",
      followup_en: "Our service doesn't end at handover: we come back after two weeks to review the maintenance and make sure everything runs properly.",
      image: "",
      points: [
        { title_ar: "استلام الموتور من موقع العميل", title_en: "Motor collected from your site", value: "" },
        { title_ar: "متابعة بعد أسبوعين من الصيانة", title_en: "Follow-up two weeks after maintenance", value: "2" },
        { title_ar: "ضمان 4 أشهر على أعمال الصيانة", title_en: "4-month warranty on maintenance work", value: "4" },
      ],
      cta_label_ar: "اطلب خدمة الصيانة", cta_label_en: "Request maintenance",
    },
  },
  {
    key: "maintenance.services",
    page: "maintenance",
    label: "خدمات المركز",
    fields: [title, titled("خدمة")],
    defaults: {
      title_ar: "خدمات مركز الصيانة", title_en: "Maintenance center services",
      items: [
        it("فحص وتشخيص الأعطال", "Fault inspection & diagnosis", "تحديد دقيق لسبب العطل قبل البدء في الإصلاح.", "Pinpointing the root cause before any repair begins."),
        it("صيانة وإصلاح المواتير", "Motor maintenance & repair", "إصلاح المواتير الغاطسة والسطحية وفق حالتها الفنية.", "Repair of submersible and surface motors according to their condition."),
        it("صيانة وإصلاح الطلمبات", "Pump maintenance & repair", "إصلاح الطلمبات واستعادة كفاءتها التشغيلية.", "Repairing pumps and restoring their operating efficiency."),
        it("الفك والتركيب", "Disassembly & installation", "فك وتركيب المعدات بأسلوب فني آمن.", "Safe, methodical disassembly and reinstallation."),
        it("الفحص الميكانيكي والكهربائي", "Mechanical & electrical inspection", "فحص شامل للأجزاء الميكانيكية والكهربائية.", "Complete inspection of mechanical and electrical components."),
        it("اختبار المعدات", "Equipment testing", "اختبار المعدات بعد الإصلاح وقبل التسليم.", "Testing equipment after repair and before handover."),
        it("الصيانة الوقائية", "Preventive maintenance", "برامج صيانة دورية لتقليل الأعطال المفاجئة.", "Scheduled maintenance that reduces unexpected failures."),
        it("قطع الغيار", "Spare parts", "قطع غيار مناسبة ومتوافقة مع المعدات.", "Suitable, compatible spare parts."),
        it("الاستشارات الفنية", "Technical consultation", "توصيات فنية لاختيار وتشغيل المعدات.", "Technical advice on selecting and operating equipment."),
        it("استلام وتوصيل المواتير", "Motor collection & return", "سيارة صيانة تستلم الموتور من موقعك وتعيده بعد الصيانة.", "A service vehicle collects the motor from your site and returns it after maintenance."),
      ],
    },
  },
  {
    key: "maintenance.process",
    page: "maintenance",
    label: "مراحل العمل",
    fields: [title, titled("مرحلة")],
    defaults: {
      title_ar: "كيف تتم الخدمة", title_en: "How the service works",
      items: [
        it("نجيلك لحد موقعك", "We come to your site", "سيارة الصيانة تصل إلى موقع العميل.", "The service vehicle arrives at the customer's site."),
        it("استلام الموتور", "Motor collection", "الفريق يستلم الموتور الذي يحتاج إلى صيانة.", "The team collects the motor that needs maintenance."),
        it("النقل لمركز الصيانة", "Transport to the center", "نقل الموتور إلى مركز الصيانة المتخصص.", "The motor is taken to our specialised maintenance center."),
        it("الفحص والإصلاح", "Inspection & repair", "المهندسون والفنيون الكهربائيون يفحصون الموتور وينفذون الصيانة اللازمة.", "Engineers and electrical technicians inspect the motor and carry out the required maintenance."),
        it("إعادة الموتور", "Motor returned", "إعادة الموتور للعميل بعد الانتهاء من الصيانة.", "The motor is returned to the customer once maintenance is complete."),
        it("متابعة بعد أسبوعين", "Follow-up after two weeks", "زيارة بعد أسبوعين لمراجعة الصيانة والتأكد من كفاءة التشغيل.", "A visit two weeks later to review the work and check everything runs properly."),
      ],
    },
  },
  {
    key: "maintenance.gallery",
    page: "maintenance",
    label: "معرض صور المركز",
    fields: [title, { name: "items", type: "repeater", label: "الصور", itemLabel: "صورة", fields: [{ name: "image", type: "image", label: "الصورة", required: true, folder: "maintenance" }, { name: "caption", type: "i18n", label: "التعليق" }] }],
    defaults: { title_ar: "من داخل المركز", title_en: "Inside the center", items: [] },
  },
  {
    key: "maintenance.cta",
    page: "maintenance",
    label: "دعوة طلب الصيانة",
    fields: [title, description, ctaLabel],
    defaults: {
      title_ar: "هل لديك موتور أو طلمبة تحتاج إلى فحص؟", title_en: "Have a motor or pump that needs inspection?",
      description_ar: "أرسل تفاصيل المعدة والمشكلة، وسيتواصل معك فريق الصيانة لتحديد الخطوات التالية.",
      description_en: "Send us the equipment details and the problem — our maintenance team will contact you with next steps.",
      cta_label_ar: "اطلب خدمة الصيانة", cta_label_en: "Request maintenance",
    },
  },

  // ============================== SERVICES ===================================
  {
    key: "services.hero",
    page: "services",
    label: "رأس الصفحة",
    fields: [eyebrow, title, description, image],
    defaults: {
      ...header(
        ["خدماتنا", "خدمات متكاملة لدورة حياة المعدات", "من اختيار المعدة وتوريدها، إلى التركيب والتشغيل والصيانة والدعم الميداني."],
        ["Our services", "Integrated services across the equipment life cycle", "From selecting and supplying equipment to installation, commissioning, maintenance and field support."],
      ),
      image: "",
    },
  },

  // ============================== WARRANTY ===================================
  {
    key: "warranty.hero",
    page: "warranty",
    label: "رأس الصفحة",
    fields: [eyebrow, title, description],
    defaults: header(
      ["الضمان وما بعد البيع", "نلتزم معك.. حتى بعد التسليم", "علاقتنا بالعميل تبدأ من التسليم: ضمان ومتابعة ودعم فني مستمر."],
      ["Warranty & after-sales", "We stay committed, even after handover", "Our relationship with you begins at handover: warranty, follow-up and continuous technical support."],
    ),
  },
  {
    key: "warranty.items",
    page: "warranty",
    label: "بنود الضمان والخدمة",
    fields: [titled("بند", [{ name: "details", type: "i18n-textarea", label: "تفاصيل (سطر لكل نقطة)", rows: 3 }])],
    defaults: {
      items: [
        it("ضمان المنتجات الجديدة", "New product warranty", "ضمان على المنتجات الجديدة وفقًا لشروط الضمان المعتمدة لكل منتج.", "Warranty on new products according to each product's applicable warranty terms.", { details_ar: "", details_en: "" }),
        it("ضمان 4 أشهر على أعمال الصيانة", "4-month warranty on maintenance work", "كل خدمة صيانة يصاحبها ضمان لمدة 4 أشهر، مع زيارة متابعة بعد أسبوعين من الصيانة.", "Every maintenance job comes with a 4-month warranty and a follow-up visit two weeks after maintenance.", { details_ar: "", details_en: "" }),
        it("المتابعة بعد البيع", "After-sales follow-up", "تواصل مستمر ودعم فني بعد التسليم.", "Continuous communication and technical support after delivery.", { details_ar: "", details_en: "" }),
        it("الدعم الفني الميداني", "Field technical support", "معاينة ومساعدة فنية في مواقع المشروعات وفقًا لتوافر الخدمة ومتطلبات المشروع.", "Inspection and technical assistance at project sites, subject to service availability and project requirements.", { details_ar: "", details_en: "" }),
      ],
    },
  },
  {
    key: "warranty.cta",
    page: "warranty",
    label: "دعوة طلب الخدمة",
    fields: [title, description, ctaLabel],
    defaults: {
      title_ar: "تحتاج إلى صيانة أو دعم فني؟", title_en: "Need maintenance or technical support?",
      description_ar: "أخبرنا بالمعدة والمشكلة وسنتواصل معك في أقرب وقت.", description_en: "Tell us about the equipment and the issue, and we'll get back to you shortly.",
      cta_label_ar: "طلب خدمة صيانة أو دعم فني", cta_label_en: "Request maintenance or technical support",
    },
  },

  // ============================== PROJECTS ===================================
  {
    key: "projects.hero",
    page: "projects",
    label: "رأس الصفحة",
    fields: [eyebrow, title, description],
    defaults: header(
      ["المشروعات", "أعمال سابقة.. وخبرة على أرض الواقع", "مشروعات آبار عميقة وتوريد طلمبات ومواتير وري وصيانة ومقاولات."],
      ["Projects", "Previous work, proven in the field", "Deep-well, pump & motor supply, irrigation, maintenance and contracting projects."],
    ),
  },

  // =============================== CONTACT ===================================
  {
    key: "contact.hero",
    page: "contact",
    label: "رأس الصفحة",
    fields: [eyebrow, title, description],
    defaults: header(
      ["تواصل معنا", "فريقنا جاهز لمساعدتك", "اطلب عرض سعر، أو خدمة صيانة، أو أرسل استفسارك وسنعاود التواصل معك."],
      ["Contact us", "Our team is ready to help", "Request a quotation or maintenance service, or send us your inquiry and we'll get back to you."],
    ),
  },
];

export const SECTION_MAP = Object.fromEntries(SECTIONS.map((s) => [s.key, s])) as Record<string, SectionDef>;
export const sectionsOf = (page: PageKey) => SECTIONS.filter((s) => s.page === page);
export const HOME_ORDER = SECTIONS.filter((s) => s.page === "home" && s.orderable).map((s) => s.key);
