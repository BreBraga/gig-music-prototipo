"use client";

import Link from "next/link";
import { useState } from "react";
import { Cabecalho, Cartao, Numero } from "@/components/ui/primitivos";
import { contextoDoAluno, PROXIMAS_AULAS } from "./contexto";
import { materiaisDaTrilha, videosDaTrilha } from "@/data/conteudo";
import { dataLonga, dinheiro, primeiroNome } from "@/lib/formato";

/*
  A trilha é a casa do aluno.

  Ela responde a única pergunta que ele faz ao abrir: o que eu estudo agora?
  Por isso a próxima aula em vídeo fica no topo, antes do histórico.
*/

export function TelaTrilha() {
  const { aluno, professor, sala, cobranca, trilha } = contextoDoAluno();
  const [assistidos, setAssistidos] = useState<string[]>([]);

  const videos = videosDaTrilha(trilha.id);
  const materiais = materiaisDaTrilha(trilha.id);

  const concluido = (id: string, base: boolean) =>
    assistidos.includes(id) || base;

  const feitos = videos.filter((v) => concluido(v.id, v.assistido)).length;
  const proximo = videos.find((v) => !concluido(v.id, v.assistido));
  const progresso = Math.round((feitos / videos.length) * 100);
  const proximaAula = PROXIMAS_AULAS[0];

  return (
    <>
      <Cabecalho
        etiqueta="Trilha"
        titulo={`Olá, ${primeiroNome(aluno.nome)}`}
        apoio={`${aluno.instrumento} ${aluno.nivel.toLowerCase()} com ${professor.nome} · ${sala.nome}`}
      />

      {cobranca.status === "vencido" && (
        <Link
          href="/aluno/financeiro"
          className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-line bg-surface px-4 py-3 transition-colors hover:border-vencido"
          style={{ borderLeft: "3px solid var(--vencido)" }}
        >
          <span className="text-[0.875rem] text-ink">
            Sua mensalidade de {dinheiro(cobranca.valor)} está vencida.
          </span>
          <span className="etiqueta text-vencido">pagar agora</span>
        </Link>
      )}

      <div className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-line bg-line md:grid-cols-4">
        <div className="bg-surface px-4 py-4">
          <Numero valor={`${progresso}%`} rotulo="da trilha" cor="var(--amber)" destaque />
        </div>
        <div className="bg-surface px-4 py-4">
          <Numero valor={`${feitos}/${videos.length}`} rotulo="vídeos" />
        </div>
        <div className="bg-surface px-4 py-4">
          <Numero valor={String(materiais.length)} rotulo="materiais" />
        </div>
        <div className="bg-surface px-4 py-4">
          <Numero
            valor={proximaAula.hora}
            rotulo={proximaAula.hoje ? "sua aula é hoje" : "próxima aula"}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Cartao
          className="self-start"
          titulo={trilha.nome}
          acessorio={
            <span className="etiqueta">
              {trilha.instrumento} · {trilha.nivel}
            </span>
          }
        >
          <div className="border-b border-line px-4 py-3">
            <div
              className="h-1.5 w-full overflow-hidden rounded-full bg-surface-3"
              role="progressbar"
              aria-valuenow={progresso}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progresso na trilha"
            >
              <div
                className="h-full bg-amber transition-[width] duration-500"
                style={{ width: `${progresso}%` }}
              />
            </div>
          </div>

          <ol className="divide-y divide-line-soft">
            {videos.map((v, i) => {
              const feito = concluido(v.id, v.assistido);
              const ehProximo = proximo?.id === v.id;

              return (
                <li
                  key={v.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                  style={{
                    backgroundColor: ehProximo ? "var(--surface-2)" : undefined,
                  }}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span
                      aria-hidden
                      className="tabular flex size-6 shrink-0 items-center justify-center rounded-full font-[family-name:var(--font-mono)] text-[0.625rem]"
                      style={{
                        backgroundColor: feito
                          ? "var(--pago-dim)"
                          : "var(--surface-3)",
                        color: feito ? "var(--pago)" : "var(--ink-3)",
                      }}
                    >
                      {feito ? "✓" : i + 1}
                    </span>
                    <span className="min-w-0">
                      <span
                        className={`block truncate text-[0.875rem] ${
                          feito ? "text-ink-3" : "text-ink"
                        }`}
                      >
                        {v.titulo}
                      </span>
                      {ehProximo && (
                        <span className="etiqueta text-amber">
                          continue por aqui
                        </span>
                      )}
                    </span>
                  </span>

                  <span className="flex shrink-0 items-center gap-3">
                    <span className="tabular font-[family-name:var(--font-mono)] text-[0.75rem] text-ink-3">
                      {v.duracao} min
                    </span>
                    {!feito && (
                      <button
                        type="button"
                        onClick={() => setAssistidos((a) => [...a, v.id])}
                        className="rounded-sm border border-line bg-surface-2 px-2 py-1 text-[0.75rem] font-medium text-ink-2 transition-colors hover:border-amber hover:text-amber"
                      >
                        assistir
                      </button>
                    )}
                  </span>
                </li>
              );
            })}
          </ol>

          {feitos === videos.length && (
            <p className="border-t border-line px-4 py-3 text-[0.875rem] text-pago">
              Trilha concluída. {primeiroNome(professor.nome)} libera a próxima
              na aula.
            </p>
          )}
        </Cartao>

        <div className="flex flex-col gap-6">
          <Cartao titulo="Suas próximas aulas">
            <ul className="divide-y divide-line-soft">
              {PROXIMAS_AULAS.map((aula) => (
                <li key={aula.data} className="px-4 py-3">
                  <p className="text-[0.875rem] text-ink">
                    {capitalizar(dataLonga(aula.data))}
                    {aula.hoje && (
                      <span className="etiqueta ml-2 text-amber">hoje</span>
                    )}
                  </p>
                  <p className="etiqueta mt-0.5">
                    {aula.hora} · {sala.nome} · {primeiroNome(professor.nome)}
                  </p>
                </li>
              ))}
            </ul>
            <Link
              href="/aluno/presenca"
              className="block border-t border-line-soft px-4 py-2.5 text-[0.8125rem] text-amber hover:text-amber-lift"
            >
              Não vou poder ir a uma aula
            </Link>
          </Cartao>

          {materiais.length > 0 && (
            <Cartao titulo="Materiais da trilha">
              <ul className="divide-y divide-line-soft">
                {materiais.map((m) => (
                  <li
                    key={m.id}
                    className="flex items-baseline justify-between gap-3 px-4 py-2.5"
                  >
                    <span className="truncate text-[0.875rem] text-ink">
                      {m.titulo}
                    </span>
                    <span className="tabular shrink-0 font-[family-name:var(--font-mono)] text-[0.75rem] text-ink-3">
                      {m.paginas}p
                    </span>
                  </li>
                ))}
              </ul>
            </Cartao>
          )}
        </div>
      </div>
    </>
  );
}

function capitalizar(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
