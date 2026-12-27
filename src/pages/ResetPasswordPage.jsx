import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LockClosedIcon, CheckIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useThemeLogo } from '../hooks/useThemeLogo';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const { updatePassword } = useAuth();
  const { showToast } = useToast();
  const logo = useThemeLogo();

  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');

    if (novaSenha.length < 6) {
      setErro('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setErro('As senhas não coincidem.');
      return;
    }

    setSalvando(true);
    const resultado = await updatePassword(novaSenha);
    setSalvando(false);

    if (resultado.success) {
      showToast('Senha atualizada com sucesso!', 'success');
      navigate('/dashboard', { replace: true });
    } else {
      setErro(resultado.error || 'Link expirado ou inválido. Solicite uma nova recuperação.');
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
            <h1 className="text-2xl font-black tracking-tight text-base-content">Nova Senha</h1>
            <p className="text-xs text-base-content/60">
              Defina uma nova senha para voltar a acessar sua conta no Libris.
            </p>
          </div>

          {erro && (
            <div className="alert alert-error text-xs py-3 rounded-xl">
              <span>{erro}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-xs font-semibold">Nova Senha</span>
              </label>
              <label className="input input-bordered flex items-center gap-2 rounded-xl bg-base-100">
                <LockClosedIcon className="w-4 h-4 text-base-content/50" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={novaSenha}
                  onChange={(e) => setNovaSenha(e.target.value)}
                  placeholder="Mínimo de 6 caracteres"
                  className="grow text-sm"
                  autoComplete="new-password"
                />
              </label>
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-xs font-semibold">Confirmar Nova Senha</span>
              </label>
              <label className="input input-bordered flex items-center gap-2 rounded-xl bg-base-100">
                <LockClosedIcon className="w-4 h-4 text-base-content/50" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmarSenha}
                  onChange={(e) => setConfirmarSenha(e.target.value)}
                  placeholder="Repita a nova senha"
                  className="grow text-sm"
                  autoComplete="new-password"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={salvando}
              className="btn btn-primary w-full rounded-xl text-white font-bold gap-2 mt-2"
            >
              {salvando ? (
                <span className="loading loading-spinner loading-sm"></span>
              ) : (
                <>
                  <CheckIcon className="w-4 h-4" /> Salvar Nova Senha
                </>
              )}
            </button>
          </form>

          <div className="text-center text-xs text-base-content/70 pt-2">
            <Link to="/login" className="link link-primary font-semibold">
              Voltar para o login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
