import Link from "next/link";
import { Cabecalho, Cartao, FaixaDeMetricas, Metrica } from "@/components/ui/primitivos";
import { GradeDeOcupacao, type FaixaDaGrade } from "@/components/ui/graficos";
import { alunosDaTurma, alunosDoProfessor, PROFESSOR_DEMO } from "@/data/alunos";
import { HOJE, professorPorId, salaPorId, turmas } from "@/data/escola";
import { dataLonga, primeiroNome } from "@/lib/formato";

/*
  A semana do professor.

  Só as aulas dele — a agenda da escola inteira é problema da secretaria.
  O dia de hoje fica marcado, porque é a coluna que ele procura.
*/

const DIAS = [
  { id: "seg", nome: "segunda" },
  { id: "ter", nome: "terça" },
  { id: "qua", nome: "quarta" },
  { id: "qui", nome: "quinta" },
  { id: "sex", nome: "sexta" },
  { id: "sáb", nome: "sábado" },
] as const;

const DIA_DE_HOJE = "qua";

export function TelaAgendaProfessor() {
  const professor = professorPorId.get(PROFESSOR_DEMO)!;
  const minhas = turmas.filter((t) => t.professorId === professor.id);
  const deHoje = minhas.filter((t) => t.dia === DIA_DE_HOJE);
  const alunos = alunosDoProfessor(professor.id);

  /* A semana inteira dele numa grade. O `apoio` que dizia a data saiu;
     a coluna de hoje fica marcada em âmbar, que é o que ele procura. */
  const semana: FaixaDaGrade[] = DIAS.map((dia) => ({
    chave: dia.id,
    rotulo: dia.nome.slice(0, 3),
    blocos: minhas
      .filter((t) => t.dia === dia.id)
      .map((t) => ({
        chave: t.id,
        de: t.inicio,
        ate: t.fim,
        texto: t.instrumento,
        cor: dia.id === DIA_DE_HOJE ? "var(--amber)" : "var(--amber-dim)",
      })),
  }));

  return (
    <>
      <Cabecalho
        etiqueta="Agenda"
        titulo={`Sua semana, ${primeiroNome(professor.nome)}`}
      />

      <FaixaDeMetricas>
        <Metrica valor={String(deHoje.length)} rotulo="aulas hoje" icone="calendario" cor="var(--amber)" destaque />
        <Metrica valor={String(minhas.length)} rotulo="aulas na semana" icone="agenda" />
        <Metrica valor={`${minhas.length}h`} rotulo="em sala" icone="relogio" />
        <Metrica valor={String(alunos.length)} rotulo="alunos" icone="alunos" />
      </FaixaDeMetricas>

      <div className="mb-6">
        <Cartao
          titulo="Sua semana"
          acessorio={
            <span className="etiqueta">{capitalizar(dataLonga(HOJE))}</span>
          }
        >
          <div className="px-4 py-4">
            <GradeDeOcupacao faixas={semana} inicio="10:00" fim="20:00" />
          </div>
        </Cartao>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {DIAS.map((dia) => {
          const doDia = minhas.filter((t) => t.dia === dia.id);
          const ehHoje = dia.id === DIA_DE_HOJE;

          return (
            <Cartao
              key={dia.id}
              className={ehHoje ? "border-amber-dim" : undefined}
              titulo={dia.nome}
              acessorio={
                ehHoje ? (
                  <span className="etiqueta text-amber">hoje</span>
                ) : (
                  <span className="etiqueta">
                    {doDia.length === 0
                      ? "livre"
                      : `${doDia.length} ${doDia.length === 1 ? "aula" : "aulas"}`}
                  </span>
                )
              }
            >
              {doDia.length === 0 ? (
                <p className="px-4 py-6 text-center text-[0.8125rem] text-ink-3">
                  Sem aulas.
                </p>
              ) : (
                <ul className="divide-y divide-line-soft">
                  {doDia.map((t) => (
                    <li key={t.id} className="flex gap-3 px-4 py-3">
                      <span className="tabular w-12 shrink-0 font-[family-name:var(--font-mono)] text-[0.8125rem] text-amber">
                        {t.inicio}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[0.875rem] text-ink">
                          {t.nome}
                        </span>
                        <span className="etiqueta mt-0.5 block">
                          {salaPorId.get(t.salaId)?.nome} ·{" "}
                          {alunosDaTurma(t.id).length} alunos
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              {ehHoje && doDia.length > 0 && (
                <Link
                  href="/professor/chamada"
                  className="block border-t border-line-soft px-4 py-2.5 text-[0.8125rem] text-amber hover:text-amber-lift"
                >
                  Fazer a chamada
                </Link>
              )}
            </Cartao>
          );
        })}
      </div>
    </>
  );
}

function capitalizar(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
