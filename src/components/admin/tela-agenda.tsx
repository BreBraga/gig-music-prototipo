"use client";

import { useMemo, useState } from "react";
import { Botao, Cabecalho, Cartao } from "@/components/ui/primitivos";
import { GradeDeOcupacao, type FaixaDaGrade } from "@/components/ui/graficos";
import { alunosDaTurma } from "@/data/alunos";
import {
  professorPorId,
  professores,
  salaPorId,
  salas,
  turmas as turmasBase,
} from "@/data/escola";
import type { DiaSemana, Turma } from "@/lib/tipos";
import { useFiltro } from "@/lib/use-filtro";
import { primeiroNome } from "@/lib/formato";

/*
  Agenda central da escola.

  A promessa da proposta é "detecção de conflito de sala e de horário". Ela é
  cumprida antes do clique: o formulário diz o que está ocupado enquanto você
  escolhe, e não depois de tentar salvar.
*/

const DIAS: { id: DiaSemana; nome: string; curto: string }[] = [
  { id: "seg", nome: "segunda", curto: "seg" },
  { id: "ter", nome: "terça", curto: "ter" },
  { id: "qua", nome: "quarta", curto: "qua" },
  { id: "qui", nome: "quinta", curto: "qui" },
  { id: "sex", nome: "sexta", curto: "sex" },
  { id: "sáb", nome: "sábado", curto: "sáb" },
];

const HORARIOS = [
  "10:00",
  "11:00",
  "12:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
];

const COR_DO_PROFESSOR: Record<string, string> = {
  "prof-rafael": "var(--amber)",
  "prof-juliana": "var(--pago)",
  "prof-marcos": "var(--vencido)",
};

function proximaHora(hora: string) {
  const h = Number(hora.split(":")[0]) + 1;
  return `${String(h).padStart(2, "0")}:00`;
}

export function TelaAgenda() {
  const [novas, setNovas] = useState<Turma[]>([]);
  const [agendando, setAgendando] = useState(false);

  const turmas = useMemo(() => [...turmasBase, ...novas], [novas]);

  const { valor, definir } = useFiltro();

  /* Terceiro filtro de enum da tela — os outros dois (situação, status)
     já validam contra a lista antes de confiar no valor. `?dia=` digitado
     à mão (vazio, ou "banana") sem essa guarda cai direto na grade e
     desenha três faixas vazias: um gráfico que parece quebrado, em vez de
     um filtro que parece neutro. */
  const diaNaUrl = valor("dia", "qua");
  const diaValidado: DiaSemana = DIAS.some((d) => d.id === diaNaUrl)
    ? (diaNaUrl as DiaSemana)
    : "qua";

  /* O painel manda para cá com "?turma=<id>" a partir de "Aulas de hoje".
     Ninguém mais lia esse parâmetro — a agenda só enxergava "?dia=", e o
     clique caía numa agenda sem filtro nenhum. Quando a turma existe, o
     dia dela é mais específico que "?dia=" e vence. */
  const turmaIdNaUrl = valor("turma", "");
  const turmaDestacada = turmaIdNaUrl
    ? turmas.find((t) => t.id === turmaIdNaUrl)
    : undefined;

  const diaVisivel: DiaSemana = turmaDestacada?.dia ?? diaValidado;

  /* Trocar de dia pela própria faixa é uma intenção mais recente do que o
     "?turma=" que trouxe a pessoa até aqui — sem soltar esse parâmetro, o
     dia da turma venceria de novo no próximo clique e a faixa pareceria
     travada numa aba só. */
  function selecionarDia(d: DiaSemana) {
    if (turmaIdNaUrl) definir("turma", "", "");
    definir("dia", d, "qua");
  }

  /* A promessa de "não deixa marcar duas aulas na mesma sala" fica mais
     clara vendo as três salas lado a lado do que lendo a frase. */
  const ocupacao: FaixaDaGrade[] = useMemo(
    () =>
      salas.map((sala) => ({
        chave: sala.id,
        rotulo: sala.nome,
        blocos: turmas
          .filter((t) => t.salaId === sala.id && t.dia === diaVisivel)
          .map((t) => ({
            chave: t.id,
            de: t.inicio,
            ate: t.fim,
            texto: t.instrumento,
            cor: COR_DO_PROFESSOR[t.professorId] ?? "var(--ink-3)",
            destaque: t.id === turmaDestacada?.id,
          })),
      })),
    [turmas, diaVisivel, turmaDestacada],
  );

  return (
    <>
      <Cabecalho
        etiqueta="Agenda"
        titulo="A semana inteira da escola"
        acao={
          <Botao
            variante="principal"
            onClick={() => setAgendando((a) => !a)}
          >
            {agendando ? "Fechar" : "Agendar aula"}
          </Botao>
        }
      />

      {agendando && (
        <div className="mb-6">
          <FormularioDeAgendamento
            turmas={turmas}
            onAgendar={(turma) => {
              setNovas((n) => [...n, turma]);
              setAgendando(false);
            }}
          />
        </div>
      )}

      <div className="mb-6">
        <Cartao
          titulo="Ocupação das salas"
          acessorio={
            <div className="flex flex-wrap gap-1">
              {DIAS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => selecionarDia(d.id)}
                  aria-pressed={diaVisivel === d.id}
                  className={`rounded-selo px-2 py-1 text-[0.75rem] font-medium transition-colors ${
                    diaVisivel === d.id
                      ? "bg-surface-3 text-ink"
                      : "text-ink-3 hover:text-ink-2"
                  }`}
                >
                  {d.curto}
                </button>
              ))}
            </div>
          }
        >
          <div className="px-4 py-4">
            <GradeDeOcupacao faixas={ocupacao} inicio="10:00" fim="20:00" />
          </div>
        </Cartao>
      </div>

      <Cartao
        titulo="Grade da semana"
        acessorio={
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            {professores.map((p) => (
              <span
                key={p.id}
                className="etiqueta flex items-center gap-1.5"
              >
                <span
                  aria-hidden
                  className="block h-2.5 w-1"
                  style={{ backgroundColor: COR_DO_PROFESSOR[p.id] }}
                />
                {primeiroNome(p.nome)}
              </span>
            ))}
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[52rem] border-collapse">
            <thead>
              <tr>
                <th className="etiqueta w-16 border-b border-line px-3 py-2.5 text-left font-semibold">
                  hora
                </th>
                {DIAS.map((d) => (
                  <th
                    key={d.id}
                    className="etiqueta border-b border-l border-line px-3 py-2.5 text-left font-semibold"
                  >
                    {d.nome}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {HORARIOS.map((hora) => (
                <tr key={hora}>
                  <th className="tabular border-b border-line-soft px-3 py-1.5 text-left align-top font-[family-name:var(--font-mono)] text-[0.75rem] font-normal text-ink-3">
                    {hora}
                  </th>
                  {DIAS.map((dia) => {
                    const noSlot = turmas.filter(
                      (t) => t.dia === dia.id && t.inicio === hora,
                    );
                    return (
                      <td
                        key={dia.id}
                        className="border-b border-l border-line-soft px-1.5 py-1.5 align-top"
                      >
                        <div className="flex flex-col gap-1">
                          {noSlot.map((t) => {
                            const sala = salaPorId.get(t.salaId);
                            const prof = professorPorId.get(t.professorId);
                            const qtd = alunosDaTurma(t.id).length;
                            return (
                              <div
                                key={t.id}
                                className="rounded-controle bg-surface-2 px-2 py-1.5"
                                style={{
                                  borderLeft: `2px solid ${COR_DO_PROFESSOR[t.professorId] ?? "var(--ink-3)"}`,
                                }}
                              >
                                <p className="truncate text-[0.75rem] font-medium text-ink">
                                  {t.instrumento}
                                </p>
                                <p className="truncate text-[0.6875rem] text-ink-3">
                                  {sala?.nome} · {prof && primeiroNome(prof.nome)}
                                  {qtd > 0 && ` · ${qtd}`}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Cartao>
    </>
  );
}

/* ---------- agendamento com checagem ao vivo ---------- */

function FormularioDeAgendamento({
  turmas,
  onAgendar,
}: {
  turmas: Turma[];
  onAgendar: (turma: Turma) => void;
}) {
  const [professorId, setProfessorId] = useState(professores[0].id);
  const [instrumento, setInstrumento] = useState(
    professores[0].instrumentos[0],
  );
  const [salaId, setSalaId] = useState(salas[0].id);
  const [dia, setDia] = useState<DiaSemana>("seg");
  const [hora, setHora] = useState("14:00");

  const professor = professorPorId.get(professorId)!;

  const conflitos = useMemo(() => {
    const lista: string[] = [];

    const salaOcupada = turmas.find(
      (t) => t.dia === dia && t.inicio === hora && t.salaId === salaId,
    );
    if (salaOcupada) {
      const p = professorPorId.get(salaOcupada.professorId);
      lista.push(
        `${salaPorId.get(salaId)?.nome} já tem ${salaOcupada.instrumento} com ${p && primeiroNome(p.nome)} nesse horário.`,
      );
    }

    const professorOcupado = turmas.find(
      (t) => t.dia === dia && t.inicio === hora && t.professorId === professorId,
    );
    if (professorOcupado) {
      lista.push(
        `${primeiroNome(professor.nome)} já dá ${professorOcupado.instrumento} em ${salaPorId.get(professorOcupado.salaId)?.nome} nesse horário.`,
      );
    }

    if (!professor.instrumentos.includes(instrumento)) {
      lista.push(
        `${primeiroNome(professor.nome)} não ensina ${instrumento}.`,
      );
    }

    return lista;
  }, [turmas, dia, hora, salaId, professorId, instrumento, professor]);

  const livre = conflitos.length === 0;

  function agendar() {
    if (!livre) return;
    onAgendar({
      id: `nova-${dia}-${hora}-${salaId}`,
      nome: `${instrumento} · Iniciante`,
      instrumento,
      professorId,
      salaId,
      dia,
      inicio: hora,
      fim: proximaHora(hora),
    });
  }

  return (
    <Cartao titulo="Agendar aula">
      <div className="grid gap-4 px-4 py-4 sm:grid-cols-2 lg:grid-cols-5">
        <Campo rotulo="Professor">
          <select
            value={professorId}
            onChange={(e) => {
              const id = e.target.value;
              setProfessorId(id);
              const p = professorPorId.get(id)!;
              if (!p.instrumentos.includes(instrumento)) {
                setInstrumento(p.instrumentos[0]);
              }
            }}
            className={estiloCampo}
          >
            {professores.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
              </option>
            ))}
          </select>
        </Campo>

        <Campo rotulo="Instrumento">
          <select
            value={instrumento}
            onChange={(e) =>
              setInstrumento(e.target.value as typeof instrumento)
            }
            className={estiloCampo}
          >
            {professor.instrumentos.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
        </Campo>

        <Campo rotulo="Sala">
          <select
            value={salaId}
            onChange={(e) => setSalaId(e.target.value)}
            className={estiloCampo}
          >
            {salas.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nome}
              </option>
            ))}
          </select>
        </Campo>

        <Campo rotulo="Dia">
          <select
            value={dia}
            onChange={(e) => setDia(e.target.value as DiaSemana)}
            className={estiloCampo}
          >
            {DIAS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.nome}
              </option>
            ))}
          </select>
        </Campo>

        <Campo rotulo="Horário">
          <select
            value={hora}
            onChange={(e) => setHora(e.target.value)}
            className={estiloCampo}
          >
            {HORARIOS.map((h) => (
              <option key={h} value={h}>
                {h} às {proximaHora(h)}
              </option>
            ))}
          </select>
        </Campo>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-soft px-4 py-3">
        {livre ? (
          <p className="flex items-center gap-2 text-[0.8125rem] text-pago">
            <span
              aria-hidden
              className="block size-1.5 rounded-full bg-pago"
            />
            Sala e professor livres nesse horário.
          </p>
        ) : (
          <ul className="flex flex-col gap-1">
            {conflitos.map((c) => (
              <li
                key={c}
                className="flex items-start gap-2 text-[0.8125rem] text-vencido"
              >
                <span aria-hidden className="mt-1.5 block size-1.5 shrink-0 rounded-full bg-vencido" />
                {c}
              </li>
            ))}
          </ul>
        )}

        <Botao variante="principal" onClick={agendar} disabled={!livre}>
          {livre ? "Agendar" : "Horário ocupado"}
        </Botao>
      </div>
    </Cartao>
  );
}

const estiloCampo =
  "rounded-controle border border-line bg-surface-2 px-2.5 py-1.5 text-[0.875rem] text-ink";

function Campo({
  rotulo,
  children,
}: {
  rotulo: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="etiqueta">{rotulo}</span>
      {children}
    </label>
  );
}
