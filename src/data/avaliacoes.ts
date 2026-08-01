import { alunosDoProfessor, PROFESSOR_DEMO } from "./alunos";

/*
  Avaliações do professor.

  Conceito de 1 a 5 por competência, não nota decimal: escola de música
  avalia evolução, e um "3,7 em ritmo" comunica menos que "em desenvolvimento".

  Fora do escopo comercial da proposta — está no briefing original, e o
  cliente pediu no protótipo. Se for adiante, entra em orçamento.
*/

export const COMPETENCIAS = [
  "Leitura",
  "Ritmo",
  "Técnica",
  "Repertório",
  "Ouvido",
] as const;

export type Competencia = (typeof COMPETENCIAS)[number];

export const CONCEITOS: Record<number, string> = {
  0: "não avaliado",
  1: "iniciando",
  2: "em desenvolvimento",
  3: "consistente",
  4: "sólido",
  5: "excelente",
};

export type Avaliacao = Record<Competencia, number>;

/*
  Conceitos derivados do índice do aluno, sem sorteio. Alunos mais antigos
  na lista tendem a conceitos mais altos, o que dá uma tela plausível sem
  precisar escrever 24 fichas à mão.
*/
function conceitosDe(indice: number): Avaliacao {
  const base = [3, 4, 2, 3, 4, 5, 3, 2, 4, 3];
  const desloca = (n: number) => {
    const v = base[(indice + n) % base.length];
    return Math.max(1, Math.min(5, v));
  };
  return {
    Leitura: desloca(0),
    Ritmo: desloca(1),
    Técnica: desloca(2),
    Repertório: desloca(3),
    Ouvido: desloca(4),
  };
}

export const avaliacoesIniciais: Record<string, Avaliacao> =
  Object.fromEntries(
    alunosDoProfessor(PROFESSOR_DEMO).map((aluno, i) => [
      aluno.id,
      conceitosDe(i),
    ]),
  );

/** Última observação escrita pelo professor, por aluno. */
export const observacoesIniciais: Record<string, string> = {
  a25: "Chegou nas inversões com segurança. Vale começar repertório mais denso.",
  a27: "Ritmo firme, leitura ainda travada em tonalidades com muitos acidentes.",
  a05: "Muito consistente nos exercícios de mão esquerda.",
};

export function mediaDe(a: Avaliacao) {
  const vs = COMPETENCIAS.map((c) => a[c]).filter((v) => v > 0);
  if (!vs.length) return 0;
  return vs.reduce((t, v) => t + v, 0) / vs.length;
}
