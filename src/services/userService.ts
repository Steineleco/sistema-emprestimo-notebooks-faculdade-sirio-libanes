import {
  collection,
  doc,
  getDocs,
  deleteDoc,
  addDoc,
  query,
  where,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { UserProfile } from '../types';

export interface RegisteredUser extends UserProfile {
  id: string;
  rawRole: string;
}

function toUser(id: string, data: Record<string, unknown>): RegisteredUser {
  const rawRole = String(data.role || 'aluno');
  const r = rawRole.toLowerCase();
  return {
    id,
    uid: String(data.uid || id),
    email: String(data.email || ''),
    displayName: String(data.displayName || ''),
    rawRole,
    role:
      r === 'adm_master' || r === 'adm' || r === 'admin' || r === 'gestor'
        ? 'ADM'
        : r === 'tecnico' || r === 'técnico' || r === 'professor'
          ? 'tecnico'
          : 'aluno',
    ra: data.ra ? String(data.ra) : undefined,
    curso: data.curso ? String(data.curso) : undefined,
    semestre: data.semestre ? String(data.semestre) : undefined,
    whatsapp: data.whatsapp ? String(data.whatsapp) : undefined,
  };
}

/**
 * Busca um aluno cadastrado pelo nome (validação no Firebase).
 * Requer usuário autenticado e regra de leitura autenticada em `users`.
 */
export async function findRegisteredStudentByName(
  nome: string
): Promise<RegisteredUser | null> {
  const term = nome.trim().toLowerCase();
  if (term.length < 3) return null;
  const col = collection(db, 'users');
  // Busca exata pelo nome normalizado; fallback varrendo cadastros de alunos.
  try {
    const exact = await getDocs(
      query(col, where('displayNameLower', '==', term), limit(1))
    );
    if (!exact.empty) {
      const d = exact.docs[0];
      return toUser(d.id, d.data() as Record<string, unknown>);
    }
  } catch {
    // segue para o fallback
  }
  const all = await getDocs(query(col, limit(200)));
  for (const d of all.docs) {
    const user = toUser(d.id, d.data() as Record<string, unknown>);
    if (user.displayName.trim().toLowerCase() === term) return user;
  }
  return null;
}

/** Lista todos os perfis cadastrados (uso do ADM). */
export async function listRegisteredUsers(): Promise<RegisteredUser[]> {
  const snap = await getDocs(collection(db, 'users'));
  return snap.docs
    .map((d) => toUser(d.id, d.data() as Record<string, unknown>))
    .sort((a, b) => a.displayName.localeCompare(b.displayName));
}

/**
 * Exclui o documento do perfil cadastrado.
 * Observação: remover o usuário do Firebase Authentication exige Admin SDK
 * ou o Console do Firebase; aqui removemos o cadastro/perfil do sistema.
 */
export async function deleteRegisteredUser(id: string): Promise<void> {
  await deleteDoc(doc(db, 'users', id));
}

export interface ReturnRequest {
  protocolo: string;
  tecnicoUid: string;
  tecnicoNome: string;
  tecnicoEmail: string;
  observacoes?: string;
}

/**
 * O técnico não altera empréstimos: registra uma solicitação de devolução
 * para o ADM validar e concluir.
 */
export async function createReturnRequest(req: ReturnRequest): Promise<string> {
  const ref = await addDoc(collection(db, 'solicitacoes'), {
    tipo: 'devolucao',
    status: 'pendente',
    protocolo: req.protocolo.trim().toUpperCase(),
    tecnicoUid: req.tecnicoUid,
    tecnicoNome: req.tecnicoNome,
    tecnicoEmail: req.tecnicoEmail,
    observacoes: req.observacoes || '',
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export interface PendingRequest {
  id: string;
  tipo: string;
  status: string;
  protocolo: string;
  tecnicoNome: string;
  tecnicoEmail: string;
  observacoes?: string;
}

export async function listPendingRequests(): Promise<PendingRequest[]> {
  const snap = await getDocs(
    query(collection(db, 'solicitacoes'), where('status', '==', 'pendente'), limit(100))
  );
  return snap.docs.map((d) => {
    const data = d.data() as Record<string, unknown>;
    return {
      id: d.id,
      tipo: String(data.tipo || ''),
      status: String(data.status || ''),
      protocolo: String(data.protocolo || ''),
      tecnicoNome: String(data.tecnicoNome || ''),
      tecnicoEmail: String(data.tecnicoEmail || ''),
      observacoes: data.observacoes ? String(data.observacoes) : undefined,
    };
  });
}
