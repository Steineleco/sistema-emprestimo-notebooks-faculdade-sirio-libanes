import React, { useEffect, useState } from 'react';
import { Loader2, Trash2, Users, Inbox } from 'lucide-react';
import {
  listRegisteredUsers,
  deleteRegisteredUser,
  listPendingRequests,
  RegisteredUser,
  PendingRequest,
} from '../services/userService';
import { ADM_MASTER_EMAIL } from '../context/AuthContext';

/**
 * Painel do ADM: perfis cadastrados (alunos e técnicos) com exclusão do
 * cadastro e solicitações pendentes enviadas pelos técnicos.
 */
export const UsersAdminTab: React.FC = () => {
  const [users, setUsers] = useState<RegisteredUser[]>([]);
  const [requests, setRequests] = useState<PendingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [u, r] = await Promise.all([
        listRegisteredUsers(),
        listPendingRequests().catch(() => [] as PendingRequest[]),
      ]);
      setUsers(u);
      setRequests(r);
    } catch {
      setError('Não foi possível carregar os cadastros. Verifique sua permissão de ADM.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (user: RegisteredUser) => {
    if (user.email.toLowerCase() === ADM_MASTER_EMAIL) return;
    const ok = window.confirm(
      `Excluir o cadastro de ${user.displayName} (${user.email})? ` +
        'O perfil sai do sistema. Para bloquear também o login, exclua o usuário no Console do Firebase (Authentication).'
    );
    if (!ok) return;
    setDeletingId(user.id);
    try {
      await deleteRegisteredUser(user.id);
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
    } catch {
      setError(`Não foi possível excluir ${user.email}.`);
    } finally {
      setDeletingId(null);
    }
  };

  const roleLabel = (u: RegisteredUser) =>
    u.rawRole === 'ADM_MASTER' ? 'ADM MASTER' : u.role === 'ADM' ? 'ADM' : u.role === 'tecnico' ? 'Técnico' : 'Aluno';

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-emerald-800" />
          <h2 className="text-lg font-bold text-slate-900">Perfis cadastrados</h2>
          <span className="text-xs bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded-full font-bold">
            {users.length}
          </span>
        </div>
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-slate-500 py-6">
            <Loader2 className="w-4 h-4 animate-spin" /> Carregando cadastros...
          </div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 text-sm rounded-xl px-3 py-2">
            {error}
          </div>
        ) : users.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">Nenhum perfil cadastrado ainda.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500 border-b">
                  <th className="py-2 pr-3">Nome</th>
                  <th className="py-2 pr-3">E-mail</th>
                  <th className="py-2 pr-3">Perfil</th>
                  <th className="py-2 pr-3">RA / Curso</th>
                  <th className="py-2 text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-slate-100">
                    <td className="py-2.5 pr-3 font-medium text-slate-900">{u.displayName || '—'}</td>
                    <td className="py-2.5 pr-3 text-slate-600">{u.email}</td>
                    <td className="py-2.5 pr-3">
                      <span className="text-[11px] font-bold bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded-full">
                        {roleLabel(u)}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600">
                      {[u.ra, u.curso].filter(Boolean).join(' • ') || '—'}
                    </td>
                    <td className="py-2.5 text-right">
                      {u.email.toLowerCase() === ADM_MASTER_EMAIL ? (
                        <span className="text-[11px] text-slate-400">protegido</span>
                      ) : (
                        <button
                          onClick={() => handleDelete(u)}
                          disabled={deletingId === u.id}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:text-rose-900 disabled:opacity-50"
                        >
                          {deletingId === u.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                          Excluir
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="text-[11px] text-slate-400 mt-3">
          A exclusão remove o cadastro/perfil do sistema. Para impedir também o
          login, exclua o usuário em Firebase Console → Authentication.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-4">
          <Inbox className="w-5 h-5 text-emerald-800" />
          <h2 className="text-lg font-bold text-slate-900">Solicitações pendentes dos técnicos</h2>
          <span className="text-xs bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full font-bold">
            {requests.length}
          </span>
        </div>
        {requests.length === 0 ? (
          <p className="text-sm text-slate-500">Nenhuma solicitação de devolução pendente.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {requests.map((r) => (
              <li key={r.id} className="py-3 text-sm">
                <span className="font-mono font-bold text-slate-900">{r.protocolo}</span>{' '}
                <span className="text-slate-600">
                  — devolução recebida por {r.tecnicoNome} ({r.tecnicoEmail})
                </span>
                {r.observacoes && (
                  <div className="text-xs text-slate-500 mt-0.5">{r.observacoes}</div>
                )}
                <div className="text-[11px] text-amber-700 font-semibold mt-0.5">
                  Aguardando validação do ADM na aba Devolução.
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
