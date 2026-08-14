"use client";

import { useState } from "react";
import { Cartao } from "@/components/ui/primitivos";
import { Onda } from "@/components/chrome/onda";
import { alunoPorId } from "@/data/alunos";
import { faltasDeHoje, horariosLivres } from "@/data/aulas";
import { professorPorId, turmaPorId } from "@/data/escola";
import { dataCurta, primeiroNome } from "@/lib/formato";

/*
  A reposição, do jeito que a proposta promete: o sistema mostra os horários
  realmente livres daquele professor, e o agendamento acontece em dois
  cliques — sem checar agenda, sem negociar no WhatsApp.

  Estado em memória. O protótipo não persiste nada.
*/

export function PainelDeReposicoes() {
  const [agendadas, setAgendadas] = useState<Record<string, string>>({});
  const [aberta, setAberta] = useState<string | null>(null);

  const pendentes = faltasDeHoje.filter((f) => !agendadas[f.alunoId]);

  return (
    <Cartao
      titulo="Faltas de hoje"
      acessorio={
        <span className="etiqueta">
          {pendentes.length} a repor
        </span>
      }
    >
      {faltasDeHoje.length === 0 ? (
        <Vazio />
      ) : (
        <ul className="divide-y divide-line-soft">
          {faltasDeHoje.map((falta) => {
            const aluno = alunoPorId.get(falta.alunoId)!;
            const turma = turmaPorId.get(falta.turmaId)!;
            const professor = professorPorId.get(turma.professorId)!;
            const livres = horariosLivres[professor.id] ?? [];
            const marcada = agendadas[aluno.id];
            const expandida = aberta === aluno.id;

            return (
              <li key={aluno.id} className="px-4 py-3">
                <div className="flex items-baseline justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[0.875rem] text-ink">
                      {aluno.nome}
                    </p>
                    <p className="etiqueta mt-0.5">
                      {turma.nome} · {primeiroNome(professor.nome)}
                    </p>
                  </div>

                  {marcada ? (
                    <span className="tabular shrink-0 font-[family-name:var(--font-mono)] text-[0.75rem] text-pago">
                      {marcada}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setAberta(expandida ? null : aluno.id)}
                      aria-expanded={expandida}
                      className="shrink-0 rounded-controle border border-line bg-surface-2 px-2 py-1 text-[0.75rem] font-medium text-ink-2 transition-colors hover:border-amber hover:text-amber"
                    >
                      {expandida ? "fechar" : "repor"}
                    </button>
                  )}
                </div>

                {expandida && !marcada && (
                  <div className="mt-3 rounded-controle border border-line-soft bg-surface-2 p-3">
                    <p className="etiqueta mb-2.5">
                      Livre na agenda de {primeiroNome(professor.nome)}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {livres.map((h) => {
                        const rotulo = `${dataCurta(h.data)} · ${h.hora}`;
                        return (
                          <button
                            key={rotulo}
                            type="button"
                            onClick={() => {
                              setAgendadas((a) => ({
                                ...a,
                                [aluno.id]: rotulo,
                              }));
                              setAberta(null);
                            }}
                            className="tabular rounded-controle border border-line bg-surface px-2 py-1 font-[family-name:var(--font-mono)] text-[0.75rem] text-ink-2 transition-colors hover:border-amber hover:text-amber"
                          >
                            {rotulo}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Cartao>
  );
}

function Vazio() {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-8 text-center">
      <Onda largura="3rem" altura={12} opacidade={0.5} />
      <p className="text-[0.875rem] text-ink-3">
        Ninguém faltou hoje. Nada a repor.
      </p>
    </div>
  );
}
