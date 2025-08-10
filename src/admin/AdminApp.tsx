import React, { useEffect, useState } from "react";
import { adminIsLogged, adminLogin, adminLogout, adminListBookings, adminUpdateStatus, type Booking } from "../lib/api";
import { ShieldCheck, LogOut, LogIn, Search } from "lucide-react";

const statusOptions: NonNullable<Booking['status']>[] = ["pending","confirmed","assigned","on_the_way","completed","cancelled"];

export default function AdminApp(){
  const [logged, setLogged] = useState(adminIsLogged());
  const [pass, setPass] = useState("");
  const [items, setItems] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState("");

  async function load(){
    setLoading(true);
    try {
      const data = await adminListBookings();
      setItems(data);
    } finally { setLoading(false); }
  }
  useEffect(()=>{ if(logged) load(); }, [logged]);

  if(!logged){
    return (
      <div className="min-h-screen grid place-items-center bg-slate-50 p-4">
        <div className="bg-white border rounded-2xl p-6 w-full max-w-md shadow">
          <div className="flex items-center gap-2 text-xl font-extrabold"><ShieldCheck className="w-5 h-5" /> 4U Admin</div>
          <p className="opacity-70 text-sm mt-1">أدخل رمز الإدارة للمتابعة (وضع تجريبي).</p>
          <input value={pass} onChange={e=>setPass(e.target.value)} placeholder="رمز الإدارة" className="w-full border rounded-xl px-3 py-2 mt-3" />
          <button disabled={!pass} onClick={async()=>{ const r = await adminLogin(pass); if(r.ok) setLogged(true); }} className="w-full mt-3 rounded-xl bg-slate-900 text-white px-4 py-2 font-semibold inline-flex items-center justify-center gap-2"><LogIn className="w-4 h-4" /> دخول</button>
          <a href="/" className="block text-center text-sm underline mt-3">العودة للتطبيق</a>
        </div>
      </div>
    );
  }

  const filtered = items.filter(b => !q || [b.address, b.service_name_ar, b.service_name_en, b.provider_name, b.status].join(" ").toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 font-extrabold text-xl"><ShieldCheck className="w-5 h-5" /> 4U Admin</div>
          <div className="flex items-center gap-2">
            <a href="/" className="text-sm underline">الواجهة الرئيسية</a>
            <button onClick={()=>{ adminLogout(); setLogged(false); }} className="inline-flex items-center gap-2 rounded-xl border px-3 py-1 text-sm hover:bg-slate-50"><LogOut className="w-4 h-4" /> خروج</button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-4">
        <div className="rounded-2xl p-4 bg-white border shadow-sm">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-5 h-5 absolute top-1/2 -translate-y-1/2 ms-3 opacity-70" />
              <input value={q} onChange={e=>setQ(e.target.value)} placeholder="ابحث في الحجوزات…" className="w-full ps-10 pe-4 py-2 rounded-xl border" />
            </div>
            <button onClick={load} className="rounded-xl border px-4 py-2 hover:bg-slate-50">تحديث</button>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="[&>th]:text-start [&>th]:px-3 [&>th]:py-2 border-b">
                  <th>الخدمة</th><th>التاريخ/الوقت</th><th>العنوان</th><th>الكمية</th><th>الإجمالي</th><th>المزوّد</th><th>الحالة</th><th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(b => (
                  <tr key={b.id} className="[&>td]:px-3 [&>td]:py-2 border-b align-top">
                    <td>{b.service_name_ar || b.service_name_en}</td>
                    <td>{b.date} • {b.time}</td>
                    <td className="max-w-xs">{b.address}</td>
                    <td>x{b.qty}</td>
                    <td>{Number(b.total).toLocaleString('en-US')} AED</td>
                    <td>
                      <input defaultValue={b.provider_name || ''} onBlur={async (e)=>{ await adminUpdateStatus(b.id!, b.status || 'pending', e.currentTarget.value); }} className="border rounded-lg px-2 py-1 w-36" placeholder="اسم المزوّد" />
                    </td>
                    <td><StatusBadge status={b.status || 'pending'} /></td>
                    <td className="space-x-2 rtl:space-x-reverse">
                      <div className="flex flex-wrap gap-1">
                        {statusOptions.map(s => (
                          <button key={s} onClick={async()=>{ await adminUpdateStatus(b.id!, s); load(); }} className={`text-xs rounded-lg border px-2 py-1 hover:bg-slate-50 ${s===(b.status||'pending')?'bg-slate-100':''}`}>{statusLabel(s)}</button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {loading && <div className="p-3 text-sm opacity-70">جاري التحميل…</div>}
            {!loading && filtered.length === 0 && <div className="p-3 text-sm opacity-70">لا توجد نتائج.</div>}
          </div>
        </div>
      </main>
    </div>
  );
}

function StatusBadge({ status }:{ status: NonNullable<Booking['status']> }){
  const map:any = {
    pending: { label: "قيد المراجعة", cls: "bg-slate-100 text-slate-700" },
    confirmed: { label: "مؤكد", cls: "bg-blue-100 text-blue-700" },
    assigned: { label: "تم التعيين", cls: "bg-amber-100 text-amber-700" },
    on_the_way: { label: "في الطريق", cls: "bg-purple-100 text-purple-700" },
    completed: { label: "مكتمل", cls: "bg-green-100 text-green-700" },
    cancelled: { label: "ملغي", cls: "bg-rose-100 text-rose-700" },
  };
  return <span className={`px-2 py-1 rounded-lg text-xs font-semibold ${map[status].cls}`}>{map[status].label}</span>;
}

function statusLabel(s: NonNullable<Booking['status']>){
  switch(s){
    case 'pending': return 'قيد المراجعة';
    case 'confirmed': return 'مؤكد';
    case 'assigned': return 'تم التعيين';
    case 'on_the_way': return 'في الطريق';
    case 'completed': return 'مكتمل';
    case 'cancelled': return 'ملغي';
  }
}
