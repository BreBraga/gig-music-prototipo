"use client";

import { useMemo, useState } from "react";
import {
  Botao,
  Cabecalho,
  Cartao,
  Numero,
  SeloCobranca,
} from "@/components/ui/primitivos";
import { OndaDoMes } from "./onda-do-mes";
import { alunoPorId } from "@/data/alunos";
import { cobrancas, resumoFinanceiro } from "@/data/financeiro";
import { COMPETENCIA, HOJE } from "@/data/escola";
import type { StatusCobranca } from "@/lib/tipos";
import {
  competenciaLonga,
  dataCurta,
  dinheiro,
  dinheiroCurto,
  iniciais,
} from "@/lib/formato";

type Filtro = "todos" | StatusCobranca;

const FILTROS: { id: Filtro; rotulo: string }[] = [
  { id: "todos", rotulo: "Todos" },
  { id: "pago", rotulo: "Pagos" },
  { id: "aguardando", rotulo: "Aguardando" },
  { id: "vencido", rotulo: "Vencidos" },
];

const diaDeHoje = Number(HOJE.split("-")[2]);

export function TelaFinanceiro() {
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [selecionado, setSelecionado] = useState<string | null>(null);
  const [emissao, setEmissao] = useState<"parado" | "emitindo" | "feito">(
    "parado",
  );

  const resumo = resumoFinanceiro();

  const lista = useMemo(() => {
    const filtradas =
      filtro === "todos"
        ? cobrancas
        : cobrancas.filter((c) => c.status === filtro);

    return [...filtradas].sort(
      (a, b) =>
        a.vencimento.localeCompare(b.vencimento) ||
        (alunoPorId.get(a.alunoId)?.nome ?? "").localeCompare(
          alunoPorId.get(b.alunoId)?.nome ?? "",
        ),
    );
  }, [filtro]);

  function emitir() {
    setEmissao("emitindo");
    window.setTimeout(() => setEmissao("feito"), 900);
  }

  return (
    <>
      <Cabecalho
        etiqueta={`Financeiro · ${competenciaLonga(COMPETENCIA)}`}
        titulo="Quem pagou e quem não pagou"
        apoio="A baixa é automática: o banco avisa o sistema no instante do pagamento. Esta tela é só leitura do que já aconteceu."
        acao={
          <div className="flex flex-col items-end gap-1.5">
            <Botao
              variante="principal"
              onClick={emitir}
              disabled={emissao !== "parado"}
            >
              {emissao === "parado" && "Emitir cobranças de setembro"}
              {emissao === "emitindo" && "Emitindo…"}
              {emissao === "feito" && "60 cobranças emitidas"}
            </Botao>
            {emissao === "feito" && (
              <p className="text-[0.75rem] text-pago">
                Enviadas por WhatsApp, e-mail e SMS pelo gateway.
              </p>
            )}
          </div>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-line bg-line md:grid-cols-4">
        <Celula
          valor={dinheiroCurto(resumo.recebido)}
          rotulo={`recebido · ${resumo.qtdPago} alunos`}
          cor="var(--pago)"
          destaque
        />
        <Celula
          valor={dinheiroCurto(resumo.aguardando)}
          rotulo={`aguardando · ${resumo.qtdAguardando} alunos`}
        />
        <Celula
          valor={dinheiroCurto(resumo.vencido)}
          rotulo={`vencido · ${resumo.qtdVencido} alunos`}
          cor="var(--vencido)"
        />
        <Celula
          valor={dinheiroCurto(resumo.previsto)}
          rotulo={`previsto · ${resumo.total} alunos`}
          cor="var(--ink-2)"
        />
      </div>

      <div className="mb-6">
        <OndaDoMes
          cobrancas={cobrancas}
          selecionado={selecionado}
          onSelecionar={setSelecionado}
          diaDeHoje={diaDeHoje}
        />
      </div>

      <Cartao
        titulo={`${lista.length} cobranças`}
        acessorio={
          <div className="flex flex-wrap gap-1">
            {FILTROS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFiltro(f.id)}
                aria-pressed={filtro === f.id}
                className={`rounded-sm px-2 py-1 text-[0.75rem] font-medium transition-colors ${
                  filtro === f.id
                    ? "bg-surface-3 text-ink"
                    : "text-ink-3 hover:text-ink-2"
                }`}
              >
                {f.rotulo}
              </button>
            ))}
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[46rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-line">
                {["Aluno", "Turma", "Vence", "Valor", "Situação", "Pago em"].map(
                  (h) => (
                    <th key={h} className="etiqueta px-4 py-2.5 font-semibold">
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {lista.map((c) => {
                const aluno = alunoPorId.get(c.alunoId)!;
                const ativo = selecionado === c.alunoId;

                return (
                  <tr
                    key={c.id}
                    onMouseEnter={() => setSelecionado(c.alunoId)}
                    onMouseLeave={() => setSelecionado(null)}
                    className={`border-b border-line-soft transition-colors last:border-b-0 ${
                      ativo ? "bg-surface-2" : ""
                    }`}
                  >
                    <td className="px-4 py-2.5">
                      <span className="flex items-center gap-2.5">
                        <span
                          aria-hidden
                          className="tabular flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-3 font-[family-name:var(--font-display)] text-[0.625rem] font-semibold tracking-wide text-ink-3"
                        >
                          {iniciais(aluno.nome)}
                        </span>
                        <span className="text-[0.875rem] text-ink">
                          {aluno.nome}
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-[0.8125rem] text-ink-3">
                      {aluno.instrumento} · {aluno.nivel}
                    </td>
                    <td className="tabular px-4 py-2.5 font-[family-name:var(--font-mono)] text-[0.8125rem] text-ink-2">
                      {dataCurta(c.vencimento)}
                    </td>
                    <td className="tabular px-4 py-2.5 font-[family-name:var(--font-mono)] text-[0.8125rem] text-ink">
                      {dinheiro(c.valor)}
                    </td>
                    <td className="px-4 py-2.5">
                      <SeloCobranca status={c.status} />
                    </td>
                    <td className="tabular px-4 py-2.5 font-[family-name:var(--font-mono)] text-[0.8125rem] text-ink-3">
                      {c.pagoEm ? `${dataCurta(c.pagoEm)} · ${c.metodo}` : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Cartao>
    </>
  );
}

function Celula({
  valor,
  rotulo,
  cor,
  destaque,
}: {
  valor: string;
  rotulo: string;
  cor?: string;
  destaque?: boolean;
}) {
  return (
    <div className="bg-surface px-4 py-4">
      <Numero valor={valor} rotulo={rotulo} cor={cor} destaque={destaque} />
    </div>
  );
}
