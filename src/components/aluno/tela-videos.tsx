"use client";

import { useMemo, useState } from "react";
import { Cabecalho, Cartao } from "@/components/ui/primitivos";
import { contextoDoAluno } from "./contexto";
import { trilhas, videos } from "@/data/conteudo";
import { dataCurta } from "@/lib/formato";

/*
  A biblioteca inteira, para navegar.

  A trilha diz o que estudar agora; esta tela existe para quando o aluno quer
  procurar outra coisa. A do instrumento dele vem primeiro — o resto fica
  disponível, e não escondido, porque estudar teoria de piano não faz mal a
  um baterista.
*/

export function TelaVideos() {
  const { aluno, trilha } = contextoDoAluno();
  const [busca, setBusca] = useState("");
  const [soMinhas, setSoMinhas] = useState(false);

  const minhas = useMemo(
    () => trilhas.filter((t) => t.instrumento === aluno.instrumento),
    [aluno.instrumento],
  );

  const ordenadas = useMemo(() => {
    const meu = (t: (typeof trilhas)[number]) =>
      t.instrumento === aluno.instrumento ? 0 : 1;
    return [...trilhas].sort(
      (a, b) => meu(a) - meu(b) || a.nome.localeCompare(b.nome),
    );
  }, [aluno.instrumento]);

  const termo = busca.trim().toLowerCase();

  const visiveis = ordenadas
    .filter((t) => !soMinhas || t.instrumento === aluno.instrumento)
    .map((t) => ({
      trilha: t,
      videos: videos.filter(
        (v) =>
          v.trilhaId === t.id && (!termo || v.titulo.toLowerCase().includes(termo)),
      ),
    }))
    .filter((g) => g.videos.length > 0);

  const encontrados = visiveis.reduce((t, g) => t + g.videos.length, 0);

  return (
    <>
      <Cabecalho
        etiqueta="Vídeos"
        titulo="Biblioteca da escola"
      />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por título"
          aria-label="Buscar vídeo por título"
          className="w-56 rounded-controle border border-line bg-surface-2 px-2.5 py-1.5 text-[0.875rem] text-ink placeholder:text-ink-3"
        />
        <button
          type="button"
          onClick={() => setSoMinhas((v) => !v)}
          aria-pressed={soMinhas}
          className="rounded-controle border px-2.5 py-1.5 text-[0.8125rem] font-medium transition-colors"
          style={{
            borderColor: soMinhas ? "var(--amber)" : "var(--line)",
            color: soMinhas ? "var(--amber)" : "var(--ink-3)",
          }}
        >
          Só {aluno.instrumento.toLowerCase()} ({minhas.length})
        </button>
        <span className="etiqueta ml-auto">
          {encontrados} {encontrados === 1 ? "vídeo" : "vídeos"}
        </span>
      </div>

      {visiveis.length === 0 ? (
        <Cartao>
          <p className="px-4 py-10 text-center text-[0.875rem] text-ink-3">
            Nenhum vídeo com esse título.
          </p>
        </Cartao>
      ) : (
        <div className="flex flex-col gap-4">
          {visiveis.map(({ trilha: t, videos: lista }) => (
            <Cartao
              key={t.id}
              titulo={t.nome}
              acessorio={
                <span className="flex items-center gap-2.5">
                  <span className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-3">
                    <span
                      className="block h-full rounded-full bg-pago"
                      style={{
                        width: `${
                          (lista.filter((v) => v.assistido).length /
                            lista.length) *
                          100
                        }%`,
                      }}
                    />
                  </span>
                  <span className="etiqueta">
                    {t.id === trilha.id ? "sua trilha" : t.nivel}
                  </span>
                </span>
              }
              className={t.id === trilha.id ? "border-amber-dim" : undefined}
            >
              <ul className="divide-y divide-line-soft">
                {lista.map((v) => (
                  <li
                    key={v.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        aria-hidden
                        className="block size-1.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor: v.assistido
                            ? "var(--pago)"
                            : "var(--line)",
                        }}
                      />
                      <span
                        className={`truncate text-[0.875rem] ${
                          v.assistido ? "text-ink-3" : "text-ink"
                        }`}
                      >
                        {v.titulo}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-4">
                      <span className="etiqueta">
                        {dataCurta(v.publicadoEm)}
                      </span>
                      <span className="tabular font-[family-name:var(--font-mono)] text-[0.75rem] text-ink-2">
                        {v.duracao} min
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </Cartao>
          ))}
        </div>
      )}
    </>
  );
}
