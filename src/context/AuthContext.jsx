import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(undefined);

function mapSupabaseUser(sbUser) {
  if (!sbUser) return null;
  return {
    id: sbUser.id,
    email: sbUser.email,
    nome: sbUser.user_metadata?.nome || sbUser.email?.split('@')[0] || 'Leitor'
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      if (!active) return;
      setSession(initialSession);
      setUser(mapSupabaseUser(initialSession?.user));
      setIsAuthLoading(false);
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setUser(mapSupabaseUser(nextSession?.user));
      setIsAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = useCallback(async (email, senha) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password: senha
    });

    if (error) {
      return {
        success: false,
        error:
          error.message === 'Invalid login credentials'
            ? 'E-mail ou senha incorretos.'
            : error.message
      };
    }

    return { success: true, user: mapSupabaseUser(data.user) };
  }, []);

  const register = useCallback(async (nome, email, senha) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password: senha,
      options: {
        data: {
          nome: nome.trim()
        }
      }
    });

    if (error) {
      return {
        success: false,
        error:
          error.message.includes('already registered')
            ? 'Este e-mail já está cadastrado.'
            : error.message
      };
    }

    // Se a confirmação de e-mail estiver ativada no projeto Supabase, session pode vir null
    if (!data.session) {
      return {
        success: false,
        error: 'Conta criada! Verifique seu e-mail para confirmar o cadastro antes de entrar.'
      };
    }

    return { success: true, user: mapSupabaseUser(data.user) };
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
  }, []);

  const resetPassword = useCallback(async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      { redirectTo: `${window.location.origin}/redefinir-senha` }
    );

    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true };
  }, []);

  const updatePassword = useCallback(async (novaSenha) => {
    const { error } = await supabase.auth.updateUser({ password: novaSenha });
    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token: session?.access_token || null,
        isAuthenticated: Boolean(session && user),
        isAuthLoading,
        login,
        register,
        logout,
        resetPassword,
        updatePassword
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider');
  }
  return context;
}
