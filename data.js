/* ============================================================
   صيدلية ايمان غانم — بيانات تجريبية (Prototype data)
   كل الأصناف والأسعار والكميات هنا تجريبية للعرض فقط.
   البيانات الحقيقية هتيجي من الصيدلية في ملف products.json بنفس الشكل.
   ============================================================ */

const PHARMACY = {
  name: "صيدلية ايمان غانم",
  city: "سوهاج",
  phone: "01000000000",
  whatsapp: "201000000000",
  address: "شارع الجمهورية، سوهاج",
  hours: "يوميًا من ٩ ص إلى ١٢ م",
  deliveryFee: 15,
  freeDeliveryOver: 300,
  currency: "ج.م"
};

/* التصنيفات — الـ id ثابت، والاسم عربي */
const CATEGORIES = [
  { id: "otc",   name: "أدوية بدون وصفة", emoji: "💊", short: "مسكنات، برد، هضم" },
  { id: "rx",    name: "أدوية بوصفة",     emoji: "🩺", short: "مزمن، مضاد حيوي" },
  { id: "vit",   name: "فيتامينات ومكملات", emoji: "🌿", short: "طاقة ومناعة" },
  { id: "care",  name: "عناية وتجميل",    emoji: "🧴", short: "بشرة وشعر" },
  { id: "baby",  name: "أم وطفل",         emoji: "🍼", short: "حفاضات وألبان" },
  { id: "tools", name: "أدوات ومستلزمات", emoji: "🩹", short: "أجهزة ومستلزمات" }
];

/* الأصناف */
const PRODUCTS = [
  /* ---------- أدوية بدون وصفة ---------- */
  { id:"p101", name:"بنادول اكسترا ٢٤ قرص", sci:"باراسيتامول + كافيين", brand:"GSK", cat:"otc", form:"أقراص", size:"٢٤ قرص", price:55, stock:42, rx:false, hot:true,
    desc:"مسكن وخافض حرارة للصداع وآلام الجسم. الجرعة حسب تعليمات الطبيب أو النشرة." },
  { id:"p102", name:"كونجستال ٢٠ قرص", sci:"باراسيتامول + كلورفينيرامين", brand:"Takeda", cat:"otc", form:"أقراص", size:"٢٠ قرص", price:48, old:60, stock:8, rx:false, hot:true,
    desc:"لأعراض البرد والزكام والحساسية. يسبب النعاس — يفضل تجنبه قبل القيادة." },
  { id:"p103", name:"بروفين ٤٠٠ مجم ٢٠ قرص", sci:"إيبوبروفين", brand:"Abbott", cat:"otc", form:"أقراص", size:"٢٠ قرص", price:65, stock:30, rx:false,
    desc:"مسكن ومضاد للالتهاب. يؤخذ بعد الأكل." },
  { id:"p104", name:"فولتارين إيمول جل ٥٠ جم", sci:"ديكلوفيناك ديثيل أمين", brand:"Novartis", cat:"otc", form:"جل", size:"٥٠ جم", price:95, stock:15, rx:false, hot:true,
    desc:"جل موضعي لآلام العضلات والمفاصل والشد العضلي." },
  { id:"p105", name:"أوجمنتين ١ جم ١٤ قرص", sci:"أموكسيسيلين + كلافولانيك", brand:"GSK", cat:"otc", form:"أقراص", size:"١٤ قرص", price:185, stock:0, rx:true,
    desc:"مضاد حيوي واسع المجال — يصرف بوصفة طبية فقط وبعد مراجعة الصيدلي." },
  { id:"p106", name:"زيثروماكس ٥٠٠ مجم ٣ أقراص", sci:"أزيثرومايسين", brand:"Pfizer", cat:"otc", form:"أقراص", size:"٣ أقراص", price:245, stock:6, rx:true,
    desc:"مضاد حيوي لالتهابات الجهاز التنفسي — بوصفة طبية." },
  { id:"p107", name:"كلاريتين ١٠ مجم ١٠ أقراص", sci:"لوراتادين", brand:"Bayer", cat:"otc", form:"أقراص", size:"١٠ أقراص", price:78, stock:25, rx:false,
    desc:"لحساسية الأنف والعين والأرتيكاريا، أقل إحداثًا للنعاس." },
  { id:"p108", name:"زيرتك ١٠ مجم ١٠ أقراص", sci:"سيتريزين", brand:"UCB", cat:"otc", form:"أقراص", size:"١٠ أقراص", price:45, stock:34, rx:false,
    desc:"مضاد هيستامين لحساسية الجلد والأنف." },
  { id:"p109", name:"جاست ريج ١٠ مجم ٢٠ قرص", sci:"دومبيريدون", brand:"Janssen", cat:"otc", form:"أقراص", size:"٢٠ قرص", price:35, stock:50, rx:false,
    desc:"لحركة المعدة والقولون والانتفاخ والغثيان." },
  { id:"p110", name:"انتودين ٢٠ مجم ١٤ كبسولة", sci:"فاموتيدين", brand:"Amriya", cat:"otc", form:"كبسولات", size:"١٤ كبسولة", price:90, stock:12, rx:false,
    desc:"لتقليل حمض المعدة وحرقة المعدة." },
  { id:"p111", name:"نكسيوم ٢٠ مجم ١٤ قرص", sci:"إيزوميبرازول", brand:"AstraZeneca", cat:"otc", form:"أقراص", size:"١٤ قرص", price:140, stock:18, rx:true,
    desc:"مثبط مضخة البروتون لقرحة المعدة والارتجاع — بوصفة." },
  { id:"p112", name:"لوسك ٢٠ مجم ١٤ كبسولة", sci:"أوميبرازول", brand:"Amriya", cat:"otc", form:"كبسولات", size:"١٤ كبسولة", price:70, stock:20, rx:false,
    desc:"لحرقة المعدة والارتجاع. يؤخذ قبل الأكل بنصف ساعة." },
  { id:"p113", name:"ديكلوفيناك ٧٥ مجم ٣ أمبولات", sci:"ديكلوفيناك صوديوم", brand:"Amriya", cat:"otc", form:"أمبولات", size:"٣ أمبولات", price:30, stock:40, rx:true,
    desc:"حقن مسكنة للألم الشديد — تُعطى تحت إشراف طبي." },
  { id:"p114", name:"ميكوهيل كريم ٢٠ جم", sci:"ميكونازول", brand:"Julphar", cat:"otc", form:"كريم", size:"٢٠ جم", price:50, stock:22, rx:false,
    desc:"كريم مضاد للفطريات الجلدية." },
  { id:"p115", name:"ريفانين قطرة عين ١٠ مل", sci:"ريفاميسين", brand:"Amriya", cat:"otc", form:"قطرة", size:"١٠ مل", price:42, stock:9, rx:false,
    desc:"قطرة مضاد حيوي للعين — تُستخدم بعد استشارة الصيدلي." },

  /* ---------- أدوية بوصفة ---------- */
  { id:"p201", name:"ميتفورمين ٨٥٠ مجم ٣٠ قرص", sci:"ميتفورمين هيدروكلوريد", brand:"Amriya", cat:"rx", form:"أقراص", size:"٣٠ قرص", price:55, stock:26, rx:true,
    desc:"لضبط سكر الدم في النوع الثاني — بوصفة طبية ومتابعة." },
  { id:"p202", name:"أموكسيل ٥٠٠ مجم ١٢ كبسولة", sci:"أموكسيسيلين", brand:"GSK", cat:"rx", form:"كبسولات", size:"١٢ كبسولة", price:95, stock:19, rx:true,
    desc:"مضاد حيوي — يُكمل الكورس كامل حتى لو الأعراض خفت." },
  { id:"p203", name:"سيبروفلوكساسين ٥٠٠ مجم ١٠ أقراص", sci:"سيبروفلوكساسين", brand:"Amriya", cat:"rx", form:"أقراص", size:"١٠ أقراص", price:85, stock:13, rx:true,
    desc:"مضاد حيوي لالتهابات المسالك البولية — بوصفة." },
  { id:"p204", name:"أتورفاستاتين ٢٠ مجم ٣٠ قرص", sci:"أتورفاستاتين", brand:"Eva Pharma", cat:"rx", form:"أقراص", size:"٣٠ قرص", price:110, stock:17, rx:true,
    desc:"لخفض الكوليسترول — بوصفة ومتابعة تحاليل." },
  { id:"p205", name:"كو-أموكسيكلاف ١ جم ١٤ قرص", sci:"أموكسيسيلين + كلافولانيك", brand:"Eva Pharma", cat:"rx", form:"أقراص", size:"١٤ قرص", price:195, stock:11, rx:true,
    desc:"مضاد حيوي واسع المجال — بوصفة طبية." },
  { id:"p206", name:"لوسارتان ٥٠ مجم ٣٠ قرص", sci:"لوسارتان بوتاسيوم", brand:"Novartis", cat:"rx", form:"أقراص", size:"٣٠ قرص", price:75, stock:21, rx:true,
    desc:"لضبط ضغط الدم المرتفع — بوصفة طبية." },
  { id:"p207", name:"إنالابريل ١٠ مجم ٣٠ قرص", sci:"إنالابريل ماليات", brand:"Amriya", cat:"rx", form:"أقراص", size:"٣٠ قرص", price:48, stock:24, rx:true,
    desc:"لضبط ضغط الدم — بوصفة طبية." },
  { id:"p208", name:"سيرترالين ٥٠ مجم ٣٠ قرص", sci:"سيرترالين", brand:"Pfizer", cat:"rx", form:"أقراص", size:"٣٠ قرص", price:95, stock:8, rx:true,
    desc:"بوصفة طبية فقط ومتابعة مع الطبيب." },
  { id:"p209", name:"ليفوثيروكسين ٥٠ ميكروجرام ٥٠ قرص", sci:"ليفوثيروكسين صوديوم", brand:"Merck", cat:"rx", form:"أقراص", size:"٥٠ قرص", price:65, stock:15, rx:true,
    desc:"لخمول الغدة الدرقية — بوصفة ومتابعة تحاليل." },
  { id:"p210", name:"أنسولين لانتوس قلم", sci:"إنسولين جلارجين", brand:"Sanofi", cat:"rx", form:"أقلام", size:"قلم ٣ مل", price:480, stock:6, rx:true,
    desc:"إنسولين طويل المفعول — بوصفة طبية ويُحفظ في الثلاجة." },

  /* ---------- فيتامينات ومكملات ---------- */
  { id:"p301", name:"فيتامين د٣ ٥٠٠٠٠ وحدة ٣٠ كبسولة", sci:"كوليكالسيفيرول", brand:"Eva Pharma", cat:"vit", form:"كبسولات", size:"٣٠ كبسولة", price:175, stock:20, rx:false, hot:true,
    desc:"مكمل فيتامين د — الجرعة حسب تعليمات الطبيب." },
  { id:"p302", name:"سنتروم أدلت ٣٠ قرص", sci:"متعدد الفيتامينات والمعادن", brand:"GSK", cat:"vit", form:"أقراص", size:"٣٠ قرص", price:540, old:620, stock:7, rx:false,
    desc:"فيتامينات ومعادن متعددة للبالغين." },
  { id:"p303", name:"فيروجلوبين ٣٠ كبسولة", sci:"حديد + فيتامينات", brand:"Eva Pharma", cat:"vit", form:"كبسولات", size:"٣٠ كبسولة", price:95, stock:30, rx:false,
    desc:"مكمل حديد لأنيميا نقص الحديد — بعد الأكل." },
  { id:"p304", name:"أوميجا ٣ ١٠٠٠ مجم ٣٠ كبسولة", sci:"زيت السمك", brand:"Nature Made", cat:"vit", form:"كبسولات", size:"٣٠ كبسولة", price:260, stock:12, rx:false,
    desc:"أوميجا ٣ لدعم القلب والمخ." },
  { id:"p305", name:"زنك ٥٠ مجم ٣٠ قرص", sci:"زنك جلوكونات", brand:"Puritan", cat:"vit", form:"أقراص", size:"٣٠ قرص", price:70, stock:25, rx:false,
    desc:"مكمل زنك لدعم المناعة." },
  { id:"p306", name:"ماغنيسيوم + ب٦ ٦٠ قرص", sci:"ماغنيسيوم + بيريدوكسين", brand:"Vitabiotics", cat:"vit", form:"أقراص", size:"٦٠ قرص", price:145, stock:9, rx:false,
    desc:"للتقلصات العضلية والإجهاد." },

  /* ---------- عناية وتجميل ---------- */
  { id:"p401", name:"لاروش بوزاي جل غسول ٢٠٠ مل", sci:"إيفاكلار", brand:"La Roche-Posay", cat:"care", form:"غسول", size:"٢٠٠ مل", price:480, stock:6, rx:false, hot:true,
    desc:"غسول للبشرة الدهنية والمعرضة للحبوب." },
  { id:"p402", name:"صن سكرين لاروش بوزاي ٥٠ مل", sci:"أنثيليوس", brand:"La Roche-Posay", cat:"care", form:"كريم", size:"٥٠ مل", price:549, old:620, stock:8, rx:false,
    desc:"واقي شمس واسع الطيف SPF 50+." },
  { id:"p403", name:"يوسيرين لوشن ٢٥٠ مل", sci:"أوريا ريبير", brand:"Eucerin", cat:"care", form:"لوشن", size:"٢٥٠ مل", price:390, stock:10, rx:false,
    desc:"مرطب للبشرة الجافة والحساسة." },
  { id:"p404", name:"شامبو هيد آند شولدرز ٤٠٠ مل", sci:"بيريثيون زنك", brand:"P&G", cat:"care", form:"شامبو", size:"٤٠٠ مل", price:185, stock:14, rx:false,
    desc:"شامبو ضد القشرة." },
  { id:"p405", name:"معجون سنسوداين ١٠٠ مل", sci:"فلورايد + نترات بوتاسيوم", brand:"GSK", cat:"care", form:"معجون", size:"١٠٠ مل", price:95, stock:22, rx:false,
    desc:"معجون للأسنان الحساسة." },
  { id:"p406", name:"غسول بيتادين ١٢٠ مل", sci:"بوفيدون أيودين", brand:"Mundipharma", cat:"care", form:"غسول", size:"١٢٠ مل", price:60, stock:18, rx:false,
    desc:"مطهر للجروح والجلد." },

  /* ---------- أم وطفل ---------- */
  { id:"p501", name:"بيبي دروب فيتامين د نقط ٣٠ مل", sci:"كوليكالسيفيرول", brand:"Eva Pharma", cat:"baby", form:"نقط", size:"٣٠ مل", price:80, stock:16, rx:false,
    desc:"نقط فيتامين د للأطفال — الجرعة من الطبيب." },
  { id:"p502", name:"حفاضات بيبي جوي مقاس ٣ عدد ٦٠", sci:"—", brand:"Baby Joy", cat:"baby", form:"حفاضات", size:"٦٠ حفاضة", price:289, old:320, stock:12, rx:false,
    desc:"حفاضات مقاس ٣ (٤–٩ كجم)." },
  { id:"p503", name:"حليب نان ٢ عدد ٨٠٠ جم", sci:"حليب أطفال", brand:"Nestlé", cat:"baby", form:"بودرة", size:"٨٠٠ جم", price:410, stock:9, rx:false,
    desc:"حليب أطفال من ٦ شهور — استشيري طبيب الأطفال." },
  { id:"p504", name:"كريم سودو ١٢٥ جم", sci:"أكسيد الزنك", brand:"Sudocrem", cat:"baby", form:"كريم", size:"١٢٥ جم", price:210, stock:11, rx:false,
    desc:"كريم لالتهاب الحفاض وتهيج الجلد." },
  { id:"p505", name:"مناديل مبللة ٧٢ منديل", sci:"—", brand:"Johnson's", cat:"baby", form:"مناديل", size:"٧٢ منديل", price:45, stock:40, rx:false,
    desc:"مناديل مبللة خالية من الكحول." },

  /* ---------- أدوات ومستلزمات ---------- */
  { id:"p601", name:"بلاستر مقاوم للماء ٢٠ قطعة", sci:"—", brand:"Hansaplast", cat:"tools", form:"بلاستر", size:"٢٠ قطعة", price:25, stock:60, rx:false,
    desc:"بلاستر لاصق مقاوم للماء بأحجام مختلفة." },
  { id:"p602", name:"كمامات طبية ٥٠ قطعة", sci:"—", brand:"3M", cat:"tools", form:"كمامات", size:"٥٠ قطعة", price:45, stock:100, rx:false,
    desc:"كمامات طبية ثلاث طبقات." },
  { id:"p603", name:"ترمومتر رقمي", sci:"—", brand:"Omron", cat:"tools", form:"جهاز", size:"قطعة", price:149, old:180, stock:10, rx:false,
    desc:"ترمومتر رقمي لقياس الحرارة." },
  { id:"p604", name:"جهاز قياس ضغط رقمي", sci:"—", brand:"Omron", cat:"tools", form:"جهاز", size:"قطعة", price:950, stock:4, rx:false,
    desc:"جهاز ضغط رقمي للذراع مع ذاكرة قراءات." },
  { id:"p605", name:"جهاز قياس سكر + ٥٠ شريط", sci:"—", brand:"Accu-Chek", cat:"tools", form:"جهاز", size:"جهاز + ٥٠ شريط", price:420, stock:5, rx:false,
    desc:"جهاز قياس سكر الدم مع شرائط." },
  { id:"p606", name:"محلول ملح ٥٠٠ مل", sci:"كلوريد صوديوم ٠٫٩٪", brand:"Otsuka", cat:"tools", form:"محلول", size:"٥٠٠ مل", price:18, stock:80, rx:false,
    desc:"محلول ملح للاستخدام الطبي." },
  { id:"p607", name:"سرنجة أنسولين ١٠٠ قطعة", sci:"—", brand:"BD", cat:"tools", form:"سرنجات", size:"١٠٠ قطعة", price:120, stock:14, rx:false,
    desc:"سرنجات أنسولين دقيقة." }
];

/* عملاء تجريبيون (للطلبات والتقارير) */
const CUSTOMERS = [
  { id:"c1", name:"أم يوسف", phone:"01011112222", area:"سوهاج — حي الكوثر", orders:4 },
  { id:"c2", name:"محمد عبد الرحمن", phone:"01122223333", area:"سوهاج — المزلقان", orders:2 },
  { id:"c3", name:"سارة حسن", phone:"01233334444", area:"طهطا", orders:7 },
  { id:"c4", name:"أحمد فتحي", phone:"01044445555", area:"المراغة", orders:1 }
];

/* روشتة تجريبية — للعرض في وضع التجربة بدون مفتاح.
   النتيجة دي مش ناتجة عن تحليل صورة حقيقية؛ معمولة عشان خالد يشوف الشكل. */
const SAMPLE_RX = {
  image: "rx-sample.svg",
  patient: "مريض تجريبي",
  doctor: "د. أحمد سامي — باطنة",
  date: "٢٠٢٦/١٢/٢٨",
  stage1: [
    { n:1, name:"أوجمنتين ١ جم", dose:"قرص كل ١٢ ساعة لمدة ٧ أيام", qty:"١٤ قرص", legible:true },
    { n:2, name:"بروفين ٤٠٠", dose:"قرص بعد الأكل عند اللزوم", qty:"٢٠ قرص", legible:true },
    { n:3, name:"نكسيوم ٢٠", dose:"قرص قبل الفطار", qty:"١٤ قرص", legible:true },
    { n:4, name:"—", dose:"—", qty:"—", legible:false }
  ],
  stage2: [
    { n:1, verdict:"confirmed", note:"السطر مطابق للصورة" },
    { n:2, verdict:"confirmed", note:"السطر مطابق للصورة" },
    { n:3, verdict:"mismatch", note:"مكتوب «قبل الفطار» — المراجعة شايفة إن الكلمة غير واضحة، راجع الصورة" },
    { n:4, verdict:"unreadable", note:"السطر الرابع مش مقروء في الصورة" }
  ]
};
