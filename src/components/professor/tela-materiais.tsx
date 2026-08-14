"use client";

import { useMemo, useState } from "react";
import { Botao, Cabecalho, Cartao } from "@/components/ui/primitivos";
import { alunosDaTurma, PROFESSOR_DEMO } from "@/data/alunos";
import { professorPorId, turmas } from "@/data/escola";
import { materiais as materiaisBase, trilhas, videos } from "@/data/conteudo";
import { dataCurta } from "@/lib/formato";

/*
  Materiais do professor.

  A biblioteca da secretaria é o catálogo da escola; aqui ele publica para as
  turmas dele. Um material solto sem turma não chega a ninguém — por isso a
  turma é obrigatória, e o formulário diz quantos alunos vão receber.
*/

interface Publicado {
  id: string;
  titulo: string;
  tipo: "PDF" | "Vídeo";
  turmaId: string;
  quando: string;
}

export function TelaMateriais() {
  const professor = professorPorId.get(PROFESSOR_DEMO)!;
  const minhasTurmas = useMemo(
    () => turmas.filter((t) => t.professorId === professor.id),
    [professor.id],
  );

  const [publicados, setPublicados] = useState<Publicado[]>([]);
  const [publicando, setPublicando] = useState(false);

  const [titulo, setTitulo] = useState("");
  const [tipo, setTipo] = useState<"PDF" | "Vídeo">("PDF");
  const [turmaId, setTurmaId] = useState(minhasTurmas[0]?.id ?? "");

  const turma = minhasTurmas.find((t) => t.id === turmaId);
  const alcance = turma ? alunosDaTurma(turma.id).length : 0;
  const valido = titulo.trim().length > 2 && !!turma;

  /* O que a escola já publicou nas trilhas que ele ensina. */
  const doCatalogo = useMemo(() => {
    const minhasTrilhas = trilhas.filter((t) =>
      professor.instrumentos.includes(t.instrumento),
    );
    return minhasTrilhas.map((t) => ({
      trilha: t,
      materiais: materiaisBase.filter((m) => m.trilhaId === t.id),
      videos: videos.filter((v) => v.trilhaId === t.id),
    }));
  }, [professor.instrumentos]);

  return (
    <>
      <Cabecalho
        etiqueta="Materiais"
        titulo="O que você publica para as suas turmas"
        acao={
          <Botao variante="principal" onClick={() => setPublicando((p) => !p)}>
            {publicando ? "Fechar" : "Publicar material"}
          </Botao>
        }
      />

      {publicando && (
        <div className="mb-6">
          <Cartao titulo="Publicar material">
            <div className="grid gap-4 px-4 py-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="flex flex-col gap-1.5">
                <span className="etiqueta">Título</span>
                <input
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Ex.: Exercícios de inversão"
                  autoFocus
                  className={campo}
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="etiqueta">Tipo</span>
                <select
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as "PDF" | "Vídeo")}
                  className={campo}
                >
                  <option value="PDF">PDF</option>
                  <option value="Vídeo">Vídeo</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="etiqueta">Turma</span>
                <select
                  value={turmaId}
                  onChange={(e) => setTurmaId(e.target.value)}
                  className={campo}
                >
                  {minhasTurmas.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nome} · {t.dia} {t.inicio}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-soft px-4 py-3">
              <p className="flex items-center gap-2 text-[0.8125rem] text-ink-2">
                <span
                  aria-hidden
                  className="grid size-6 place-items-center rounded-controle bg-amber-suave font-[family-name:var(--font-mono)] text-[0.6875rem] text-amber"
                >
                  {alcance}
                </span>
                {alcance === 1 ? "aluno recebe" : "alunos recebem"}
              </p>
              <Botao
                variante="principal"
                disabled={!valido}
                onClick={() => {
                  setPublicados((p) => [
                    {
                      id: `pub-${p.length}`,
                      titulo: titulo.trim(),
                      tipo,
                      turmaId,
                      quando: "2026-08-12",
                    },
                    ...p,
                  ]);
                  setTitulo("");
                  setPublicando(false);
                }}
              >
                Publicar para a turma
              </Botao>
            </div>
          </Cartao>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <Cartao
          className="self-start"
          titulo="Publicados por você"
          acessorio={<span className="etiqueta">{publicados.length}</span>}
        >
          {publicados.length === 0 ? (
            <p className="px-4 py-10 text-center text-[0.875rem] text-ink-3">
              Você ainda não publicou nada. Use o botão acima.
            </p>
          ) : (
            <ul className="divide-y divide-line-soft">
              {publicados.map((p) => {
                const t = minhasTurmas.find((x) => x.id === p.turmaId);
                return (
                  <li
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-[0.875rem] text-ink">
                        {p.titulo}
                      </span>
                      <span className="etiqueta mt-0.5 block">
                        {t?.nome} · {t && alunosDaTurma(t.id).length} alunos
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-3">
                      <span className="rounded-selo border border-line bg-surface-2 px-2 py-0.5 text-[0.75rem] text-ink-2">
                        {p.tipo}
                      </span>
                      <span className="etiqueta">{dataCurta(p.quando)}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Cartao>

        <Cartao titulo="Catálogo da escola nas suas trilhas">
          <ul className="divide-y divide-line-soft">
            {doCatalogo.map(({ trilha, materiais, videos: vs }) => (
              <li key={trilha.id} className="px-4 py-3">
                <p className="text-[0.875rem] text-ink">{trilha.nome}</p>
                <p className="etiqueta mt-0.5">
                  {vs.length} vídeos · {materiais.length} materiais
                </p>
                {materiais.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {materiais.map((m) => (
                      <span
                        key={m.id}
                        className="rounded-selo border border-line bg-surface-2 px-2 py-0.5 text-[0.75rem] text-ink-2"
                      >
                        {m.titulo}
                      </span>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Cartao>
      </div>
    </>
  );
}

const campo =
  "rounded-controle border border-line bg-surface-2 px-2.5 py-1.5 text-[0.875rem] text-ink placeholder:text-ink-3";
