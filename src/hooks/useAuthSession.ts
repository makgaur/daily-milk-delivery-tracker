import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { errorMessage } from "../lib/formatters";
import { supabase } from "../lib/supabase";

export function useAuthSession() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState(
    "Sign in to sync your household records.",
  );

  useEffect(() => {
    let mounted = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) setUser(session?.user ?? null);
    });

    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) throw error;
        if (mounted) setUser(data.session?.user ?? null);
      })
      .catch((error: unknown) => {
        console.error("Could not restore the Supabase session:", error);
        if (mounted) setMessage(`Unable to connect: ${errorMessage(error)}`);
      })
      .finally(() => {
        if (mounted) setReady(true);
      });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function signIn(email: string, password: string) {
    setMessage("Signing in…");
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setMessage(error.message);
        return;
      }
      setMessage("Signed in. Loading your household…");
    } catch (error) {
      console.error("Could not sign in:", error);
      setMessage(`Unable to sign in: ${errorMessage(error)}`);
    }
  }

  async function signUp(email: string, password: string) {
    if (!email || password.length < 6) {
      setMessage("Enter a valid email and a password of at least 6 characters.");
      return;
    }

    setMessage("Creating account…");
    try {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setMessage(error.message);
      } else if (!data.session) {
        setMessage(
          "Account created. Check your email to confirm it, then sign in.",
        );
      } else {
        setMessage("Account created. Loading your household…");
      }
    } catch (error) {
      console.error("Could not create an account:", error);
      setMessage(`Unable to create account: ${errorMessage(error)}`);
    }
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  return { user, ready, message, signIn, signUp, signOut };
}
