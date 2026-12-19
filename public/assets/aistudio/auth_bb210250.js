import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// Sudah diisi otomatis untuk proyek RETRY NIHONGO
export const SUPABASE_URL = 'https://ayvcpiupxgsbxarpncbp.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_S0RIfYEJhn9HWjZQd84EJA_I_5czctQ';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

// 1. Daftar akun baru
export async function signUp(email, password, displayName) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName || 'Learner' }
    }
  });
  if (error) throw error;
  return data;
}

// 2. Masuk (Login)
export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });
  if (error) throw error;
  return data;
}

// 3. Keluar (Logout)
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

// 4. Cek akun yang sedang login & ambil profilnya
export async function getActiveUser() {
  const { data: { session }, error: sessionErr } = await supabase.auth.getSession();
  if (sessionErr) throw sessionErr;
  if (!session) return null;

  const { data: profile, error: profileErr } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .maybeSingle();

  if (profileErr) throw profileErr;
  return { user: session.user, profile };
}

// 5. Pantau perubahan status login secara real-time
export function onAuthChange(callback) {
  const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session?.user ?? null);
  });
  return () => subscription.unsubscribe();
}
