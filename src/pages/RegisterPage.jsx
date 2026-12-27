import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UserIcon as User,
  EnvelopeIcon as Mail,
  LockClosedIcon as Lock,
  UserPlusIcon as UserPlus
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import { useThemeLogo } from '../hooks/useThemeLogo';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, isAuthenticated } = useAuth();
  const logo = useThemeLogo();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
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

    if (senha.length < 6) {
      setErro('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (senha !== confirmarSenha) {
      setErro('As senhas não coincidem.');
      return;
    }

    setCarregando(true);
    const resultado = await register(nome, email, senha);
    setCarregando(false);

    if (resultado.success) {
      navigate('/dashboard', { replace: true });
    } else {
      setErro(resultado.error);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-6 sm:py-8 px-2 sm:px-4">
      <div className="card w-full max-w-md bg-base-200 border border-base-300 shadow-2xl rounded-3xl">
        <div className="card-body p-5 sm:p-8 space-y-5">
          <div className="flex flex-col items-center text-center space-y-2">
            <Link to="/">
              <img src={logo} alt="Libris Logo" className="w-16 h-16 rounded-2xl object-contain" />
            </Link>
            <h1 className="text-2xl font-black tracking-tight text-base-content">Criar Conta</h1>
            <p className="text-xs text-base-content/60">Comece sua estante privada no Libris em segundos.</p>
          </div>

          {erro && (
            <div className="alert alert-error text-xs py-3 rounded-xl">
              <span>{erro}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-xs font-semibold">Nome</span>
              </label>
              <label className="input input-bordered flex items-center gap-2 rounded-xl bg-base-100">
                <User className="w-4 h-4 text-base-content/50" />
                <input
                  type="text"
                  required
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Como prefere ser chamado(a)"
                  className="grow text-sm"
                  autoComplete="name"
                />
              </label>
            </div>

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
                  minLength={6}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="Mínimo de 6 caracteres"
                  className="grow text-sm"
                  autoComplete="new-password"
                />
              </label>
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-xs font-semibold">Confirmar Senha</span>
              </label>
              <label className="input input-bordered flex items-center gap-2 rounded-xl bg-base-100">
                <Lock className="w-4 h-4 text-base-content/50" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmarSenha}
                  onChange={(e) => setConfirmarSenha(e.target.value)}
                  placeholder="Repita sua senha"
                  className="grow text-sm"
                  autoComplete="new-password"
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
                  <UserPlus className="w-4 h-4" /> Criar Conta
                </>
              )}
            </button>
          </form>

          <div className="text-center text-xs text-base-content/70 pt-2">
            Já possui uma conta?{' '}
            <Link to="/login" className="link link-primary font-semibold">
              Entrar
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
