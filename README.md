# SENFSL — Central de Empréstimo de Notebooks

Sistema de empréstimo de notebooks para alunos da **Faculdade Sírio-Libanês**, com solicitação por formulário/QR Code, protocolo de empréstimo, devolução com checklist, inventário, dashboard com relatórios PDF/Excel e logs de auditoria.

- **Site publicado:** https://sistema-emprestimo-notebooks-faculd.vercel.app/
- **Status:** ativo, validado em 12/12/2026 (correção de autenticação e perfis)

## Perfis e fluxo

Somente perfis cadastrados e validados no Firebase (e-mail + senha; sem login Google):

- **Aluno:** faz cadastro com nome, e-mail da Faculdade e senha. Depois de cadastrado, ao colocar o nome o sistema valida no Firebase, traz o cadastro e preenche o empréstimo do notebook. Não altera registros.
- **Técnico:** só recebe o notebook e informa o código de devolução (protocolo). Não tem permissão de alterar nada: a devolução vira uma solicitação para o ADM validar e concluir.
- **ADM** (`ricardo.sisantos@faculdadesiriolibanes.org.br`): acesso ao dashboard, inventário, devoluções, auditoria e usuários cadastrados, com exclusão de técnicos e alunos e opção de trocar a senha caso esqueça ("Esqueci minha senha" no login).

Visitante sem login acessa apenas o formulário público de solicitação do aluno.

## Ferramentas e stack

- **React 19 + TypeScript + Vite** e **Tailwind CSS 4**
- **Firebase** — Authentication (e-mail/senha) e Firestore (banco `(default)`, projeto `gen-lang-client-0687114443`), com cache offline persistente (IndexedDB) e regras de segurança por papel em `firestore.rules`
- **Lucide React** (ícones), **Motion** (animações), **qrcode/jsqr** (QR Code de solicitação e devolução), **xlsx** (exportação Excel)
- Hospedagem na **Vercel**; desenvolvimento em Windows com VS Code

Coleções do Firestore: `users` (perfis cadastrados), `notebooks`, `emprestimos`, `student_submissions`, `solicitacoes` (devoluções pedidas pelo técnico), `audit_logs`, `notifications`, `counters`, `backup_logs`.

## Como foi feito

Projeto criado a partir do Google AI Studio e evoluído com formulário oficial de empréstimo (9 campos), disponibilidade da frota em tempo real, protocolo `NB-AAAAMMDD-NNNN`, QR Code de preenchimento e de devolução, checklist de devolução, relatórios e auditoria. Em dezembro de 2026 passou por validação completa: correção do banco Firestore configurado (apontava para um banco inexistente), remoção do login Google e dos papéis simulados, autenticação real por perfis cadastrados e regras RBAC versionadas.

## Como rodar localmente

Pré-requisito: Node.js.

1. Instale as dependências: `npm install`
2. Confira `firebase-applet-config.json` (projeto Firebase e banco `(default)`)
3. Rode em desenvolvimento: `npm run dev`
4. Build de produção: `npm run build`
