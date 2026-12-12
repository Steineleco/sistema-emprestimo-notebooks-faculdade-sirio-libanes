import React, { useState } from 'react';
import { X, Lock, Mail, User, Loader2, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

type Mode = 'entrar' | 'cadastrar' | 'recuperar';

function friendlyError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found'))
    return 'E-mail ou senha incorretos. Confira os dados do seu cadastro.';
  if (code.includes('email-already-in-use'))
    return 'Este e-mail já tem cadastro. Use a opção Entrar ou recupere a senha.';
  if (code.includes('weak-password'))
    return 'Senha fraca: use pelo menos 6 caracteres.';
  if (code.includes('invalid-email')) return 'E-mail inválido.';
  if (code.includes('too-many-requests'))
    return 'Muitas tentativas. Aguarde alguns minutos e tente de novo.';
  return 'Não foi possível concluir. Tente novamente.';
}

export const LoginModal: React.FC = () => {
  const { authModalOpen, setAuthModalOpen, signIn, register, resetPassword } = useAuth();
  const [mode, setMode] = useState<Mode>('entrar');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [ra, setRa] = useState('');
  const [curso, setCurso] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (!authModalOpen) return null;

  const close = () => {
    setAuthModalOpen(false);
    setError(null);
    setNotice(null);
    setSenha('');
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (mode === 'entrar') {
        await signIn(email, senha);
        close();
      } else if (mode === 'cadastrar') {
        if (!nome.trim()) throw new Error('Informe seu nome completo.');
        await register({ nome, email, senha, ra, curso, whatsapp });
        close();
      } else {
        await resetPassword(email);
        setNotice(
          'Se este e-mail estiver cadastrado, você receberá um link para trocar a senha.'
        );
      }
    } catch (err) {
      setError(err instanceof Error && !('code' in err) ? err.message : friendlyError(err));
    } finally {
      setBusy(false);
    }
  };

  const inputCls =
    'w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none text-sm';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 relative">
        <button
          onClick={close}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
          aria-label="Fechar"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 mb-1">
          <Lock className="w-5 h-5 text-emerald-700" />
          <h2 className="text-lg font-bold text-slate-900">
            {mode === 'entrar'
              ? 'Entrar no sistema'
              : mode === 'cadastrar'
                ? 'Cadastro do aluno'
                : 'Trocar senha'}
          </h2>
        </div>
        <p className="text-xs text-slate-500 mb-4">
          Acesso somente para perfis cadastrados: aluno, técnico e ADM.
        </p>

        <div className="flex bg-slate-100 rounded-xl p-1 mb-4">
          {(['entrar', 'cadastrar'] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`flex-1 py-1.5 rounded-lg text-sm font-semibold transition ${
                mode === m ? 'bg-emerald-700 text-white' : 'text-slate-600'
              }`}
            >
              {m === 'entrar' ? 'Entrar' : 'Cadastrar'}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-3">
          {mode === 'cadastrar' && (
            <>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                  <User className="w-3.5 h-3.5" /> Nome completo *
                </span>
                <input className={inputCls} value={nome} onChange={(e) => setNome(e.target.value)} required />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-600">RA (opcional)</span>
                  <input className={inputCls} value={ra} onChange={(e) => setRa(e.target.value.replace(/\D/g, '').slice(0, 14))} />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-600">Curso (opcional)</span>
                  <input className={inputCls} value={curso} onChange={(e) => setCurso(e.target.value)} />
                </label>
              </div>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">WhatsApp (opcional)</span>
                <input className={inputCls} value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="(11) 98765-4321" />
              </label>
            </>
          )}
          <label className="block">
            <span className="text-xs font-semibold text-slate-600 flex items-center gap-1">
              <Mail className="w-3.5 h-3.5" /> E-mail da Faculdade *
            </span>
            <input
              className={inputCls}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nome@faculdadesiriolibanes.org.br"
              required
            />
          </label>
          {mode !== 'recuperar' && (
            <label className="block">
              <span className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                <KeyRound className="w-3.5 h-3.5" /> Senha *
              </span>
              <input
                className={inputCls}
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
                minLength={6}
              />
            </label>
          )}

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl px-3 py-2">
              {error}
            </div>
          )}
          {notice && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl px-3 py-2">
              {notice}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-60 text-white font-bold rounded-xl text-sm transition flex items-center justify-center gap-2"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            {mode === 'entrar' ? 'Entrar' : mode === 'cadastrar' ? 'Criar cadastro' : 'Enviar link de troca de senha'}
          </button>

          {mode === 'entrar' && (
            <button
              type="button"
              onClick={() => setMode('recuperar')}
              className="w-full text-xs text-emerald-800 underline"
            >
              Esqueci minha senha
            </button>
          )}
          {mode === 'recuperar' && (
            <button
              type="button"
              onClick={() => setMode('entrar')}
              className="w-full text-xs text-emerald-800 underline"
            >
              Voltar para Entrar
            </button>
          )}
        </form>
      </div>
    </div>
  );
};
