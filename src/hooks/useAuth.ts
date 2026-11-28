import { useEffect, useState, useCallback } from 'react';
import { Alert } from 'react-native';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../services/supabase';

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [pendingConfirmationEmail, setPendingConfirmationEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (next) {
        setPendingConfirmationEmail(null);
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      Alert.alert('Setup needed', 'Add your Supabase URL and key to the .env file, then restart Expo.');
      return false;
    }
    const cleanEmail = email.trim();
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
    });
    if (error) {
      Alert.alert('Could not create account', error.message);
      return false;
    }
    if (data.user && (!data.user.identities || data.user.identities.length === 0)) {
      Alert.alert('Account already exists', 'An account with this email already exists. Try logging in instead.');
      return false;
    }
    if (!data.session) {
      setPendingConfirmationEmail(cleanEmail);
      Alert.alert(
        'Check your email',
        'Confirm your email and return to log in. For instant family testing without email links, turn off "Confirm email" in Supabase Dashboard → Authentication → Providers → Email.'
      );
      return false;
    }
    setPendingConfirmationEmail(null);
    return true;
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      Alert.alert('Setup needed', 'Add your Supabase URL and key to the .env file, then restart Expo.');
      return false;
    }
    const cleanEmail = email.trim();
    const { error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error) {
      if (error.message.toLowerCase().includes('email not confirmed')) {
        setPendingConfirmationEmail(cleanEmail);
        Alert.alert(
          'Email not confirmed',
          'Check your inbox (and spam) or confirm/disable email verification in your Supabase Dashboard under Authentication → Users.'
        );
      } else {
        Alert.alert('Could not log in', error.message);
      }
      return false;
    }
    setPendingConfirmationEmail(null);
    return true;
  }, []);

  const resendConfirmation = useCallback(async (email: string) => {
    if (!supabase) return false;
    const cleanEmail = email.trim();
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: cleanEmail,
    });
    if (error) {
      Alert.alert('Could not resend email', error.message);
      return false;
    }
    Alert.alert('Email sent', `Sent a fresh confirmation email to ${cleanEmail}.`);
    return true;
  }, []);

  const signOut = useCallback(async () => {
    await supabase?.auth.signOut();
  }, []);

  return {
    session,
    loading,
    pendingConfirmationEmail,
    signUp,
    signIn,
    resendConfirmation,
    signOut,
  };
}
