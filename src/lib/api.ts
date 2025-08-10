import { supabase, hasSupabase } from './supabase';

export type Booking = {
  id?: string;
  user_id?: string | null;
  service_id: string;
  service_name_ar: string;
  service_name_en: string;
  date: string;
  time: string;
  address: string;
  notes?: string;
  qty: number;
  price_each: number;
  total: number;
  status?: 'pending'|'confirmed'|'assigned'|'on_the_way'|'completed'|'cancelled';
  provider_name?: string | null;
  created_at?: string;
  updated_at?: string;
};

export async function createBookings(bookings: Booking[], userId?: string | null) {
  if (hasSupabase) {
    const payload = bookings.map(b => ({ ...b, user_id: userId || null }));
    const { data, error } = await supabase.from('bookings').insert(payload).select('id');
    if (error) return { ok: false, message: error.message };
    return { ok: true, ids: data?.map((d: any) => d.id) };
  } else {
    const arr = JSON.parse(localStorage.getItem('demo_bookings') || '[]');
    const ids = bookings.map((b, i) => (Date.now() + i).toString());
    const withIds = bookings.map((b, i) => ({ ...b, id: ids[i], status: 'pending', created_at: new Date().toISOString() }));
    localStorage.setItem('demo_bookings', JSON.stringify(arr.concat(withIds)));
    return { ok: true, ids };
  }
}

export async function listBookings(): Promise<Booking[]> {
  if (hasSupabase) {
    const { data, error } = await supabase.from('bookings').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data as any;
  } else {
    return JSON.parse(localStorage.getItem('demo_bookings') || '[]');
  }
}

const ADMIN_PASS = import.meta.env.VITE_ADMIN_PASS;

export async function adminLogin(pass: string) {
  if (hasSupabase) {
    if (!pass) return { ok: false, message: 'Missing pass' };
    localStorage.setItem('admin_session', '1');
    return { ok: true };
  } else {
    if (ADMIN_PASS && pass !== ADMIN_PASS) return { ok: false, message: 'رمز غير صحيح' };
    localStorage.setItem('admin_session', '1');
    return { ok: true };
  }
}

export function adminIsLogged() {
  return localStorage.getItem('admin_session') === '1';
}
export function adminLogout() { localStorage.removeItem('admin_session'); }

export async function adminListBookings(): Promise<Booking[]> {
  return await listBookings();
}

export async function adminUpdateStatus(id: string, status: NonNullable<Booking['status']>, provider_name?: string) {
  if (hasSupabase) {
    const { error } = await supabase.from('bookings').update({ status, provider_name }).eq('id', id);
    if (error) return { ok: false, message: error.message };
    return { ok: true };
  } else {
    const arr: Booking[] = JSON.parse(localStorage.getItem('demo_bookings') || '[]');
    const idx = arr.findIndex(b => b.id === id);
    if (idx >= 0) {
      arr[idx].status = status;
      if (provider_name !== undefined) arr[idx].provider_name = provider_name;
      localStorage.setItem('demo_bookings', JSON.stringify(arr));
      return { ok: true };
    }
    return { ok: false, message: 'Not found' };
  }
}
