import { create } from "zustand";
import { supabase } from "@/lib/supabase";

export const useAuthStore = create((set) => ({
  user: null,
  loading: true,

  // Initialize auth state
  init: async () => {
    const { data } = await supabase.auth.getSession();
    set({ user: data.session?.user || null, loading: false });

    // Listen to auth changes
    supabase.auth.onAuthStateChange((_event, session) => {
      set({ user: session?.user || null });
    });
  },

  // Login
  signIn: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (!error) set({ user: data.user });
    return { data, error };
  },

  // Logout
  signOut: async () => {
    await supabase.auth.signOut();
    set({ user: null });
  },
}));
