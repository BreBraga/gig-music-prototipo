import type { StatusPresenca } from "@/lib/tipos";
import { ALUNO_DEMO, alunoPorId } from "./alunos";
import { COMPETENCIA } from "./escola";

/*
  Histórico do aluno: presença e pagamentos.

  Escrito à mão em vez de gerado, porque a história precisa fazer sentido —
  a falta de 15/07 tem a reposição de 18/07 logo abaixo, e é essa dupla que
  mostra a rotina de reposição funcionando ao longo do tempo.
*/

export interface RegistroPresenca {
  data: string;
  status: StatusPresenca;
  /** Preenchido quando a falta virou reposição agendada. */
  reposicaoEm?: string;
  observacao?: string;
}

export const presencaDoAluno: RegistroPresenca[] = [
  { data: "2026-08-12", status: "pendente", observacao: "aula de hoje" },
  { data: "2026-08-05", status: "presente" },
  { data: "2026-07-29", status: "presente" },
  { data: "2026-07-22", status: "presente" },
  { data: "2026-07-15", status: "falta", reposicaoEm: "2026-07-18" },
  { data: "2026-07-18", status: "reposicao", observacao: "reposição de 15/07" },
  { data: "2026-07-08", status: "presente" },
  { data: "2026-07-01", status: "presente" },
  { data: "2026-06-24", status: "presente" },
  { data: "2026-06-17", status: "falta", reposicaoEm: "2026-06-20" },
  { data: "2026-06-20", status: "reposicao", observacao: "reposição de 17/06" },
  { data: "2026-06-10", status: "presente" },
  { data: "2026-06-03", status: "presente" },
  { data: "2026-05-27", status: "presente" },
  { data: "2026-05-20", status: "presente" },
  { data: "2026-05-13", status: "presente" },
  { data: "2026-05-06", status: "presente" },
];

export interface RegistroPagamento {
  competencia: string;
  valor: number;
  vencimento: string;
  pagoEm?: string;
  metodo?: string;
}

const mensalidade = alunoPorId.get(ALUNO_DEMO)?.mensalidade ?? 320;

export const pagamentosDoAluno: RegistroPagamento[] = [
  { competencia: COMPETENCIA, valor: mensalidade, vencimento: "2026-08-10" },
  {
    competencia: "2026-07",
    valor: mensalidade,
    vencimento: "2026-07-10",
    pagoEm: "2026-07-09",
    metodo: "Pix",
  },
  {
    competencia: "2026-06",
    valor: mensalidade,
    vencimento: "2026-06-10",
    pagoEm: "2026-06-10",
    metodo: "Pix",
  },
  {
    competencia: "2026-05",
    valor: mensalidade,
    vencimento: "2026-05-10",
    pagoEm: "2026-05-08",
    metodo: "Cartão",
  },
  {
    competencia: "2026-04",
    valor: mensalidade,
    vencimento: "2026-04-10",
    pagoEm: "2026-04-12",
    metodo: "Boleto",
  },
  {
    competencia: "2026-03",
    valor: mensalidade,
    vencimento: "2026-03-10",
    pagoEm: "2026-03-09",
    metodo: "Pix",
  },
];

export function resumoDePresenca(registros = presencaDoAluno) {
  const fechados = registros.filter((r) => r.status !== "pendente");
  const presentes = fechados.filter(
    (r) => r.status === "presente" || r.status === "reposicao",
  ).length;
  const faltas = fechados.filter((r) => r.status === "falta").length;
  const reposicoes = fechados.filter((r) => r.status === "reposicao").length;

  return {
    total: fechados.length,
    presentes,
    faltas,
    reposicoes,
    frequencia: fechados.length
      ? Math.round((presentes / fechados.length) * 100)
      : 0,
  };
}
