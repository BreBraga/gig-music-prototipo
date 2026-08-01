"use client";

import { useState } from "react";
import {
  Botao,
  Cabecalho,
  Cartao,
  Numero,
  SeloPresenca,
} from "@/components/ui/primitivos";
import { contextoDoAluno, PROXIMAS_AULAS } from "./contexto";
import { presencaDoAluno, resumoDePresenca } from "@/data/historico";
import { dataCurta, dataLonga, primeiroNome } from "@/lib/formato";

/*
  Presença e falta.

  Avisar a falta pelo portal é o que tira a conversa do WhatsApp pessoal do
  Carlos. O aviso vai para a escola e para o professor ao mesmo tempo, e a
  reposição nasce dali.
*/

export function TelaPresenca() {
  const { professor, sala } = contextoDoAluno();
  const [avisadas, setAvisadas] = useState<string[]>([]);

  const resumo = resumoDePresenca();

  return (
    <>
      <Cabecalho
        etiqueta="Presença"
        titulo="Suas aulas e faltas"
        apoio="Avise a falta por aqui. A escola e o professor são notificados na hora, e a reposição é agendada nos horários realmente livres."
      />

      <div className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-line bg-line md:grid-cols-4">
        <div className="bg-surface px-4 py-4">
          <Numero
            valor={`${resumo.frequencia}%`}
            rotulo="de frequência"
            cor="var(--pago)"
            destaque
          />
        </div>
        <div className="bg-surface px-4 py-4">
          <Numero valor={String(resumo.presentes)} rotulo="aulas assistidas" />
        </div>
        <div className="bg-surface px-4 py-4">
          <Numero
            valor={String(resumo.faltas)}
            rotulo="faltas"
            cor={resumo.faltas ? "var(--vencido)" : undefined}
          />
        </div>
        <div className="bg-surface px-4 py-4">
          <Numero
            valor={String(resumo.reposicoes)}
            rotulo="reposições feitas"
            cor="var(--amber)"
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <Cartao className="self-start" titulo="Avisar falta">
          <ul className="divide-y divide-line-soft">
            {PROXIMAS_AULAS.map((aula) => {
              const avisada = avisadas.includes(aula.data);
              return (
                <li
                  key={aula.data}
                  className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-[0.875rem] text-ink">
                      {capitalizar(dataLonga(aula.data))}
                      {aula.hoje && (
                        <span className="etiqueta ml-2 text-amber">hoje</span>
                      )}
                    </p>
                    <p className="etiqueta mt-0.5">
                      {aula.hora} · {sala.nome} · {primeiroNome(professor.nome)}
                    </p>
                  </div>
                  {avisada ? (
                    <span className="etiqueta shrink-0 text-amber">
                      falta avisada
                    </span>
                  ) : (
                    <Botao
                      onClick={() => setAvisadas((a) => [...a, aula.data])}
                    >
                      Não vou poder ir
                    </Botao>
                  )}
                </li>
              );
            })}
          </ul>
          {avisadas.length > 0 && (
            <p className="border-t border-line-soft px-4 py-3 text-[0.8125rem] text-ink-2">
              A escola e {primeiroNome(professor.nome)} foram avisados. Você
              receberá os horários livres para escolher a reposição.
            </p>
          )}
        </Cartao>

        <Cartao
          titulo="Seu histórico"
          acessorio={
            <span className="etiqueta">{resumo.total} aulas registradas</span>
          }
        >
          <ul className="divide-y divide-line-soft">
            {presencaDoAluno.map((r) => (
              <li
                key={`${r.data}-${r.status}`}
                className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-4 py-2.5"
              >
                <span className="flex min-w-0 items-baseline gap-3">
                  <span className="tabular shrink-0 font-[family-name:var(--font-mono)] text-[0.8125rem] text-ink-2">
                    {dataCurta(r.data)}
                  </span>
                  <span className="truncate text-[0.8125rem] text-ink-3">
                    {r.observacao ??
                      (r.reposicaoEm
                        ? `reposta em ${dataCurta(r.reposicaoEm)}`
                        : "")}
                  </span>
                </span>
                <SeloPresenca status={r.status} />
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
