import { Cabecalho, Cartao, Numero } from "@/components/ui/primitivos";
import { alunosDoProfessor } from "@/data/alunos";
import { professores, salaPorId, turmas } from "@/data/escola";
import { cobrancaPorAluno } from "@/data/financeiro";
import { dataCurta, dinheiroCurto, primeiroNome } from "@/lib/formato";

const DIAS = ["seg", "ter", "qua", "qui", "sex", "sáb"] as const;

const NOME_DO_DIA: Record<string, string> = {
  seg: "segunda",
  ter: "terça",
  qua: "quarta",
  qui: "quinta",
  sex: "sexta",
  sáb: "sábado",
};

export default function Professores() {
  return (
    <>
      <Cabecalho
        etiqueta="Professores"
        titulo={`${professores.length} professores`}
        apoio="Quem dá aula do quê, para quantos alunos, e quanto cada um movimenta por mês."
      />

      <div className="flex flex-col gap-6">
        {professores.map((professor) => {
          const meusAlunos = alunosDoProfessor(professor.id);
          const minhasTurmas = turmas.filter(
            (t) => t.professorId === professor.id,
          );
          const receita = meusAlunos.reduce((t, a) => t + a.mensalidade, 0);
          const horas = minhasTurmas.length; // toda turma tem uma hora

          const porDia = DIAS.map((dia) => ({
            dia,
            turmas: minhasTurmas.filter((t) => t.dia === dia),
          }));

          return (
            <Cartao
              key={professor.id}
              titulo={professor.nome}
              acessorio={
                <span className="etiqueta">
                  na escola desde {dataCurta(professor.desde)}
                </span>
              }
            >
              <div className="grid grid-cols-2 gap-px bg-line md:grid-cols-4">
                <div className="bg-surface px-4 py-4">
                  <Numero
                    valor={String(meusAlunos.length)}
                    rotulo="alunos"
                  />
                </div>
                <div className="bg-surface px-4 py-4">
                  <Numero
                    valor={String(minhasTurmas.length)}
                    rotulo="turmas"
                  />
                </div>
                <div className="bg-surface px-4 py-4">
                  <Numero valor={`${horas}h`} rotulo="por semana" />
                </div>
                <div className="bg-surface px-4 py-4">
                  <Numero
                    valor={dinheiroCurto(receita)}
                    rotulo="movimenta por mês"
                    cor="var(--amber)"
                  />
                </div>
              </div>

              <div className="border-t border-line px-4 py-3">
                <p className="etiqueta mb-2">Ensina</p>
                <div className="flex flex-wrap gap-1.5">
                  {professor.instrumentos.map((i) => (
                    <span
                      key={i}
                      className="rounded-sm border border-line bg-surface-2 px-2 py-0.5 text-[0.75rem] text-ink-2"
                    >
                      {i}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-line px-4 py-3">
                <p className="etiqueta mb-2.5">Grade da semana</p>
                <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
                  {porDia.map(({ dia, turmas: doDia }) => (
                    <div key={dia} className="min-w-0">
                      <p className="etiqueta mb-1.5">{NOME_DO_DIA[dia]}</p>
                      {doDia.length === 0 ? (
                        <p className="text-[0.8125rem] text-ink-3">livre</p>
                      ) : (
                        <ul className="flex flex-col gap-1">
                          {doDia.map((t) => (
                            <li
                              key={t.id}
                              className="rounded-sm border-l-2 border-amber bg-surface-2 px-2 py-1"
                            >
                              <span className="tabular block font-[family-name:var(--font-mono)] text-[0.75rem] text-amber">
                                {t.inicio}
                              </span>
                              <span className="block truncate text-[0.75rem] text-ink-2">
                                {t.instrumento}
                              </span>
                              <span className="block truncate text-[0.6875rem] text-ink-3">
                                {salaPorId.get(t.salaId)?.nome}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-line px-4 py-3">
                <p className="etiqueta mb-2">
                  Alunos de {primeiroNome(professor.nome)}
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                  {meusAlunos.map((a) => {
                    const c = cobrancaPorAluno.get(a.id);
                    return (
                      <span
                        key={a.id}
                        className="flex items-center gap-1.5 text-[0.8125rem] text-ink-2"
                      >
                        <span
                          aria-hidden
                          className="block size-1.5 rounded-full"
                          style={{
                            backgroundColor:
                              c?.status === "vencido"
                                ? "var(--vencido)"
                                : c?.status === "aguardando"
                                  ? "var(--aguardando)"
                                  : "var(--pago)",
                          }}
                        />
                        {a.nome}
                      </span>
                    );
                  })}
                </div>
              </div>
            </Cartao>
          );
        })}
      </div>
    </>
  );
}
