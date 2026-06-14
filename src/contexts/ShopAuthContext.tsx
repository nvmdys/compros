/**
 * Context Auth Toko — autentikasi + profil pelanggan.
 * Berbeda dari useAuth (admin): ini pakai client `supabase` (bukan supabaseAdmin).
 */

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase, withTimeout } from '../lib/supabase';
import type { User, Session } from '@supabase/supabase-js';

/* ─── Tipe ─── */

export interface UserProfile {
  id: string;
  full_name: string;
  phone: string;
  address: string;
  city: string;
}

interface ShopAuthContextType {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string, phone: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const ShopAuthContext = createContext<ShopAuthContextType | null>(null);

/* ─── Provider ─── */

export function ShopAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch profil dari tabel user_profiles
  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await withTimeout(
        supabase.from('user_profiles').select('*').eq('id', userId).single()
      );
      setProfile(!error && data ? (data as UserProfile) : null);
    } catch {
      setProfile(null);
    }
  };

  // Inisialisasi: cek sesi + pasang listener perubahan auth
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setUser(s?.user ?? null);
      if (s?.user) fetchProfile(s.user.id);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, s) => {
        setSession(s);
        setUser(s?.user ?? null);
        if (s?.user) await fetchProfile(s.user.id);
        else setProfile(null);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Registrasi: buat akun + upsert profil
  const signUp = async (email: string, password: string, fullName: string, phone: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, phone } },
    });
    if (error) throw error;

    if (data.user) {
      const { error: profileError } = await supabase
        .from('user_profiles')
        .upsert({ id: data.user.id, full_name: fullName, phone });
      if (profileError) console.warn('[Auth] Gagal upsert profil:', profileError.message);
    }
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setProfile(null);
  };

  const updateProfile = async (data: Partial<UserProfile>) => {
    if (!user) throw new Error('Belum login');
    const { error } = await supabase.from('user_profiles').update(data).eq('id', user.id);
    if (error) throw error;
    await fetchProfile(user.id);
  };

  const refreshProfile = async () => { if (user) await fetchProfile(user.id); };

  return (
    <ShopAuthContext.Provider
      value={{ user, session, profile, loading, signUp, signIn, signOut, updateProfile, refreshProfile }}
    >
      {children}
    </ShopAuthContext.Provider>
  );
}

/** Hook akses auth pelanggan — harus di dalam ShopAuthProvider */
export function useShopAuth() {
  const ctx = useContext(ShopAuthContext);
  if (!ctx) throw new Error('useShopAuth harus di dalam <ShopAuthProvider>');
  return ctx;
}
