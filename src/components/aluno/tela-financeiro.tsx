"use client";

import { useState } from "react";
import {
  Botao,
  Cabecalho,
  Cartao,
  SeloCobranca,
} from "@/components/ui/primitivos";
import { contextoDoAluno } from "./contexto";
import { pagamentosDoAluno } from "@/data/historico";
import {
  competenciaLonga,
  dataCurta,
  diasEntre,
  dinheiro,
} from "@/lib/formato";
import { HOJE } from "@/data/escola";

/*
  O financeiro do aluno.

  Pagar precisa acontecer aqui, sem WhatsApp e sem comprovante: o gateway
  confirma e a escola sabe na hora. O histórico existe para o aluno conseguir
  provar que pagou sem precisar procurar print no celular.
*/

export function TelaFinanceiroDoAluno() {
  const { aluno, cobranca } = contextoDoAluno();
  const [pago, setPago] = useState(false);
  const [metodo, setMetodo] = useState<string | null>(null);

  const atraso = -diasEntre(HOJE, cobranca.vencimento);
  const historico = pagamentosDoAluno.slice(1);
  const totalPago = historico.reduce((t, p) => t + (p.pagoEm ? p.valor : 0), 0);

  function pagar(m: string) {
    setMetodo(m);
    setPago(true);
  }

  return (
    <>
      <Cabecalho
        etiqueta="Financeiro"
        titulo="Suas mensalidades"
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <Cartao
          className="self-start"
          titulo={`Mensalidade de ${competenciaLonga(cobranca.competencia)}`}
          acessorio={
            pago ? (
              <SeloCobranca status="pago" />
            ) : (
              <SeloCobranca status={cobranca.status} />
            )
          }
        >
          <div className="px-4 py-4">
            {pago ? (
              <div className="flex flex-col gap-2">
                <p className="font-[family-name:var(--font-display)] text-[1.5rem] font-semibold leading-tight text-pago">
                  Pagamento confirmado
                </p>
                <p className="text-[0.875rem] text-ink-2">
                  {dinheiro(cobranca.valor)} por {metodo} · baixa automática
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <p className="tabular font-[family-name:var(--font-display)] text-[2rem] font-semibold leading-none text-ink">
                    {dinheiro(cobranca.valor)}
                  </p>
                  <p
                    className="text-[0.875rem]"
                    style={{
                      color:
                        cobranca.status === "vencido"
                          ? "var(--vencido)"
                          : "var(--ink-2)",
                    }}
                  >
                    {cobranca.status === "vencido"
                      ? `venceu em ${dataCurta(cobranca.vencimento)}, há ${atraso} dias`
                      : `vence em ${dataCurta(cobranca.vencimento)}`}
                  </p>
                </div>

                {aluno.desconto && (
                  <p className="etiqueta mt-3">
                    {aluno.desconto.motivo} · valor de tabela{" "}
                    {dinheiro(aluno.mensalidadeCheia)}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap gap-2">
                  <Botao variante="principal" onClick={() => pagar("Pix")}>
                    Pagar com Pix
                  </Botao>
                  <Botao onClick={() => pagar("cartão")}>Cartão</Botao>
                  <Botao onClick={() => pagar("boleto")}>Boleto</Botao>
                </div>
              </>
            )}
          </div>
        </Cartao>

        <Cartao
          titulo="Pagamentos anteriores"
          acessorio={
            <span className="etiqueta">
              {dinheiro(totalPago)} em {historico.length} meses
            </span>
          }
        >
          <ul className="flex flex-col px-4 py-3">
            {historico.map((p, i) => (
              <li key={p.competencia} className="flex gap-3">
                <span className="flex flex-col items-center">
                  <span
                    aria-hidden
                    className="mt-1.5 block size-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: p.pagoEm
                        ? "var(--pago)"
                        : "var(--aguardando)",
                    }}
                  />
                  {i < historico.length - 1 && (
                    <span aria-hidden className="w-px flex-1 bg-line" />
                  )}
                </span>
                <div className="flex flex-1 flex-wrap items-baseline justify-between gap-3 pb-4">
                  <div className="min-w-0">
                    <p className="text-[0.875rem] text-ink">
                      {capitalizar(competenciaLonga(p.competencia))}
                    </p>
                    <p className="etiqueta mt-0.5">
                      {p.pagoEm
                        ? `pago em ${dataCurta(p.pagoEm)} · ${p.metodo}`
                        : "em aberto"}
                    </p>
                  </div>
                  <span className="tabular shrink-0 font-[family-name:var(--font-mono)] text-[0.8125rem] text-ink-2">
                    {dinheiro(p.valor)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </Cartao>
      </div>
    </>
  );
}

function capitalizar(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
