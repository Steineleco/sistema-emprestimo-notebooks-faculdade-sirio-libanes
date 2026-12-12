import React, { useState } from 'react';
import { CheckCircle2, Loader2, PackageCheck, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { createReturnRequest } from '../services/userService';

/**
 * Tela exclusiva do técnico: ele apenas recebe o notebook e informa o
 * código de devolução (protocolo). Nenhuma alteração é feita diretamente;
 * a devolução vira uma solicitação para o ADM validar e concluir.
 */
export const TechnicianReturnView: React.FC = () => {
  const { profile } = useAuth();
  const [protocolo, setProtocolo] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!protocolo.trim()) return;
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      await createReturnRequest({
        protocolo,
        tecnicoUid: profile.uid,
        tecnicoNome: profile.displayName,
        tecnicoEmail: profile.email,
        observacoes,
      });
      setSuccess(
        `Solicitação de devolução do protocolo ${protocolo.trim().toUpperCase()} enviada ao ADM para validação.`
      );
      setProtocolo('');
      setObservacoes('');
    } catch {
      setError('Não foi possível enviar a solicitação. Confira o código e tente de novo.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-10 px-4">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-11 h-11 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-800">
            <PackageCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recebimento de Notebook</h2>
            <p className="text-xs text-slate-500">
              Técnico: {profile.displayName} ({profile.email})
            </p>
          </div>
        </div>
        <p className="text-sm text-slate-600 mb-5">
          Informe o código de devolução (protocolo) do notebook recebido. A
          devolução é enviada como solicitação para o ADM validar; você não
          altera registros diretamente.
        </p>
        <form onSubmit={submit} className="space-y-3">
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">
              Código de devolução / protocolo *
            </span>
            <input
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none text-sm font-mono uppercase"
              value={protocolo}
              onChange={(e) => setProtocolo(e.target.value)}
              placeholder="NB-AAAAMMDD-NNNN"
              required
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-600">Observações (opcional)</span>
            <textarea
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none text-sm"
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              rows={3}
              placeholder="Estado do equipamento, carregador entregue, avarias..."
            />
          </label>
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl px-3 py-2">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl px-3 py-2 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" /> {success}
            </div>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-60 text-white font-bold rounded-xl text-sm transition flex items-center justify-center gap-2"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Enviar solicitação ao ADM
          </button>
        </form>
      </div>
    </div>
  );
};
