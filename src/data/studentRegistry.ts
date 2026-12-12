/**
 * Usuária de teste do SENFSL (autorizada por Ricardo em 2026-12-12):
 * somente Mariana Albuquerque Costa permanece para os testes de validação.
 * Os demais alunos foram removidos; a remoção total pode ser feita depois
 * dos testes. O cadastro real dos alunos fica no Firebase (coleção users).
 */

export interface RegisteredStudent {
  nome: string;
  ra: string; // RA obrigatório, sem tamanho fixo
  curso: string;
  semestre: string;
  email: string; // @faculdadesiriolibanes.org.br
  whatsapp: string;
  notebookPadrao?: string;
}

export const REGISTERED_STUDENTS: RegisteredStudent[] = [
  {
    nome: 'Mariana Albuquerque Costa',
    ra: '20241088420001',
    curso: 'Medicina',
    semestre: '5º Semestre',
    email: 'mariana.costa@faculdadesiriolibanes.org.br',
    whatsapp: '(11) 98123-4567',
    notebookPadrao: 'FSL-NB-01',
  },
];

export function findStudentByName(inputName: string): RegisteredStudent | undefined {
  const term = inputName.trim().toLowerCase();
  if (term.length < 3) return undefined;
  return REGISTERED_STUDENTS.find((s) => s.nome.toLowerCase() === term);
}

export function findStudentByRa(ra: string): RegisteredStudent | undefined {
  const clean = ra.replace(/\D/g, '');
  if (!clean) return undefined;
  return REGISTERED_STUDENTS.find((s) => s.ra === clean);
}
