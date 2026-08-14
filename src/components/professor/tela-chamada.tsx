"use client";

import { useState } from "react";
import { Cabecalho, Cartao, COR_DA_PRESENCA, SeloPresenca } from "@/components/ui/primitivos";
import {
  PROFESSOR_DEMO,
  alunosDaTurma,
  alunosDoProfessor,
} from "@/data/alunos";
import { aulaPorTurma, turmasDeHoje } from "@/data/aulas";
import { professorPorId, salaPorId, turmaPorId } from "@/data/escola";
import type { StatusPresenca } from "@/lib/tipos";
import { iniciais, primeiroNome } from "@/lib/formato";

/*
  A chamada — o que o professor abre todo dia.

  Só as turmas de hoje: chamada de aula que já passou é correção, e correção
  passa pela secretaria. A lista de alunos fica à direita, fora do caminho.
*/

export function TelaChamada() {
  const professor = professorPorId.get(PROFESSOR_DEMO)!;
  const minhasTurmas = turmasDeHoje.filter(
    (t) => t.professorId === professor.id,
  );

  const [turmaAtiva, setTurmaAtiva] = useState(minhasTurmas[0]?.id ?? "");
  const [chamada, setChamada] = useState<Record<string, StatusPresenca>>(() =>
    Object.fromEntries(
      minhasTurmas.flatMap((t) =>
        (aulaPorTurma.get(t.id)?.presencas ?? []).map((p) => [
          `${t.id}:${p.alunoId}`,
          p.status,
        ]),
      ),
    ),
  );

  const turma = turmaPorId.get(turmaAtiva);
  const alunos = turma ? alunosDaTurma(turma.id) : [];
  const sala = turma ? salaPorId.get(turma.salaId) : undefined;

  const marcados = alunos.filter(
    (a) => chamada[`${turmaAtiva}:${a.id}`] !== "pendente",
  ).length;
  const presentes = alunos.filter((a) =>
    ["presente", "reposicao"].includes(chamada[`${turmaAtiva}:${a.id}`] ?? ""),
  ).length;
  const faltantes = alunos.filter(
    (a) => chamada[`${turmaAtiva}:${a.id}`] === "falta",
  ).length;

  function marcar(alunoId: string, status: StatusPresenca) {
    setChamada((c) => ({ ...c, [`${turmaAtiva}:${alunoId}`]: status }));
  }

  return (
    <>
      <Cabecalho
        etiqueta="Chamada"
        titulo={`Suas aulas de hoje, ${primeiroNome(professor.nome)}`}
      />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Cartao
          className="self-start"
          titulo="Chamada"
          acessorio={
            <span className="flex items-center gap-2.5">
              <span className="h-1.5 w-20 overflow-hidden rounded-full bg-surface-3">
                <span
                  className="block h-full rounded-full bg-amber transition-[width]"
                  style={{
                    width: `${alunos.length ? (marcados / alunos.length) * 100 : 0}%`,
                  }}
                />
              </span>
              <span className="tabular font-[family-name:var(--font-mono)] text-[0.75rem] text-ink-3">
                {marcados}/{alunos.length}
              </span>
            </span>
          }
        >
          <div className="flex gap-1 border-b border-line px-3 py-2.5">
            {minhasTurmas.map((t) => {
              const ativa = t.id === turmaAtiva;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTurmaAtiva(t.id)}
                  aria-pressed={ativa}
                  className={`rounded-controle px-2.5 py-1.5 text-left text-[0.8125rem] transition-colors ${
                    ativa
                      ? "bg-surface-3 text-ink"
                      : "text-ink-3 hover:text-ink-2"
                  }`}
                >
                  <span className="tabular font-[family-name:var(--font-mono)] text-amber">
                    {t.inicio}
                  </span>{" "}
                  {t.nome}
                </button>
              );
            })}
          </div>

          {turma && (
            <>
              <p className="etiqueta px-4 pt-3">
                {sala?.nome} · {turma.inicio} às {turma.fim}
              </p>
              <div className="flex gap-4 px-4 pt-2 pb-1">
                <span className="flex items-center gap-1.5 text-[0.8125rem]">
                  <span
                    aria-hidden
                    className="block size-2 rounded-full"
                    style={{ backgroundColor: COR_DA_PRESENCA.presente }}
                  />
                  <span className="tabular font-[family-name:var(--font-mono)] text-ink">
                    {presentes}
                  </span>
                  <span className="text-ink-3">
                    {presentes === 1 ? "presente" : "presentes"}
                  </span>
                </span>
                <span className="flex items-center gap-1.5 text-[0.8125rem]">
                  <span
                    aria-hidden
                    className="block size-2 rounded-full"
                    style={{ backgroundColor: COR_DA_PRESENCA.falta }}
                  />
                  <span className="tabular font-[family-name:var(--font-mono)] text-ink">
                    {faltantes}
                  </span>
                  <span className="text-ink-3">
                    {faltantes === 1 ? "falta" : "faltas"}
                  </span>
                </span>
              </div>
              <ul className="divide-y divide-line-soft">
                {alunos.map((aluno) => {
                  const status = chamada[`${turmaAtiva}:${aluno.id}`] ?? "pendente";
                  return (
                    <li
                      key={aluno.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span
                          aria-hidden
                          className="tabular flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-3 font-[family-name:var(--font-display)] text-[0.625rem] font-semibold tracking-wide text-ink-3"
                        >
                          {iniciais(aluno.nome)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[0.875rem] text-ink">
                            {aluno.nome}
                          </span>
                          {status === "reposicao" && (
                            <span className="etiqueta">
                              encaixe de reposição
                            </span>
                          )}
                        </span>
                      </span>

                      <span className="flex shrink-0 items-center gap-2">
                        {status !== "pendente" && (
                          <SeloPresenca status={status} />
                        )}
                        <span className="flex overflow-hidden rounded-controle border border-line">
                          <BotaoChamada
                            ativo={status === "presente" || status === "reposicao"}
                            cor="var(--pago)"
                            onClick={() => marcar(aluno.id, "presente")}
                          >
                            presente
                          </BotaoChamada>
                          <BotaoChamada
                            ativo={status === "falta"}
                            cor="var(--vencido)"
                            onClick={() => marcar(aluno.id, "falta")}
                          >
                            falta
                          </BotaoChamada>
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </Cartao>

        <Cartao
          titulo="Meus alunos"
          acessorio={
            <span className="etiqueta">
              {alunosDoProfessor(professor.id).length} no total
            </span>
          }
        >
          <ul className="max-h-[30rem] divide-y divide-line-soft overflow-y-auto">
            {alunosDoProfessor(professor.id).map((aluno) => (
              <li
                key={aluno.id}
                className="flex items-baseline justify-between gap-3 px-4 py-2.5"
              >
                <span className="truncate text-[0.875rem] text-ink">
                  {aluno.nome}
                </span>
                <span className="etiqueta shrink-0">
                  {aluno.instrumento} · {aluno.nivel}
                </span>
              </li>
            ))}
          </ul>
        </Cartao>
      </div>
    </>
  );
}

function BotaoChamada({
  children,
  ativo,
  cor,
  onClick,
}: {
  children: React.ReactNode;
  ativo: boolean;
  cor: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className="px-2.5 py-1 text-[0.75rem] font-medium transition-colors"
      style={{
        backgroundColor: ativo ? cor : "transparent",
        color: ativo ? "var(--contraste)" : "var(--ink-3)",
      }}
    >
      {children}
    </button>
  );
}
