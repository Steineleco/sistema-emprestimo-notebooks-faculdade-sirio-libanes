import React, { useEffect, useState } from 'react';
import { Loader2, Trash2, Users } from 'lucide-react';
import {
  listRegisteredUsers,
  deleteRegisteredUser,
  RegisteredUser,
} from '../services/userService';
import { ADM_MASTER_EMAIL } from '../context/AuthContext';

/**
 * Painel do ADM: perfis cadastrados (alunos e técnicos) com exclusão do
 * cadastro de alunos e técnicos.
 */
export const UsersAdminTab: React.FC = () => {
  const [users, setUsers] = useState<RegisteredUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const u = await listRegisteredUsers();
      setUsers(u);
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

    </div>
  );
};
