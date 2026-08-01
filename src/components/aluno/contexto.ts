import { ALUNO_DEMO, alunoPorId } from "@/data/alunos";
import { cobrancaPorAluno } from "@/data/financeiro";
import { professorPorId, salaPorId, turmaPorId } from "@/data/escola";
import { trilhaDoAluno } from "@/data/conteudo";

/*
  Quem o portal do aluno está mostrando.

  Seis telas precisam do mesmo conjunto de dados. Montar aqui evita repetir
  o mesmo encadeamento de mapas em cada uma.
*/
export function contextoDoAluno() {
  const aluno = alunoPorId.get(ALUNO_DEMO)!;
  const turma = turmaPorId.get(aluno.turmaId)!;
  const professor = professorPorId.get(aluno.professorId)!;
  const sala = salaPorId.get(turma.salaId)!;
  const cobranca = cobrancaPorAluno.get(aluno.id)!;
  const trilha = trilhaDoAluno(aluno.instrumento, aluno.nivel);

  return { aluno, turma, professor, sala, cobranca, trilha };
}

/** Próximas aulas do aluno — quartas às 15h, a partir de hoje. */
export const PROXIMAS_AULAS = [
  { data: "2026-08-12", hora: "15:00", hoje: true },
  { data: "2026-08-19", hora: "15:00", hoje: false },
  { data: "2026-08-26", hora: "15:00", hoje: false },
];
