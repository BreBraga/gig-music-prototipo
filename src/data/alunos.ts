import type { Aluno, Desconto, Nivel } from "@/lib/tipos";
import { turmas } from "./escola";

/*
  60 alunos — o tamanho real da escola.

  Uma lista de 8 esconde exatamente os problemas de densidade que a tela
  precisa resolver, então o protótipo carrega a lista inteira.

  Nomes escritos à mão para soarem plausíveis. Turma, instrumento, nível e
  professor vêm da grade: aluno de índice i pertence à turma floor(i / 4).
*/

const NOMES = [
  // t01 · Violão Iniciante
  "Ana Beatriz Fontes", "Caio Mendonça", "Lorena Sampaio", "Théo Vasconcelos",
  // t02 · Piano Iniciante
  "Manuela Rocha", "Benício Tavares", "Alice Camargo", "Otávio Bittencourt",
  // t03 · Bateria Iniciante
  "Gabriel Antunes", "Nina Portela", "Rafael Queiroz", "Sofia Bandeira",
  // t04 · Guitarra Intermediário
  "Lucas Ferraz", "Isabela Moreira", "Enzo Cavalcanti", "Marina Rezende",
  // t05 · Canto Iniciante
  "Helena Duarte", "Arthur Bastos", "Cecília Nunes", "Vicente Aragão",
  // t06 · Violão Intermediário
  "Pedro Henrique Salles", "Laura Vidigal", "Murilo Peixoto", "Clara Assunção",
  // t07 · Piano Intermediário
  "Bruno Cardoso", "Valentina Lisboa", "Danilo Barreto", "Yasmin Coelho",
  // t08 · Bateria Intermediário
  "Matheus Galvão", "Antônia Pires", "Leonardo Brandão", "Elisa Monteiro",
  // t09 · Baixo Iniciante
  "Felipe Andrade", "Júlia Wanderley", "Ricardo Sobral", "Melissa Fagundes",
  // t10 · Teclado Iniciante
  "Guilherme Paiva", "Rebeca Solano", "Antônio Neves", "Lívia Tormenta",
  // t11 · Guitarra Iniciante
  "Diego Esteves", "Carolina Bezerra", "Igor Maciel", "Bianca Fialho",
  // t12 · Canto Intermediário
  "Larissa Amorim", "Eduardo Vilela", "Camila Drummond", "Renato Siqueira",
  // t13 · Guitarra Avançado
  "Thiago Aguiar", "Priscila Boaventura", "Sérgio Malta", "Natália Corrêa",
  // t14 · Bateria Avançado
  "André Lacerda", "Fernanda Quintela", "Rodrigo Serpa", "Letícia Vanzella",
  // t15 · Piano Avançado
  "Vinícius Sanches", "Marcela Toledo", "Joaquim Rebelo", "Tainá Albuquerque",
];

/** Alunos menores de idade — a cobrança vai para o responsável. */
const MENORES = new Set([
  0, 2, 4, 6, 8, 9, 11, 16, 18, 21, 23, 25, 29, 31, 33, 36, 37, 39, 43, 45, 51, 55, 59,
]);

const RESPONSAVEIS = [
  { nome: "Patrícia", parentesco: "mãe" },
  { nome: "Marcelo", parentesco: "pai" },
  { nome: "Rosângela", parentesco: "mãe" },
  { nome: "Wagner", parentesco: "pai" },
  { nome: "Cristiane", parentesco: "mãe" },
];

const MENSALIDADE_BASE: Record<Nivel, number> = {
  Iniciante: 280,
  Intermediário: 320,
  Avançado: 380,
};

/*
  Contratos com condição negociada.

  A proposta prevê "registro de contratos e condições comerciais por aluno" —
  então o desconto é um dado com motivo, não um número solto na mensalidade.
*/
const DESCONTOS: Record<number, Desconto> = {
  6: { valor: 40, tipo: "reais", motivo: "Bolsa parcial" },
  7: { valor: 40, tipo: "reais", motivo: "Indicação" },
  30: { valor: 30, tipo: "reais", motivo: "Indicação" },
  52: { valor: 50, tipo: "reais", motivo: "Bolsa parcial" },
};

/** Quanto sai do valor cheio. Percentual arredonda para o real mais próximo. */
export function valorDoDesconto(cheia: number, desconto?: Desconto) {
  if (!desconto) return 0;
  return desconto.tipo === "reais"
    ? Math.min(desconto.valor, cheia)
    : Math.round((cheia * desconto.valor) / 100);
}

function nivelDaTurma(nome: string): Nivel {
  if (nome.includes("Avançado")) return "Avançado";
  if (nome.includes("Intermediário")) return "Intermediário";
  return "Iniciante";
}

/** Telefone fictício estável, derivado do índice. Nunca um número real. */
function telefone(i: number) {
  const meio = String(90000 + i * 137).slice(0, 5);
  const fim = String(1000 + i * 73).slice(0, 4);
  return `(21) ${meio}-${fim}`;
}

/** Datas de matrícula espalhadas por três anos, sem sorteio. */
function matriculadoEm(i: number) {
  const ano = 2023 + (i % 4);
  const mes = ((i * 7) % 12) + 1;
  const dia = ((i * 11) % 27) + 1;
  return `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

export const alunos: Aluno[] = NOMES.map((nome, i) => {
  const turma = turmas[Math.floor(i / 4)];
  const nivel = nivelDaTurma(turma.nome);
  const mensalidadeCheia = MENSALIDADE_BASE[nivel];
  const desconto = DESCONTOS[i];
  const mensalidade = mensalidadeCheia - valorDoDesconto(mensalidadeCheia, desconto);
  const menor = MENORES.has(i);
  const r = RESPONSAVEIS[i % RESPONSAVEIS.length];
  const sobrenome = nome.split(" ").slice(-1)[0];

  return {
    id: `a${String(i + 1).padStart(2, "0")}`,
    nome,
    instrumento: turma.instrumento,
    nivel,
    professorId: turma.professorId,
    turmaId: turma.id,
    mensalidade,
    mensalidadeCheia,
    desconto,
    desde: matriculadoEm(i),
    telefone: menor ? undefined : telefone(i),
    responsavel: menor
      ? {
          nome: `${r.nome} ${sobrenome}`,
          telefone: telefone(i),
          parentesco: r.parentesco,
        }
      : undefined,
  };
});

export const alunoPorId = new Map(alunos.map((a) => [a.id, a]));

export function alunosDaTurma(turmaId: string) {
  return alunos.filter((a) => a.turmaId === turmaId);
}

export function alunosDoProfessor(professorId: string) {
  return alunos.filter((a) => a.professorId === professorId);
}

/*
  Quem "somos" no portal do aluno.

  Danilo Barreto: piano intermediário com a Juliana, aula hoje às 15h e uma
  fatura vencida há dois dias. Foi escolhido de propósito — é o aluno que
  toca as duas coisas que o portal precisa resolver sozinho: pagar e avisar
  falta.
*/
export const ALUNO_DEMO = "a27";

/** Quem "somos" no portal do professor. */
export const PROFESSOR_DEMO = "prof-juliana";
