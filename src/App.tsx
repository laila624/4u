import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Sparkles, Calendar, ShieldCheck } from "lucide-react";
import { createBookings } from "./lib/api";

type Lang = "ar" | "en";
type Service = { id:string; name_ar:string; name_en:string; price:number; unit:string; rating:number; duration:string; };
type Category = { id:string; name_ar:string; name_en:string; desc_ar:string; desc_en:string; accent:string; services:Service[]; };

const CATEGORIES: Category[] = [
  { id: "cleaning", name_ar: "تنظيف المنازل", name_en: "Home Cleaning", desc_ar: "تنظيف يومي، أسبوعي، تنظيف عميق، بعد البناء", desc_en: "Daily, weekly, deep cleaning, post-construction", accent: "from-emerald-500 to-teal-500",
    services: [
      { id: "clean-daily", name_ar: "تنظيف يومي", name_en: "Daily Cleaning", price: 35, unit: "درهم/ساعة", rating: 4.8, duration: "2-4 ساعات" },
      { id: "clean-deep", name_ar: "تنظيف عميق", name_en: "Deep Cleaning", price: 299, unit: "درهم/زيارة", rating: 4.7, duration: "4-6 ساعات" },
      { id: "clean-move", name_ar: "تنظيف انتقال/خروج", name_en: "Move-in/Move-out", price: 449, unit: "درهم/زيارة", rating: 4.6, duration: "6-8 ساعات" },
    ]},
  { id: "staffing", name_ar: "توفير عمالة بالعقود", name_en: "Annual Staffing", desc_ar: "مدبرة منزل، مربية، سائق بعقود شهرية/سنوية", desc_en: "Maids, nannies, drivers on monthly/annual contracts", accent: "from-indigo-500 to-sky-500",
    services: [
      { id: "staff-maid", name_ar: "مدبرة منزل (شهري)", name_en: "Maid (Monthly)", price: 2499, unit: "درهم/شهر", rating: 4.9, duration: "8 ساعات/يوم" },
      { id: "staff-nanny", name_ar: "مربية أطفال (شهري)", name_en: "Nanny (Monthly)", price: 2999, unit: "درهم/شهر", rating: 4.8, duration: "8 ساعات/يوم" },
      { id: "staff-driver", name_ar: "سائق (سنوي)", name_en: "Driver (Annual)", price: 28999, unit: "درهم/سنة", rating: 4.7, duration: "دوام كامل" },
    ]},
  { id: "travel", name_ar: "سياحة وسفر", name_en: "Travel & Tours", desc_ar: "تذاكر، فنادق، باقات، رحلات خاصة", desc_en: "Flights, hotels, packages, private tours", accent: "from-pink-500 to-rose-500",
    services: [
      { id: "travel-flights", name_ar: "حجز تذاكر طيران", name_en: "Flight Tickets", price: 49, unit: "درهم/تذكرة (رسوم)", rating: 4.5, duration: "فوري" },
      { id: "travel-hotel", name_ar: "حجز فنادق", name_en: "Hotel Booking", price: 0, unit: "عمولة مضمّنة", rating: 4.6, duration: "فوري" },
      { id: "travel-safari", name_ar: "رحلة سفاري صحراوية", name_en: "Desert Safari", price: 149, unit: "درهم/فرد", rating: 4.7, duration: "4-6 ساعات" },
    ]},
  { id: "spa", name_ar: "سبا وحمام مغربي", name_en: "Spa & Moroccan Hammam", desc_ar: "حمام مغربي، جلسات بخار، باقات", desc_en: "Hammam, steam, packages", accent: "from-amber-500 to-orange-500",
    services: [
      { id: "hammam-classic", name_ar: "حمام مغربي كلاسيك", name_en: "Classic Hammam", price: 179, unit: "درهم/جلسة", rating: 4.8, duration: "60 دقيقة" },
      { id: "hammam-deluxe", name_ar: "حمام ديلوكس + مساج", name_en: "Deluxe Hammam + Massage", price: 299, unit: "درهم/جلسة", rating: 4.9, duration: "90 دقيقة" },
    ]},
  { id: "salon", name_ar: "صالون وحلاقة", name_en: "Salon & Barber", desc_ar: "حلاقة رجالية، تصفيف سيدات، مانيكير", desc_en: "Barber, hair styling, mani/pedi", accent: "from-fuchsia-500 to-violet-500",
    services: [
      { id: "barber-men", name_ar: "حلاقة رجالية VIP", name_en: "VIP Men's Grooming", price: 99, unit: "درهم/جلسة", rating: 4.7, duration: "45 دقيقة" },
      { id: "salon-ladies", name_ar: "تصفيف شعر سيدات", name_en: "Ladies Hair Styling", price: 149, unit: "درهم/جلسة", rating: 4.6, duration: "60-90 دقيقة" },
      { id: "mani-pedi", name_ar: "مانيكير وباديكير", name_en: "Mani & Pedi", price: 129, unit: "درهم/جلسة", rating: 4.8, duration: "60 دقيقة" },
    ]},
];

export default function App4U(){
  const [lang, setLang] = useState<Lang>("ar");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<any[]>([]);
  const [view, setView] = useState<"home"|"categories"|"success">("home");
  const t = (ar:string,en:string)=> lang==="ar"?ar:en;

  const results = useMemo(()=>{
    const q = query.toLowerCase();
    return (q? CATEGORIES.map(c=>({...c, services: c.services.filter(s=> (s.name_ar+s.name_en).toLowerCase().includes(q))})).filter(c=>c.services.length): CATEGORIES);
  },[query]);

  async function checkout(){
    if(cart.length===0) return;
    const payload = cart.map(it => ({
      service_id: it.id,
      service_name_ar: it.name_ar,
      service_name_en: it.name_en,
      date: it.date,
      time: it.time,
      address: it.address,
      notes: it.notes,
      qty: it.qty || 1,
      price_each: it.price,
      total: (it.qty||1) * it.price,
    }));
    await createBookings(payload);
    setCart([]);
    setView("success");
  }

  return (
    <div dir={lang==='ar'?'rtl':'ltr'} className="min-h-screen bg-gradient-to-b from-slate-50 to-white text-slate-900">
      <header className="sticky top-0 z-40 backdrop-blur bg-white/70 border-b">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center gap-3">
          <div className="flex items-center gap-2 font-bold text-xl"><Sparkles className="w-5 h-5" /><span>4U</span></div>
          <div className="flex-1" />
          <a href="/admin" className="text-sm underline">{t("لوحة الإدارة","Admin Panel")}</a>
          <button onClick={()=>setLang(l=>l==='ar'?'en':'ar')} className="ms-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm hover:bg-slate-50">{lang==='ar'?'EN':'AR'}</button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 pt-6 pb-2">
        <div className="grid md:grid-cols-5 gap-4">
          <div className="md:col-span-3 p-5 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-700 text-white shadow">
            <div className="flex items-center gap-2 opacity-90 text-sm"><ShieldCheck className="w-4 h-4" /> {t("مزودون موثوقون وفوريون","Trusted, on-demand providers")}</div>
            <h1 className="mt-2 text-2xl md:text-3xl font-extrabold">{t("كل خدماتك في تطبيق واحد","All your services in one app")}</h1>
            <p className="mt-2 opacity-90">{t("تنظيف، عمالة، سفر، سبا، صالون وأكثر — احجز الآن وادفع بأمان.","Cleaning, staffing, travel, spa, salon & more — book now and pay securely.")}</p>
            <div className="mt-4 flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-5 h-5 absolute top-1/2 -translate-y-1/2 ms-3 opacity-70" />
                <input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder={t("ابحث عن خدمة…","Search a service…")} className="w-full ps-10 pe-4 py-2 rounded-xl text-slate-900" />
              </div>
              <button onClick={()=>setView("categories")} className="inline-flex items-center gap-2 rounded-xl bg-white text-slate-900 px-4 py-2 font-semibold shadow hover:shadow-md">
                {t("تصفح الكل","Browse all")} <Calendar className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="md:col-span-2 grid grid-cols-2 gap-3">
            {CATEGORIES.slice(0,4).map(c => (
              <div key={c.id} className={`rounded-2xl p-4 text-white shadow bg-gradient-to-br ${c.accent}`}>
                <div className="text-lg font-bold">{t(c.name_ar,c.name_en)}</div>
                <div className="text-xs/5 opacity-90 mt-1">{t(c.desc_ar,c.desc_en)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 pb-24">
        <AnimatePresence mode="wait">
          {view==="categories" && (
            <motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} className="mt-6 grid md:grid-cols-3 gap-4">
              {results.map(c => (
                <div key={c.id} className="rounded-2xl p-5 bg-white border shadow-sm">
                  <div className="text-xl font-extrabold">{t(c.name_ar,c.name_en)}</div>
                  <div className="opacity-80">{t(c.desc_ar,c.desc_en)}</div>
                  <div className="mt-3 grid gap-3">
                    {c.services.map(s => (
                      <div key={s.id} className="rounded-xl border p-3">
                        <div className="flex items-center justify-between">
                          <div className="font-bold">{t(s.name_ar,s.name_en)}</div>
                          <div className="text-sm opacity-70">{s.duration}</div>
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                          <input type="date" className="border rounded-xl px-2 py-2" defaultValue={new Date().toISOString().slice(0,10)} id={`d-${s.id}`} />
                          <input type="time" className="border rounded-xl px-2 py-2" defaultValue="10:00" id={`t-${s.id}`} />
                          <input className="col-span-2 border rounded-xl px-2 py-2" placeholder={t("العنوان بالتفصيل","Full address")} id={`a-${s.id}`} />
                          <textarea className="col-span-2 border rounded-xl px-2 py-2" placeholder={t("ملاحظات (اختياري)","Notes (optional)")} rows={2} id={`n-${s.id}`}></textarea>
                        </div>
                        <button onClick={()=>{
                          const date = (document.getElementById(`d-${s.id}`) as HTMLInputElement).value;
                          const time = (document.getElementById(`t-${s.id}`) as HTMLInputElement).value;
                          const address = (document.getElementById(`a-${s.id}`) as HTMLInputElement).value;
                          const notes = (document.getElementById(`n-${s.id}`) as HTMLTextAreaElement).value;
                          const item = { ...s, date, time, address, notes, qty:1 };
                          setCart(c=>[...c, item]);
                        }} className="mt-2 rounded-xl bg-slate-900 text-white px-3 py-2 font-semibold">{"أضف للسلة"}</button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {view==="success" && (
            <motion.div initial={{opacity:0,scale:0.98}} animate={{opacity:1,scale:1}} exit={{opacity:0}} className="mt-10 max-w-xl mx-auto text-center">
              <div className="inline-block rounded-2xl p-6 bg-green-50 border border-green-200">
                <ShieldCheck className="w-10 h-10 text-green-600 mx-auto" />
                <h3 className="mt-2 text-2xl font-extrabold text-green-700">{t("تم حفظ الحجز","Booking Saved")}</h3>
                <p className="mt-1 opacity-80">{t("ستتواصل الإدارة لتأكيد الموعد.","Admin will contact you to confirm.")}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {cart.length>0 && (
        <div className="fixed bottom-4 right-4 left-4 md:left-auto md:right-6 md:bottom-6 max-w-md md:w-full md:max-w-sm ms-auto">
          <div className="rounded-2xl p-4 bg-slate-900 text-white shadow-xl">
            <div className="font-bold">{t("سلة مؤقتة","Quick Cart")}</div>
            <div className="text-xs opacity-80 mt-1">{t("عدد العناصر","Items")}: {cart.length}</div>
            <button onClick={checkout} className="mt-3 w-full rounded-xl bg-white text-slate-900 px-4 py-3 font-semibold hover:opacity-90">{t("تأكيد وحفظ الحجز","Confirm & Save Booking")}</button>
          </div>
        </div>
      )}
    </div>
  );
}
