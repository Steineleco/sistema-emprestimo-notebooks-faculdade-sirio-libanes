# SENFSL — Central de Empréstimo de Notebooks (ARQUIVADO)

> ⚠️ **Projeto arquivado em 21/12/2026.** O sistema oficial de empréstimo de
> notebooks da Faculdade Sírio-Libanês é o **notebooks_alunos**
> (https://notebooksalunos-ruby.vercel.app/). Este repositório permanece
> apenas como registro de portfólio e referência de como o SENFSL foi
> construído. O site foi removido da Vercel e o sistema não deve ser usado.

## O que era

Sistema web de empréstimo de notebooks para alunos da Faculdade
Sírio-Libanês, com formulário público de solicitação (9 campos oficiais),
reserva por hostname, protocolo `NB-AAAAMMDD-NNNN`, QR Code de
preenchimento e de devolução, checklist técnico de devolução, inventário
de equipamentos, dashboard executivo, relatórios PDF/Excel/CSV, alertas
de atraso por e-mail, logs de auditoria e backup administrativo.
Validado em 12/12/2026 (autenticação e perfis).

- Site (removido): https://sistema-emprestimo-notebooks-faculd.vercel.app/
- Perfis: aluno (cadastro nome/e-mail da Faculdade/senha/RA), técnico
  (recebe devolução por código, sem alterar registros) e ADM
  (`ricardo.sisantos@faculdadesiriolibanes.org.br`, ADM_MASTER).

## Stack

- React 19 + TypeScript + Vite 8 + Tailwind CSS 4
- Firebase Authentication (e-mail/senha) e Cloud Firestore (banco
  `(default)`), cache offline persistente (IndexedDB)
- Lucide React, Motion, qrcode/jsqr, xlsx (Excel)
- Hospedagem: Vercel (projeto excluído no arquivamento)

Coleções do Firestore usadas: `users`, `notebooks`, `emprestimos`,
`student_submissions`, `solicitacoes`, `audit_logs`, `notifications`,
`counters`, `backup_logs`.

## Motivo da exclusão

Duplicidade: o SENFSL e o notebooks_alunos resolviam o mesmo problema,
sobre o mesmo Firebase, com risco de dados divergentes. Na comparação de
21/12/2026, o notebooks_alunos se mostrou mais completo e correto para
uso real:

- Tela fechada com login institucional e pré-cadastro pela TI, sem
  formulário público nem exposição de dados de aluno (LGPD).
- Dashboard de frota funcional (50/50); no SENFSL o dashboard lia frota
  zerada por defeito de subscrição (listener de `notebooks` criado antes
  da autenticação e nunca refeito).
- Gestão de usuários só ADM_MASTER, primeiro acesso com troca de senha,
  política de privacidade, sentinelas anti-duplicidade e consentimento
  LGPD gravado.

Decisão do Ricardo em 21/12/2026: manter o notebooks_alunos como
oficial, apagar o SENFSL da Vercel e arquivar este repositório só com
este README.

## ⚠️ Firebase NÃO excluído — e por quê

O projeto Firebase `gen-lang-client-0687114443` é **compartilhado** com
o notebooks_alunos, o sistema mantido: mesma autenticação, mesmo banco
`(default)`, mesmas coleções (`notebooks`, `emprestimos`, `users`,
`audit_logs`, `notifications`, `counters`...). Excluir esse projeto
Firebase derrubaria o sistema oficial — usuários, inventário, empréstimos
e auditoria. Por isso **nada foi apagado no Firebase** neste
arquivamento: nem o projeto, nem coleções, nem usuários. As regras
unificadas de segurança commitadas neste repo (commit `127c5815`) e no
notebooks_alunos (`77f75b9d`) devem ser publicadas servindo ao sistema
mantido.

## Como recriar (se um dia precisar)

1. Restaurar o código do histórico deste repositório (commits anteriores
   ao arquivamento) ou reconstruir com a stack acima.
2. `npm install` e conferir `firebase-applet-config.json` (projeto e
   banco `(default)`).
3. Publicar `firestore.rules` no Firebase Console — atenção: as regras
   unificadas exigem login para ler `notebooks` e criar empréstimo, o
   que **quebra o formulário público** deste app; recriar exigiria
   decidir entre reabrir leitura pública (risco LGPD) ou fechar o fluxo
   como no notebooks_alunos.
4. `npm run build` e deploy na Vercel; autorizar o domínio no Firebase
   Authentication.
5. Recriar o usuário ADM_MASTER e o inventário real de notebooks —
   **não** usar o seed `INITIAL_NOTEBOOKS` (`FSL-NB-01..10`), que é
   fictício, nem a aluna de teste que estava hardcoded.

## Pendências que morrem com o arquivamento

- Publicar regras pensando no fluxo público do SENFSL (não se aplica
  mais; as unificadas servem ao notebooks_alunos).
- Remover a aluna de teste e os 10 notebooks seed `FSL-NB-*` da tela
  pública (a limpeza dos dados no banco compartilhado, se feita, é
  decisão separada e cuidadosa — ver nota do Firebase acima).
- Corrigir o dashboard zerado (subscrição de `notebooks` antes do
  login), botão excluir notebook, QR por câmera, relatório mensal
  automático e bloqueio de Auth ao excluir usuário.
- Esqueci-senha por código de 6 dígitos e login por RA: não migram;
  o oficial usa login institucional pré-cadastrado.
