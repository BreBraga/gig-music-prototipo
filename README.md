# Plataforma GigMusic

Protótipo navegável da plataforma de gestão da escola de música GigMusic.
Front-end real, dados fictícios, sem banco e sem backend.

O documento de desenho que originou estas telas é interno e fica fora deste
repositório.

## Rodar

```bash
npm install
npm run dev
```

## Publicar

O `vercel.json` declara `framework: nextjs` de propósito. Sem isso, um projeto
configurado como estático publica os arquivos crus sem rodar `next build` — e
a raiz responde 404, porque não existe `index.html`. É a mesma configuração
que serve um HTML avulso e que **não** serve uma aplicação.

O `engines.node` no `package.json` está lá pelo mesmo motivo: o Next 16 exige
Node 20.9 ou superior, e ambiente fixado em Node 18 quebra o build na
primeira linha.

Abre em <http://localhost:3000> e redireciona para `/admin`.

## As oito telas

**Administração** — menu lateral com seis seções:

| Rota | Tela |
|---|---|
| `/admin` | Dashboard — aulas do dia, faltas e pendências financeiras |
| `/admin/alunos` | Gestão de alunos — lista, filtros, ficha e matrícula |
| `/admin/financeiro` | Cobrança do mês — quem pagou e quem não pagou |
| `/admin/agenda` | Grade da semana e agendamento com detecção de conflito |
| `/admin/aulas-online` | Biblioteca de vídeos e materiais, em trilhas |
| `/admin/professores` | Gestão de professores — carga, grade e alunos |

**Aluno** — cinco seções no menu, mais a tela de entrada:

| Rota | Tela |
|---|---|
| `/aluno/login` | Entrada. Fora do menu — é o que `/aluno` abre |
| `/aluno/trilha` | A trilha do aluno, com progresso e próximo vídeo |
| `/aluno/videos` | A biblioteca inteira, com busca |
| `/aluno/financeiro` | Mensalidade em aberto e histórico de pagamentos |
| `/aluno/presenca` | Frequência, histórico e aviso de falta |
| `/aluno/avisos` | Recados da escola |

**Professor** — quatro seções:

| Rota | Tela |
|---|---|
| `/professor/agenda` | A semana dele, com hoje destacado |
| `/professor/chamada` | Presença e falta, por turma do dia |
| `/professor/avaliacoes` | Conceito por competência e observação da aula |
| `/professor/materiais` | Publicar material para as turmas dele |

**Entrar no papel de aluno é abrir o aplicativo:** `/aluno` cai na tela de
login, como o aluno veria. O botão "Entrar" leva à trilha, e daí o menu
aparece. `/professor` vai direto para a agenda.

A marca no topo leva ao início do papel — trilha para o aluno, agenda para o
professor, dashboard para a secretaria. Já o seletor de papel leva à
*entrada* do papel, que para o aluno é o login.

O seletor no topo troca de papel sem senha. **Ele existe só no protótipo** e
sai quando a autenticação real entrar. Abaixo de `lg` o menu lateral vira uma
faixa horizontal rolável.

### Fora do escopo comercial

**Avaliações** do professor está no briefing original, mas não na proposta —
lá o portal do professor cobre agenda, alunos, chamada e materiais. Foi
construída a pedido. Se for adiante, entra em orçamento.

Mensagens do professor chegou a existir e foi removida a pedido. A
comunicação que a proposta prevê é a da secretaria, em massa e por segmento,
disparada pelo gateway.

## O que funciona de verdade

Estado em memória, sem persistência — recarregar a página zera tudo.

| # | Interação | Onde |
|---|---|---|
| 1 | Matricular aluno — professor designado, responsável e desconto | `/admin/alunos` |
| 2 | Buscar e filtrar por instrumento e situação financeira | `/admin/alunos` |
| 3 | Abrir a ficha do aluno | `/admin/alunos` |
| 4 | Emitir as cobranças do mês | `/admin/financeiro` |
| 5 | Filtrar cobranças por situação | `/admin/financeiro` |
| 6 | A onda do mês — passar o mouse numa barra destaca o aluno na tabela | `/admin/financeiro` |
| 7 | Agendar aula com checagem de conflito de sala, professor e instrumento | `/admin/agenda` |
| 8 | Publicar vídeo numa trilha, com validação do link | `/admin/aulas-online` |
| 9 | Agendar reposição a partir dos horários livres do professor | `/admin` |
| 10 | Entrar (qualquer e-mail e senha) e recuperar senha | `/aluno/login` |
| 11 | Marcar vídeo como assistido — o progresso da trilha sobe | `/aluno/trilha` |
| 12 | Buscar na biblioteca e filtrar pelo próprio instrumento | `/aluno/videos` |
| 13 | Pagar mensalidade por Pix, cartão ou boleto | `/aluno/financeiro` |
| 14 | Avisar falta | `/aluno/presenca` |
| 15 | Chamada — marcar presença e falta, por turma | `/professor/chamada` |
| 16 | Avaliar por competência e escrever a observação da aula | `/professor/avaliacoes` |
| 17 | Publicar material para uma turma | `/professor/materiais` |

A detecção de conflito da agenda roda **enquanto você escolhe**, não depois de
tentar salvar: o formulário diz o que está ocupado e trava o botão.

### A matrícula

Escolher o professor filtra as turmas dele — designar alguém para uma turma que
não é sua seria um conflito que o sistema teria de resolver depois.

**Responsável** é opcional, ligado por "o aluno é menor de idade". Quando ligado,
a cobrança passa a ir para o responsável, e o formulário não deixa matricular sem
o nome dele.

**Desconto** aceita reais ou percentual, exige um motivo (irmão matriculado,
indicação, bolsa parcial, segundo instrumento, negociado) e não deixa zerar a
mensalidade. Fica registrado como condição comercial do contrato, com o valor
cheio preservado em `mensalidadeCheia` — quatro dos 60 alunos já nascem com
desconto, e a ficha e a tabela mostram os dois valores.

## Dados

Tudo em `src/data/`, tipado por `src/lib/tipos.ts` — as mesmas interfaces que
o backend vai implementar.

**Nada é aleatório.** Não há `Math.random()` nem `new Date()` em lugar nenhum:
a data de referência é a constante `HOJE` em `src/data/escola.ts`. A tela é
idêntica em toda demo e em toda captura de portfólio. Trocar `HOJE` recalcula
o sistema inteiro de forma coerente.

60 alunos, 3 professores, 15 turmas, 3 salas — o tamanho real da escola.
Mais 8 trilhas, 25 vídeos e 5 materiais na biblioteca.

## Stack

Next.js 16 · React 19 · TypeScript · Tailwind v4

Os componentes são feitos à mão, sem shadcn/ui. Para quatro telas com um
visual próprio, instalar a biblioteca e sobrescrever os tokens daria mais
trabalho do que escrever os componentes. Quando as telas de formulário e os
diálogos do sistema real chegarem, shadcn entra sem atrito — é aditivo.

## Visual

Tokens em `src/app/globals.css`, todos em CSS variables. A paleta escura vem
do logo e é a mesma do modo escuro da proposta comercial; a clara usa os
neutros quentes do mesmo documento.

### Tema claro e escuro

O botão no topo alterna e a escolha fica em `localStorage`. Um script inline
no `<body>` aplica o tema antes da primeira pintura, então quem escolheu o
claro não vê lampejo escuro ao carregar. O escuro é o padrão.

Dois tokens existem por causa disso:

- **`--breu`** é o fundo da página. **`--contraste`** é o que se lê *sobre* um
  preenchimento de acento. No escuro coincidem; no claro não — âmbar claro
  pede texto escuro, âmbar escuro pede texto branco. Era essa sobrecarga que
  travava o tema claro.
- **`--amber-dim`** é só traço e borda. **`--amber-suave`** é só fundo
  tingido, com `--amber` por cima. Usar o mesmo token para os dois deixava o
  selo de reposição em 2,4:1 no claro.

O logo é arte branca sobre preto. No escuro, `mix-blend-mode: screen` derruba
o fundo; no claro isso apagaria a arte, então ele é invertido antes e composto
com `multiply`.

**Contraste verificado, não estimado:** as 16 telas foram percorridas nos dois
temas medindo cada texto visível contra o fundo real atrás dele. Nenhum fica
abaixo de 4,5:1 (3:1 para texto grande).

Tipografia: **Archivo** só em caixa alta destravada e números grandes,
**IBM Plex Sans** no texto corrido, **IBM Plex Mono** nos mostradores —
dinheiro, hora, data.

A assinatura da interface é a onda em `/admin/financeiro`: o motivo do logo
carregando dados reais, com o eixo horizontal sendo o mês e a linha de hoje
cortando a onda.
