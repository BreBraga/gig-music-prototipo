"use client";

import { useState } from "react";
import { Botao, Cabecalho, Cartao } from "@/components/ui/primitivos";
import { Radar } from "@/components/ui/graficos";
import { alunosDoProfessor, PROFESSOR_DEMO } from "@/data/alunos";
import {
  avaliacoesIniciais,
  COMPETENCIAS,
  CONCEITOS,
  mediaDe,
  observacoesIniciais,
  type Avaliacao,
  type Competencia,
} from "@/data/avaliacoes";
import { iniciais } from "@/lib/formato";

/*
  Avaliação por competência.

  Conceito de 1 a 5, não nota decimal: escola de música avalia evolução, e
  "em desenvolvimento" diz mais a um pai do que "3,7 em ritmo".

  Fora do escopo comercial da proposta.
*/

/*
  Três faixas, não cinco cores.

  A cor precisa ser legível como texto sobre a superfície e como fundo com
  --contraste por cima — nos dois temas. Só os tokens semânticos garantem
  isso, e três faixas dizem o que importa: precisa de atenção, está no
  caminho, está firme.
*/
const COR_DO_CONCEITO = [
  "var(--ink-3)",
  "var(--vencido)",
  "var(--vencido)",
  "var(--amber)",
  "var(--pago)",
  "var(--pago)",
];

export function TelaAvaliacoes() {
  const alunos = alunosDoProfessor(PROFESSOR_DEMO);

  const [avaliacoes, setAvaliacoes] =
    useState<Record<string, Avaliacao>>(avaliacoesIniciais);
  const [observacoes, setObservacoes] =
    useState<Record<string, string>>(observacoesIniciais);
  const [selecionado, setSelecionado] = useState(alunos[0]?.id ?? "");
  const [salvo, setSalvo] = useState(false);

  const aluno = alunos.find((a) => a.id === selecionado);
  const avaliacao = avaliacoes[selecionado];

  function definir(competencia: Competencia, valor: number) {
    setAvaliacoes((a) => ({
      ...a,
      [selecionado]: { ...a[selecionado], [competencia]: valor },
    }));
    setSalvo(false);
  }

  return (
    <>
      <Cabecalho
        etiqueta="Avaliações"
        titulo="Como cada aluno está evoluindo"
      />

      <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
        <Cartao className="min-w-0 self-start" titulo={`${alunos.length} alunos`}>
          <ul className="max-h-[32rem] divide-y divide-line-soft overflow-y-auto">
            {alunos.map((a) => {
              const media = mediaDe(avaliacoes[a.id]);
              const ativo = a.id === selecionado;
              return (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelecionado(a.id);
                      setSalvo(false);
                    }}
                    aria-current={ativo ? "true" : undefined}
                    className={`flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left transition-colors ${
                      ativo ? "bg-surface-2" : "hover:bg-surface-2/60"
                    }`}
                    style={
                      ativo
                        ? { boxShadow: "inset 2px 0 0 0 var(--amber)" }
                        : undefined
                    }
                  >
                    <span
                      className={`truncate text-[0.875rem] ${ativo ? "text-ink" : "text-ink-2"}`}
                    >
                      {a.nome}
                    </span>
                    <span
                      className="tabular shrink-0 font-[family-name:var(--font-mono)] text-[0.75rem]"
                      style={{ color: COR_DO_CONCEITO[Math.round(media)] }}
                    >
                      {media.toFixed(1)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Cartao>

        {aluno && avaliacao && (
          <Cartao
            titulo={aluno.nome}
            acessorio={
              <span className="etiqueta">
                {aluno.instrumento} · {aluno.nivel}
              </span>
            }
          >
            <div className="flex flex-wrap items-center gap-5 border-b border-line-soft px-4 py-4">
              <Radar
                eixos={[...COMPETENCIAS]}
                valores={COMPETENCIAS.map((c) => avaliacao[c])}
                tamanho={172}
              />
              <div className="flex items-center gap-3">
                <span
                  aria-hidden
                  className="tabular flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-3 font-[family-name:var(--font-display)] text-[0.75rem] font-semibold text-ink-3"
                >
                  {iniciais(aluno.nome)}
                </span>
                <div>
                  <p className="tabular font-[family-name:var(--font-display)] text-[1.375rem] font-semibold leading-none text-ink">
                    {mediaDe(avaliacao).toFixed(1)}
                  </p>
                  <p className="etiqueta mt-1">média das competências</p>
                </div>
              </div>
            </div>

            <ul className="divide-y divide-line-soft">
              {COMPETENCIAS.map((c) => {
                const valor = avaliacao[c];
                return (
                  <li
                    key={c}
                    className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-[0.875rem] text-ink">{c}</p>
                      <p
                        className="etiqueta mt-0.5"
                        style={{ color: COR_DO_CONCEITO[valor] }}
                      >
                        {CONCEITOS[valor]}
                      </p>
                    </div>

                    <div
                      className="flex gap-1"
                      role="group"
                      aria-label={`Conceito de ${c}`}
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => definir(c, n)}
                          aria-pressed={valor === n}
                          aria-label={`${n} — ${CONCEITOS[n]}`}
                          title={CONCEITOS[n]}
                          className="tabular size-7 rounded-selo border font-[family-name:var(--font-mono)] text-[0.75rem] transition-colors"
                          style={{
                            borderColor:
                              n <= valor ? COR_DO_CONCEITO[valor] : "var(--line)",
                            backgroundColor:
                              n <= valor
                                ? COR_DO_CONCEITO[valor]
                                : "transparent",
                            color: n <= valor ? "var(--contraste)" : "var(--ink-3)",
                          }}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="border-t border-line px-4 py-3">
              <label className="flex flex-col gap-1.5">
                <span className="etiqueta">Observação da aula</span>
                <textarea
                  value={observacoes[selecionado] ?? ""}
                  onChange={(e) => {
                    setObservacoes((o) => ({
                      ...o,
                      [selecionado]: e.target.value,
                    }));
                    setSalvo(false);
                  }}
                  rows={3}
                  placeholder="O que o aluno precisa treinar até a próxima aula"
                  className="resize-y rounded-controle border border-line bg-surface-2 px-2.5 py-2 text-[0.875rem] leading-relaxed text-ink placeholder:text-ink-3"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-soft px-4 py-3">
              {salvo ? (
                <p className="flex items-center gap-2 text-[0.8125rem] text-pago">
                  <span aria-hidden className="block size-1.5 rounded-full bg-pago" />
                  Visível para o aluno e o responsável
                </p>
              ) : (
                <span />
              )}
              <Botao variante="principal" onClick={() => setSalvo(true)}>
                {salvo ? "Salvo" : "Salvar avaliação"}
              </Botao>
            </div>
          </Cartao>
        )}
      </div>
    </>
  );
}
