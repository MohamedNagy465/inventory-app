import Link from "next/link";
import {
  ArrowLeft, BarChart3, Boxes, Check, ChevronDown, ClipboardList,
  CreditCard, Package, ShieldCheck, ShoppingCart, Users, Zap,
  Wallet, TrendingUp, FileText,
} from "lucide-react";

const features = [
  { icon: ShoppingCart, title: "مبيعات وفواتير أسرع", desc: "أنشئ الفواتير، سجّل عمليات البيع، وتابع تفاصيل كل عملية بسهولة." },
  { icon: Package, title: "مخزون تحت السيطرة", desc: "تابع المنتجات والكميات وحركة المخزون واعرف احتياجاتك في الوقت المناسب." },
  { icon: Users, title: "العملاء والمندوبون", desc: "ملفات العملاء، الحسابات، التحصيلات، ومتابعة أداء فريق المبيعات." },
  { icon: BarChart3, title: "تقارير تساعدك تقرر", desc: "تابع أرقام المبيعات والتحصيل وحركة العمل من ملخصات واضحة." },
  { icon: ShieldCheck, title: "صلاحيات لكل مستخدم", desc: "نظّم الوصول حسب دور كل شخص، وخلي كل مستخدم يشوف ما يحتاجه فقط." },
  { icon: Zap, title: "واجهة سهلة وسريعة", desc: "تصميم عملي يساعد فريقك ينجز مهامه اليومية بدون تعقيد." },
];


const workflow = [
  { number: "01", icon: ClipboardList, title: "سجّل عملياتك", desc: "أنشئ الفواتير وسجّل المبيعات والمعلومات الأساسية في خطوات بسيطة." },
  { number: "02", icon: Wallet, title: "تابع حساباتك", desc: "راجع التحصيلات، المبالغ المتبقية، وحسابات العملاء والمندوبين." },
  { number: "03", icon: TrendingUp, title: "راجع أداءك", desc: "استخدم التقارير والملخصات اليومية لفهم حركة شغلك واتخاذ قرارات أفضل." },
];


const faqs = [
  { q: "هل أقدر أتابع المبيعات والفواتير من مكان واحد؟", a: "نعم، النظام يجمع عمليات البيع والفواتير وملخصاتها لتسهيل المتابعة اليومية." },
  { q: "هل يمكن تنظيم صلاحيات الموظفين؟", a: "النظام يدعم أدوارًا وصلاحيات مختلفة، بحيث يصل كل مستخدم إلى الأدوات المناسبة لدوره." },
  { q: "هل أستطيع متابعة المخزون والعملاء؟", a: "يمكنك متابعة المنتجات والكميات، إلى جانب بيانات العملاء وحساباتهم والتحصيلات." },
  { q: "كيف أبدأ استخدام النظام؟", a: "اضغط على تسجيل الدخول، ثم استخدم حسابك للوصول إلى لوحة التحكم والوظائف المتاحة حسب صلاحياتك." },
];


export default function LandingPage() {
  return (
    <main dir="rtl" className="min-h-screen overflow-hidden bg-[#f7f9fc] text-slate-900">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-4 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20"><Boxes size={22}/></span>
            <span className="text-xl font-black tracking-tight">نظامك<span className="text-blue-600">.</span></span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 md:flex">
            <a href="#features" className="transition hover:text-blue-600">المميزات</a>
            <a href="#showcase" className="transition hover:text-blue-600">استعراض النظام</a>
            <a href="#how" className="transition hover:text-blue-600">كيف يعمل</a>
            <a href="#faq" className="transition hover:text-blue-600">الأسئلة الشائعة</a>
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <Link href="/login" className="hidden rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100 sm:inline-flex">تسجيل الدخول</Link>
            <Link href="/login" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700 sm:px-4">ابدأ الآن <ArrowLeft size={16}/></Link>
          </div>
        </div>
      </header>


      {/* Hero */}
      <section className="relative px-5 pb-20 pt-16 lg:px-8 lg:pb-28 lg:pt-24">
        <div className="pointer-events-none absolute -right-40 -top-36 h-[520px] w-[520px] rounded-full bg-blue-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -left-40 top-32 h-[420px] w-[420px] rounded-full bg-cyan-100/70 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
          <div className="max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-bold text-blue-700 shadow-sm"><span className="h-2 w-2 rounded-full bg-blue-500"/> إدارة أعمالك… بشكل أذكى</div>
            <h1 className="text-4xl font-black leading-[1.35] tracking-tight sm:text-5xl lg:text-6xl">كل تفاصيل شغلك،<br/><span className="text-blue-600">في مكان واحد.</span></h1>
            <p className="mt-6 max-w-xl text-lg leading-9 text-slate-600">من المبيعات والفواتير إلى المخزون والعملاء والتقارير — نظام متكامل يساعدك تدير يومك بثقة، وتعرف أرقامك في أي وقت.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/login" className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-4 font-bold text-white shadow-xl shadow-blue-600/20 transition hover:-translate-y-1 hover:bg-blue-700">ابدأ استخدام النظام <ArrowLeft size={18}/></Link>
              <a href="#features" className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-4 font-bold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50">اكتشف المميزات <ChevronDown size={18}/></a>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-slate-500">
              <span className="flex items-center gap-2"><Check size={16} className="text-emerald-500" /> سهل الاستخدام</span>
              <span className="flex items-center gap-2"><Check size={16} className="text-emerald-500" /> بيانات واضحة</span>
              <span className="flex items-center gap-2"><Check size={16} className="text-emerald-500" /> إدارة من مكان واحد</span>
            </div>
          </div>


          {/* Dashboard preview */}
          <div className="relative mx-auto w-full max-w-[620px]">
            <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-blue-200/70 via-cyan-100/40 to-indigo-100/70 blur-2xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white p-3 shadow-2xl shadow-slate-300/40">
              <div className="rounded-[1.5rem] bg-[#f6f8fc] p-4 sm:p-5">
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600 text-white"><Boxes size={17}/></span>
                    <div><div className="text-sm font-black">لوحة التحكم</div><div className="text-[10px] text-slate-400">ملخص أداء اليوم</div></div>
                  </div>
                  <div className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-500">اليوم ▾</div>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[{label:"إجمالي المبيعات",value:"12,850",color:"text-blue-600",icon:CreditCard},{label:"الفواتير",value:"128",color:"text-violet-600",icon:ClipboardList},{label:"العملاء",value:"86",color:"text-emerald-600",icon:Users},{label:"المنتجات",value:"342",color:"text-orange-500",icon:Package}].map((item,i)=>{const Icon=item.icon;return <div key={i} className="rounded-2xl border border-slate-100 bg-white p-3 shadow-sm"><div className={`mb-2 inline-grid h-8 w-8 place-items-center rounded-xl bg-slate-50 ${item.color}`}><Icon size={15}/></div><div className="text-[10px] font-medium text-slate-400">{item.label}</div><div className="mt-1 text-lg font-black text-slate-800">{item.value}</div></div>})}
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-[1.5fr_1fr]">
                  <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                    <div className="mb-3 flex items-center justify-between"><span className="text-xs font-bold">نظرة على المبيعات</span><span className="text-[10px] text-emerald-600">+12.8%</span></div>
                    <div className="flex h-32 items-end gap-2">{[32,48,40,66,54,78,58,92,70,84,62,100].map((h,i)=><div key={i} className="flex-1 rounded-t-md bg-gradient-to-t from-blue-600 to-cyan-400 opacity-90" style={{height:`${h}%`}}/>)}</div>
                    <div className="mt-2 flex justify-between text-[9px] text-slate-400"><span>الأسبوع الماضي</span><span>هذا الأسبوع</span></div>
                  </div>
                  <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                    <div className="text-xs font-bold">ملخص التحصيل</div>
                    <div className="mx-auto my-4 grid h-28 w-28 place-items-center rounded-full" style={{background:"conic-gradient(#2563eb 0 72%, #e2e8f0 72% 100%)"}}>
                      <div className="grid h-20 w-20 place-items-center rounded-full bg-white"><div className="text-center"><div className="text-lg font-black">72%</div><div className="text-[9px] text-slate-400">تم تحصيله</div></div></div>
                    </div>
                    <div className="space-y-2 text-[10px]"><div className="flex justify-between"><span className="text-slate-400">محصل</span><b className="text-slate-700">9,240 ر.س</b></div><div className="flex justify-between"><span className="text-slate-400">متبقي</span><b className="text-slate-700">3,610 ر.س</b></div></div>
                  </div>
                </div>
                <div className="mt-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                  <div className="mb-3 flex items-center justify-between"><span className="text-xs font-bold">آخر العمليات</span><span className="text-[10px] font-semibold text-blue-600">عرض الكل</span></div>
                  <div className="space-y-2">{["فاتورة بيع #1048","فاتورة بيع #1047","فاتورة بيع #1046"].map((name,i)=><div key={name} className="flex items-center justify-between border-b border-slate-50 pb-2 last:border-0 last:pb-0"><div className="flex items-center gap-2"><span className="grid h-7 w-7 place-items-center rounded-lg bg-blue-50 text-blue-600"><ClipboardList size={13}/></span><span className="text-[10px] font-semibold text-slate-600">{name}</span></div><span className="text-[10px] font-bold text-slate-700">{["850","1,250","430"][i]} ر.س</span></div>)}</div>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 -right-5 hidden rounded-2xl border border-white bg-white px-4 py-3 shadow-xl sm:block">
              <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><Check size={20}/></span><div><div className="text-xs font-black text-slate-800">كل شيء تحت السيطرة</div><div className="text-[10px] text-slate-400">تابع شغلك لحظة بلحظة</div></div></div>
            </div>
          </div>
        </div>
      </section>


      {/* Metrics strip */}
      <section className="px-5 pb-8 lg:px-8">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-4 sm:p-7">
          {[{icon:ShoppingCart,label:"عمليات البيع",value:"بسهولة"},{icon:Package,label:"إدارة المخزون",value:"بدقة"},{icon:Users,label:"العملاء والفريق",value:"منظم"},{icon:BarChart3,label:"التقارير",value:"واضحة"}].map((item,i)=>{const Icon=item.icon;return <div key={i} className="flex items-center gap-3 p-2"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-blue-50 text-blue-600"><Icon size={20}/></span><div><div className="text-lg font-black text-slate-900">{item.value}</div><div className="text-xs font-semibold text-slate-500">{item.label}</div></div></div>})}
        </div>
      </section>


      {/* Features */}
      <section id="features" className="px-5 py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center"><span className="text-sm font-black text-blue-600">مميزات النظام</span><h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">أدوات تحتاجها. في نظام واحد.</h2><p className="mt-4 leading-8 text-slate-500">بدل ما تتنقل بين ملفات وأدوات مختلفة، اجمع عملياتك اليومية في مكان واحد واضح ومنظم.</p></div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{features.map((feature,i)=>{const Icon=feature.icon;return <article key={i} className="group rounded-3xl border border-slate-200/80 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white"><Icon size={22}/></div><h3 className="mt-5 text-lg font-black">{feature.title}</h3><p className="mt-2 leading-7 text-slate-500">{feature.desc}</p></article>})}</div>
        </div>
      </section>


      {/* Product showcase */}
      <section id="showcase" className="overflow-hidden bg-white px-5 py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center"><span className="text-sm font-black text-blue-600">استعراض النظام</span><h2 className="mt-3 text-3xl font-black sm:text-4xl">كل أدواتك اليومية، قدامك بوضوح.</h2><p className="mt-4 leading-8 text-slate-500">واجهة تجمع أهم العمليات وتخليك تنتقل بين المهام من غير تعقيد.</p></div>
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            <article className="rounded-3xl border border-slate-200 bg-[#f8fafc] p-5 transition hover:-translate-y-1 hover:shadow-lg"><div className="mb-4 flex items-center gap-2"><span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-600 text-white"><FileText size={19}/></span><h3 className="font-black">الفواتير والمبيعات</h3></div><div className="rounded-2xl bg-white p-4 shadow-sm"><div className="flex justify-between text-xs text-slate-400"><span>فاتورة جديدة</span><span className="rounded-full bg-emerald-50 px-2 py-1 text-emerald-600">مكتملة</span></div><div className="mt-4 h-2 rounded-full bg-slate-100"><div className="h-2 w-3/4 rounded-full bg-blue-500"/></div><div className="mt-4 grid grid-cols-2 gap-2"><div className="rounded-xl bg-slate-50 p-3"><span className="text-xs text-slate-400">الإجمالي</span><p className="mt-1 font-black">2,450 ر.س</p></div><div className="rounded-xl bg-slate-50 p-3"><span className="text-xs text-slate-400">عدد المنتجات</span><p className="mt-1 font-black">8 منتجات</p></div></div></div><p className="mt-4 text-sm leading-7 text-slate-500">إنشاء ومراجعة الفواتير ومتابعة تفاصيل عمليات البيع.</p></article>
            <article className="rounded-3xl border border-slate-200 bg-[#f8fafc] p-5 transition hover:-translate-y-1 hover:shadow-lg"><div className="mb-4 flex items-center gap-2"><span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-600 text-white"><Package size={19}/></span><h3 className="font-black">المخزون والمنتجات</h3></div><div className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">{[{name:"منتج A",stock:"متوفر",width:"w-4/5"},{name:"منتج B",stock:"مخزون متوسط",width:"w-1/2"},{name:"منتج C",stock:"قارب على النفاد",width:"w-1/4"}].map((x,i)=><div key={i}><div className="mb-1 flex justify-between text-xs"><b>{x.name}</b><span className="text-slate-400">{x.stock}</span></div><div className="h-2 rounded-full bg-slate-100"><div className={`h-2 rounded-full bg-violet-500 ${x.width}`}/></div></div>)}</div><p className="mt-4 text-sm leading-7 text-slate-500">نظرة سريعة على المنتجات ومستويات المخزون لمتابعة احتياجاتك.</p></article>
            <article className="rounded-3xl border border-slate-200 bg-[#f8fafc] p-5 transition hover:-translate-y-1 hover:shadow-lg"><div className="mb-4 flex items-center gap-2"><span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-600 text-white"><BarChart3 size={19}/></span><h3 className="font-black">التقارير والمتابعة</h3></div><div className="rounded-2xl bg-white p-4 shadow-sm"><div className="mb-3 flex items-center justify-between"><span className="text-xs font-bold">نشاط المبيعات</span><span className="text-xs text-emerald-600">متابعة</span></div><div className="flex h-28 items-end gap-2">{[35,60,44,75,53,92,66,82].map((h,i)=><div key={i} className="flex-1 rounded-t-lg bg-gradient-to-t from-emerald-600 to-teal-400" style={{height:`${h}%`}}/>)}</div><div className="mt-3 flex justify-between text-[10px] text-slate-400"><span>ملخص</span><span>تحليل الأداء</span></div></div><p className="mt-4 text-sm leading-7 text-slate-500">راجع المؤشرات والتقارير لتعرف وضع العمل وتتابع الأداء.</p></article>
          </div>
          <p className="mt-5 text-center text-xs text-slate-400">العروض داخل القسم توضيحية للتصميم وليست بيانات تشغيل فعلية.</p>
        </div>
      </section>


      {/* How it works */}
      <section id="how" className="px-5 py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center"><span className="text-sm font-black text-blue-600">طريقة العمل</span><h2 className="mt-3 text-3xl font-black sm:text-4xl">ابدأ بسهولة. وتابع كل التفاصيل.</h2><p className="mt-4 leading-8 text-slate-500">خطوات يومية بسيطة تساعدك تفضل متابع عملياتك وأرقامك.</p></div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">{workflow.map((step,i)=>{const Icon=step.icon;return <article key={i} className="relative rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"><div className="flex items-center justify-between"><span className="text-4xl font-black text-blue-100">{step.number}</span><span className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-blue-600"><Icon size={22}/></span></div><h3 className="mt-6 text-xl font-black">{step.title}</h3><p className="mt-3 leading-7 text-slate-500">{step.desc}</p></article>})}</div>
        </div>
      </section>


      {/* Benefits */}
      <section className="bg-white px-5 py-20 lg:px-8 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div><span className="text-sm font-black text-blue-600">من يومك إلى الصورة الكاملة</span><h2 className="mt-3 text-3xl font-black leading-snug sm:text-4xl">قرارات أفضل تبدأ<br/>من أرقام واضحة.</h2><p className="mt-5 max-w-xl leading-8 text-slate-500">تابع تفاصيل الشغل اليومية، واعرف المبيعات والتحصيل والمستحقات وحركة المخزون، من غير ما تضيع وقتك في تجميع البيانات يدويًا.</p><ul className="mt-7 space-y-4">{["متابعة المبيعات والفواتير بسهولة","معرفة التحصيل والمبالغ المستحقة","تقارير يومية تساعدك تراجع أداء العمل","إدارة المستخدمين حسب صلاحياتهم"].map((x)=><li key={x} className="flex items-center gap-3 font-bold text-slate-700"><span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-50 text-emerald-600"><Check size={14}/></span>{x}</li>)}</ul></div>
          <div className="rounded-[2rem] bg-gradient-to-br from-blue-600 to-indigo-700 p-8 text-white shadow-2xl shadow-blue-700/15"><div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/15"><BarChart3 size={27}/></div><h3 className="mt-6 text-2xl font-black">صورة واضحة لشغلك</h3><p className="mt-3 leading-8 text-blue-100">كل ما تحتاج معرفته عن أداء العمل، من ملخص سريع إلى التفاصيل، عشان تقدر تتابع وتتحرك بثقة.</p><div className="mt-8 grid grid-cols-2 gap-3"><div className="rounded-2xl bg-white/10 p-4"><div className="text-sm text-blue-100">متابعة يومية</div><div className="mt-1 text-xl font-black">Sales & Reports</div></div><div className="rounded-2xl bg-white/10 p-4"><div className="text-sm text-blue-100">إدارة متكاملة</div><div className="mt-1 text-xl font-black">Stock & Customers</div></div></div></div>
        </div>
      </section>


      {/* FAQ */}
      <section id="faq" className="px-5 py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-4xl">
          <div className="text-center"><span className="text-sm font-black text-blue-600">الأسئلة الشائعة</span><h2 className="mt-3 text-3xl font-black sm:text-4xl">عندك سؤال؟</h2><p className="mt-4 leading-8 text-slate-500">إجابات سريعة عن أهم تفاصيل استخدام النظام.</p></div>
          <div className="mt-10 space-y-3">{faqs.map((faq,i)=><details key={i} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-slate-800"><span>{faq.q}</span><ChevronDown size={18} className="shrink-0 text-blue-600 transition group-open:rotate-180"/></summary><p className="mt-4 border-t border-slate-100 pt-4 leading-7 text-slate-500">{faq.a}</p></details>)}</div>
        </div>
      </section>


      {/* CTA */}
      <section id="about" className="px-5 pb-20 lg:px-8 lg:pb-24">
        <div className="mx-auto max-w-5xl rounded-[2.5rem] bg-slate-900 px-7 py-12 text-center text-white sm:px-14 sm:py-16"><span className="text-sm font-bold text-blue-300">ابدأ من هنا</span><h2 className="mt-3 text-3xl font-black sm:text-4xl">خلّي إدارة شغلك أسهل.</h2><p className="mx-auto mt-4 max-w-2xl leading-8 text-slate-300">نظام واحد يجمع عملياتك، يسهّل المتابعة، ويوفر لك رؤية أوضح لكل يوم.</p><Link href="/login" className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-4 font-bold text-white transition hover:bg-blue-500">الدخول إلى النظام <ArrowLeft size={18}/></Link></div>
      </section>


      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white px-5 py-12 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 md:grid-cols-3">
            <div><Link href="/" className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20"><Boxes size={22}/></span><span className="text-xl font-black tracking-tight text-slate-900">نظامك<span className="text-blue-600">.</span></span></Link><p className="mt-4 max-w-sm text-sm leading-7 text-slate-500">حل متكامل لإدارة أعمالك، مبيعاتك، مخزونك، وعملائك من مكان واحد بكل سهولة واحترافية.</p></div>
            <div><h3 className="mb-4 font-black text-slate-900">روابط سريعة</h3><div className="flex flex-col gap-3 text-sm font-medium text-slate-500"><a href="#features" className="transition hover:text-blue-600">مميزات النظام</a><a href="#showcase" className="transition hover:text-blue-600">استعراض النظام</a><a href="#how" className="transition hover:text-blue-600">كيف يعمل</a><a href="#faq" className="transition hover:text-blue-600">الأسئلة الشائعة</a></div></div>
            <div><h3 className="mb-4 font-black text-slate-900">الوصول للنظام</h3><p className="mb-4 text-sm leading-7 text-slate-500">ابدأ إدارة أعمالك بشكل أكثر تنظيمًا ووضوحًا.</p><Link href="/login" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700">تسجيل الدخول <ArrowLeft size={16}/></Link></div>
          </div>
          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-sm text-slate-400 sm:flex-row"><span>© 2026 نظامك. جميع الحقوق محفوظة.</span><span className="font-medium">صُمم لتسهيل إدارة أعمالك</span><Link href="/login" className="font-bold text-blue-600 hover:text-blue-700">تسجيل الدخول</Link></div>
        </div>
      </footer>
    </main>
  );
}
