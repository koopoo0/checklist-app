import { supabase } from "@/lib/supabaseClient";
import type { User, AuthChangeEvent, Session } from "@supabase/supabase-js";

export type AuthUser = User | null;

// 現在のユーザー取得
export async function getCurrentUser(): Promise<AuthUser> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

// 認証状態の変更監視
export function onAuthStateChange(callback: (user: AuthUser) => void) {
  const { data } = supabase.auth.onAuthStateChange(
    (_event: AuthChangeEvent, session: Session | null) => {
      callback(session?.user ?? null);
    },
  );

  return () => {
    data.subscription.unsubscribe();
  };
}

// 🔽🔽🔽 ここから追加 🔽🔽🔽

// ログイン
export async function signIn(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
}

// 新規登録
export async function signUp(email: string, password: string) {
  const { error } = await supabase.auth.signUp({
    email,
    password,
  });
  if (error) throw error;
}

// ログアウト
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
