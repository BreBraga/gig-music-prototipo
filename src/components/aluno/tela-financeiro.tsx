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
        apoio="O pagamento é confirmado pelo banco na hora. Não precisa mandar comprovante para a escola."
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
                  {dinheiro(cobranca.valor)} por {metodo}. O banco avisou a
                  escola na hora — a baixa já está feita.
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
          <ul className="divide-y divide-line-soft">
            {historico.map((p) => (
              <li
                key={p.competencia}
                className="flex flex-wrap items-baseline justify-between gap-3 px-4 py-2.5"
              >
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
