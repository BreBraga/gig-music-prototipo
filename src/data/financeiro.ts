import type { Cobranca, MetodoPagamento, StatusCobranca } from "@/lib/tipos";
import { alunos } from "./alunos";
import { COMPETENCIA, HOJE } from "./escola";

/*
  Cobranças de agosto/2026.

  O vencimento de cada aluno cai no aniversário do contrato, não num dia
  único do mês — é assim que a cobrança recorrente do gateway funciona, e
  ignorar isso daria uma tela mais bonita e menos verdadeira.
*/

const DIAS_VENCIMENTO = [5, 10, 15, 20, 25];

/** Quem ainda não pagou. Fixo, para a tela não mudar entre demos. */
const EM_ABERTO = new Set([
  3, 5, 7, 11, 16, 20, 22, 26, 31, 35, 38, 41, 44, 49, 53, 58,
]);

const METODOS: MetodoPagamento[] = ["Pix", "Pix", "Pix", "Cartão", "Boleto"];

const diaDeHoje = Number(HOJE.split("-")[2]);

function iso(dia: number) {
  return `${COMPETENCIA}-${String(dia).padStart(2, "0")}`;
}

export const cobrancas: Cobranca[] = alunos.map((aluno, i) => {
  const diaVenc = DIAS_VENCIMENTO[i % DIAS_VENCIMENTO.length];
  const vencimento = iso(diaVenc);

  let status: StatusCobranca;
  if (!EM_ABERTO.has(i)) status = "pago";
  else if (diaVenc < diaDeHoje) status = "vencido";
  else status = "aguardando";

  // Quem pagou, pagou até hoje — antecipando ou no dia.
  const diaPago = Math.max(1, Math.min(diaVenc, diaDeHoje) - (i % 5));

  return {
    id: `c-${aluno.id}`,
    alunoId: aluno.id,
    competencia: COMPETENCIA,
    valor: aluno.mensalidade,
    vencimento,
    status,
    pagoEm: status === "pago" ? iso(diaPago) : undefined,
    metodo: status === "pago" ? METODOS[i % METODOS.length] : undefined,
  };
});

export const cobrancaPorAluno = new Map(cobrancas.map((c) => [c.alunoId, c]));

export function resumoFinanceiro(lista: Cobranca[] = cobrancas) {
  const soma = (s: StatusCobranca) =>
    lista.filter((c) => c.status === s).reduce((t, c) => t + c.valor, 0);
  const conta = (s: StatusCobranca) =>
    lista.filter((c) => c.status === s).length;

  return {
    previsto: lista.reduce((t, c) => t + c.valor, 0),
    recebido: soma("pago"),
    aguardando: soma("aguardando"),
    vencido: soma("vencido"),
    qtdPago: conta("pago"),
    qtdAguardando: conta("aguardando"),
    qtdVencido: conta("vencido"),
    total: lista.length,
  };
}
