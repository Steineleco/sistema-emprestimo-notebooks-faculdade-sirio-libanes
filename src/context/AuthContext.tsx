import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { UserProfile, UserRole } from '../types';

// Único e-mail com papel de administrador master do sistema.
export const ADM_MASTER_EMAIL = 'ricardo.sisantos@faculdadesiriolibanes.org.br';

export interface RegisterData {
  nome: string;
  email: string;
  senha: string;
  ra?: string;
  curso?: string;
  semestre?: string;
  whatsapp?: string;
}

interface AuthContextType {
  currentUser: User | null;
  profile: UserProfile;
  role: UserRole;
  loading: boolean;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  signIn: (email: string, senha: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const VISITOR_PROFILE: UserProfile = {
  uid: 'visitante',
  email: '',
  displayName: 'Visitante',
  role: 'visitante',
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function normalizeRole(raw: unknown, email: string): UserRole {
  if (email.toLowerCase() === ADM_MASTER_EMAIL) return 'ADM';
  const r = String(raw || '').toLowerCase();
  if (r === 'adm_master' || r === 'adm' || r === 'admin' || r === 'gestor') return 'ADM';
  if (r === 'tecnico' || r === 'técnico' || r === 'professor') return 'tecnico';
  return 'aluno';
}

async function loadOrCreateProfile(user: User): Promise<UserProfile> {
  const email = (user.email || '').toLowerCase();
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    const data = snap.data() as Record<string, unknown>;
    const role = normalizeRole(data.role, email);
    // Garante que o ADM master fique gravado com o papel correto.
    if (email === ADM_MASTER_EMAIL && data.role !== 'ADM_MASTER') {
      await setDoc(ref, { role: 'ADM_MASTER', updatedAt: serverTimestamp() }, { merge: true });
    }
    return {
      uid: user.uid,
      email,
      displayName: String(data.displayName || user.displayName || email),
      role,
      ra: data.ra ? String(data.ra) : undefined,
      curso: data.curso ? String(data.curso) : undefined,
      semestre: data.semestre ? String(data.semestre) : undefined,
      whatsapp: data.whatsapp ? String(data.whatsapp) : undefined,
    };
  }
  // Primeiro acesso sem documento: cria o cadastro (aluno, ou ADM master pelo e-mail).
  const role = normalizeRole(undefined, email);
  const profile: UserProfile = {
    uid: user.uid,
    email,
    displayName: user.displayName || email,
    role,
  };
  await setDoc(ref, {
    uid: user.uid,
    email,
    displayName: profile.displayName,
    role: role === 'ADM' ? 'ADM_MASTER' : role,
    passwordConfigured: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return profile;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile>(VISITOR_PROFILE);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          setProfile(await loadOrCreateProfile(user));
        } catch (err) {
          console.error('Erro ao carregar perfil cadastrado:', err);
          setProfile({
            uid: user.uid,
            email: user.email || '',
            displayName: user.displayName || user.email || 'Usuário',
            role: normalizeRole(undefined, user.email || ''),
          });
        }
      } else {
        setProfile(VISITOR_PROFILE);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, senha: string) => {
    await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), senha);
  };

  const register = async (data: RegisterData) => {
    const email = data.email.trim().toLowerCase();
    const cred = await createUserWithEmailAndPassword(auth, email, data.senha);
    await updateProfile(cred.user, { displayName: data.nome.trim() });
    const role = normalizeRole(undefined, email);
    await setDoc(doc(db, 'users', cred.user.uid), {
      uid: cred.user.uid,
      email,
      displayName: data.nome.trim(),
      displayNameLower: data.nome.trim().toLowerCase(),
      role: role === 'ADM' ? 'ADM_MASTER' : role,
      ra: data.ra || '',
      curso: data.curso || '',
      semestre: data.semestre || '',
      whatsapp: data.whatsapp || '',
      passwordConfigured: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    setProfile({
      uid: cred.user.uid,
      email,
      displayName: data.nome.trim(),
      role,
      ra: data.ra,
      curso: data.curso,
      semestre: data.semestre,
      whatsapp: data.whatsapp,
    });
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim().toLowerCase());
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(VISITOR_PROFILE);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        profile,
        role: profile.role,
        loading,
        authModalOpen,
        setAuthModalOpen,
        signIn,
        register,
        resetPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
