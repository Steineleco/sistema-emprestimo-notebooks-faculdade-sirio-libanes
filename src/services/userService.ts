import {
  collection,
  doc,
  getDocs,
  deleteDoc,
  setDoc,
  serverTimestamp,
  query,
  where,
  limit,
} from 'firebase/firestore';
import { initializeApp, deleteApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { db, firebaseConfig } from '../firebase/config';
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



/**
 * Cadastro de técnico pelo ADM: cria o login (e-mail/senha) numa instância
 * secundária do Firebase para não derrubar a sessão do ADM, e grava o
 * perfil com papel tecnico.
 */
export async function registerTecnico(data: {
  nome: string;
  email: string;
  senha: string;
  whatsapp?: string;
}): Promise<void> {
  const secondary = initializeApp(firebaseConfig, `senfsl-tecnico-${Date.now()}`);
  try {
    const secondaryAuth = getAuth(secondary);
    const credential = await createUserWithEmailAndPassword(
      secondaryAuth,
      data.email.trim().toLowerCase(),
      data.senha
    );
    await setDoc(doc(db, 'users', credential.user.uid), {
      uid: credential.user.uid,
      email: data.email.trim().toLowerCase(),
      displayName: data.nome.trim(),
      displayNameLower: data.nome.trim().toLowerCase(),
      role: 'tecnico',
      whatsapp: data.whatsapp?.trim() || '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await signOut(secondaryAuth);
  } finally {
    await deleteApp(secondary).catch(() => {});
  }
}
