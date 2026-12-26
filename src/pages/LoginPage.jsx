import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  EnvelopeIcon as Mail,
  LockClosedIcon as Lock,
  ArrowRightOnRectangleIcon as LogIn
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/logo3.png';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    setCarregando(true);

    const resultado = await login(email, senha);
    setCarregando(false);

    if (resultado.success) {
      navigate('/dashboard', { replace: true });
    } else {
      setErro(resultado.error);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-8 px-4">
      <div className="card w-full max-w-md bg-base-200 border border-base-300 shadow-2xl rounded-3xl">
        <div className="card-body p-8 space-y-5">
          <div className="flex flex-col items-center text-center space-y-2">
            <Link to="/">
              <img src={logo} alt="Libris Logo" className="w-16 h-16 rounded-2xl object-contain" />
            </Link>
            <h1 className="text-2xl font-black tracking-tight text-base-content">Entrar no Libris</h1>
            <p className="text-xs text-base-content/60">Acesse sua estante pessoal e suas métricas de leitura.</p>
          </div>

          {erro && (
            <div className="alert alert-error text-xs py-3 rounded-xl">
              <span>{erro}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-xs font-semibold">E-mail</span>
              </label>
              <label className="input input-bordered flex items-center gap-2 rounded-xl bg-base-100">
                <Mail className="w-4 h-4 text-base-content/50" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="grow text-sm"
                  autoComplete="email"
                />
              </label>
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-xs font-semibold">Senha</span>
              </label>
              <label className="input input-bordered flex items-center gap-2 rounded-xl bg-base-100">
                <Lock className="w-4 h-4 text-base-content/50" />
                <input
                  type="password"
                  required
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="Sua senha"
                  className="grow text-sm"
                  autoComplete="current-password"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={carregando}
              className="btn btn-primary w-full rounded-xl text-white font-bold gap-2 mt-2"
            >
              {carregando ? (
                <span className="loading loading-spinner loading-sm"></span>
              ) : (
                <>
                  <LogIn className="w-4 h-4" /> Entrar
                </>
              )}
            </button>
          </form>

          <div className="text-center text-xs text-base-content/70 pt-2">
            Ainda não tem conta?{' '}
            <Link to="/registrar" className="link link-primary font-semibold">
              Criar conta
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
