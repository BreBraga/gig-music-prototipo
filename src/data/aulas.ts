import type { Aula, StatusPresenca } from "@/lib/tipos";
import { alunosDaTurma } from "./alunos";
import { HOJE, turmas } from "./escola";

/*
  As aulas de hoje — quarta-feira, 12 de agosto de 2026.

  Cinco turmas no dia, das 14h às 19h. As faltas e a reposição pendente são
  fixas: são elas que dão o que fazer ao painel do dia.
*/

const DIA_DE_HOJE = "qua";

/** Alunos que faltaram, por turma. */
const FALTAS: Record<string, string[]> = {
  t06: ["a23"],
  t08: ["a30", "a32"],
  t10: ["a39"],
};

/** Aluno em reposição de uma falta anterior, encaixado na turma. */
const REPOSICOES: Record<string, string[]> = {
  t07: ["a26"],
};

export const turmasDeHoje = turmas.filter((t) => t.dia === DIA_DE_HOJE);

export const aulasDeHoje: Aula[] = turmasDeHoje.map((turma) => ({
  id: `aula-${turma.id}-${HOJE}`,
  turmaId: turma.id,
  data: HOJE,
  inicio: turma.inicio,
  fim: turma.fim,
  presencas: alunosDaTurma(turma.id).map((aluno) => {
    let status: StatusPresenca = "pendente";
    if (FALTAS[turma.id]?.includes(aluno.id)) status = "falta";
    else if (REPOSICOES[turma.id]?.includes(aluno.id)) status = "reposicao";
    return { alunoId: aluno.id, status };
  }),
}));

export const aulaPorTurma = new Map(aulasDeHoje.map((a) => [a.turmaId, a]));

/** Faltas do dia que ainda não viraram reposição agendada. */
export const faltasDeHoje = aulasDeHoje.flatMap((aula) =>
  aula.presencas
    .filter((p) => p.status === "falta")
    .map((p) => ({ alunoId: p.alunoId, turmaId: aula.turmaId })),
);

/** Horários livres do professor nos próximos dias, para agendar reposição. */
export const horariosLivres: Record<string, { data: string; hora: string }[]> = {
  "prof-rafael": [
    { data: "2026-08-13", hora: "16:00" },
    { data: "2026-08-14", hora: "15:00" },
    { data: "2026-08-17", hora: "17:00" },
  ],
  "prof-juliana": [
    { data: "2026-08-13", hora: "17:00" },
    { data: "2026-08-15", hora: "11:00" },
  ],
  "prof-marcos": [
    { data: "2026-08-13", hora: "14:00" },
    { data: "2026-08-14", hora: "17:00" },
    { data: "2026-08-18", hora: "16:00" },
  ],
};
