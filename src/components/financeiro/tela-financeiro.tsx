"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Botao,
  Cabecalho,
  Cartao,
  COR_DA_COBRANCA,
  FaixaDeMetricas,
  Metrica,
  SeloCobranca,
} from "@/components/ui/primitivos";
import { Anel, Barras, type FatiaDoAnel, type ItemDeBarra } from "@/components/ui/graficos";
import { OndaDoMes } from "./onda-do-mes";
import { alunoPorId } from "@/data/alunos";
import { cobrancas, resumoFinanceiro } from "@/data/financeiro";
import { COMPETENCIA, HOJE } from "@/data/escola";
import type { StatusCobranca } from "@/lib/tipos";
import { useFiltro } from "@/lib/use-filtro";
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
  const { valor, definir } = useFiltro();
  const statusNaUrl = valor("status");
  const filtro: Filtro = FILTROS.some((f) => f.id === statusNaUrl)
    ? (statusNaUrl as Filtro)
    : "todos";
  const [selecionado, setSelecionado] = useState<string | null>(null);
  const [emissao, setEmissao] = useState<"parado" | "emitindo" | "feito">(
    "parado",
  );

  const resumo = resumoFinanceiro();

  /* O que a frase dizia — "só leitura do que já aconteceu" — o anel
     mostra: quanto do mês já entrou, e o que falta, repartido. */
  const fatias: FatiaDoAnel[] = [
    { chave: "pago", fracao: resumo.recebido / resumo.previsto, cor: COR_DA_COBRANCA.pago },
    { chave: "aguardando", fracao: resumo.aguardando / resumo.previsto, cor: COR_DA_COBRANCA.aguardando },
    { chave: "vencido", fracao: resumo.vencido / resumo.previsto, cor: COR_DA_COBRANCA.vencido },
  ];

  const barras: ItemDeBarra[] = [
    {
      rotulo: "Pago",
      fracao: resumo.recebido / resumo.previsto,
      cor: COR_DA_COBRANCA.pago,
      valor: dinheiroCurto(resumo.recebido),
    },
    {
      rotulo: "Aguardando",
      fracao: resumo.aguardando / resumo.previsto,
      cor: COR_DA_COBRANCA.aguardando,
      valor: dinheiroCurto(resumo.aguardando),
    },
    {
      rotulo: "Vencido",
      fracao: resumo.vencido / resumo.previsto,
      cor: COR_DA_COBRANCA.vencido,
      valor: dinheiroCurto(resumo.vencido),
    },
  ];

  const porcentagemRecebida = Math.round(
    (resumo.recebido / resumo.previsto) * 100,
  );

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

  /* O painel manda para cá com "#<id-do-aluno>" — em telas largas o
     próprio navegador rola até a linha da tabela. Abaixo de md a tabela
     some (só a lista de cartões fica de pé) e o alvo original perde a
     caixa, então a rolagem some junto. Aqui o componente procura, entre
     as duas versões da linha, a que estiver realmente desenhada, e rola
     até ela — a margem de rolagem de cada uma cuida do cabeçalho fixo. */
  useEffect(() => {
    const alvo = window.location.hash.slice(1);
    if (!alvo) return;
    const candidatos = document.querySelectorAll<HTMLElement>(
      `[data-aluno-id="${CSS.escape(alvo)}"]`,
    );
    for (const el of candidatos) {
      if (el.getClientRects().length > 0) {
        el.scrollIntoView({ block: "start" });
        break;
      }
    }
  }, []);

  function emitir() {
    setEmissao("emitindo");
    window.setTimeout(() => setEmissao("feito"), 900);
  }

  return (
    <>
      <Cabecalho
        etiqueta={`Financeiro · ${competenciaLonga(COMPETENCIA)}`}
        titulo="Quem pagou e quem não pagou"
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

      <FaixaDeMetricas>
        <Metrica
          valor={dinheiroCurto(resumo.recebido)}
          rotulo={`recebido · ${resumo.qtdPago} alunos`}
          icone="check"
          cor="var(--pago)"
          destaque
        />
        <Metrica
          valor={dinheiroCurto(resumo.aguardando)}
          rotulo={`aguardando · ${resumo.qtdAguardando} alunos`}
          icone="relogio"
        />
        <Metrica
          valor={dinheiroCurto(resumo.vencido)}
          rotulo={`vencido · ${resumo.qtdVencido} alunos`}
          icone="alerta"
          cor="var(--vencido)"
        />
        <Metrica
          valor={dinheiroCurto(resumo.previsto)}
          rotulo={`previsto · ${resumo.total} alunos`}
          icone="dinheiro"
          cor="var(--ink-2)"
        />
      </FaixaDeMetricas>

      <div className="mb-6">
        <Cartao titulo={`Cobrança de ${competenciaLonga(COMPETENCIA)}`}>
          <div className="flex flex-wrap items-center gap-6 px-4 py-4">
            <Anel
              fatias={fatias}
              centro={`${porcentagemRecebida}%`}
              rodape="recebido"
              tamanho={104}
            />
            <div className="min-w-[16rem] flex-1">
              <Barras itens={barras} />
            </div>
          </div>
        </Cartao>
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
                onClick={() => definir("status", f.id)}
                aria-pressed={filtro === f.id}
                className={`rounded-selo px-2 py-1 text-[0.75rem] font-medium transition-colors ${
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
        <div className="hidden overflow-x-auto md:block">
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
                    id={c.alunoId}
                    data-aluno-id={c.alunoId}
                    onMouseEnter={() => setSelecionado(c.alunoId)}
                    onMouseLeave={() => setSelecionado(null)}
                    className={`scroll-mt-40 md:scroll-mt-32 border-b border-line-soft transition-colors last:border-b-0 ${
                      ativo ? "bg-surface-2" : ""
                    }`}
                  >
                    <td className="px-4 py-2.5">
                      <Link
                        href={`/admin/alunos?q=${encodeURIComponent(aluno.nome)}`}
                        className="flex items-center gap-2.5 hover:text-amber"
                      >
                        <span
                          aria-hidden
                          className="tabular flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-3 font-[family-name:var(--font-display)] text-[0.625rem] font-semibold tracking-wide text-ink-3"
                        >
                          {iniciais(aluno.nome)}
                        </span>
                        <span className="text-[0.875rem] text-ink">
                          {aluno.nome}
                        </span>
                      </Link>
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

        <ul className="divide-y divide-line-soft md:hidden">
          {lista.map((c) => {
            const aluno = alunoPorId.get(c.alunoId)!;
            return (
              <li
                key={c.id}
                data-aluno-id={c.alunoId}
                className="scroll-mt-40 flex flex-col gap-2 px-4 py-3"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <Link
                    href={`/admin/alunos?q=${encodeURIComponent(aluno.nome)}`}
                    className="truncate text-[0.875rem] text-ink"
                  >
                    {aluno.nome}
                  </Link>
                  <span className="tabular shrink-0 font-[family-name:var(--font-mono)] text-[0.875rem] text-ink">
                    {dinheiro(c.valor)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="etiqueta">
                    {aluno.instrumento} · vence {dataCurta(c.vencimento)}
                  </span>
                  <SeloCobranca status={c.status} />
                </div>
              </li>
            );
          })}
        </ul>
      </Cartao>
    </>
  );
}
