import Link from "next/link";
import { Cabecalho, Cartao, Metrica } from "@/components/ui/primitivos";
import { Barras, type ItemDeBarra } from "@/components/ui/graficos";
import { alunosDoProfessor } from "@/data/alunos";
import { professores, turmas } from "@/data/escola";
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

          /* Carga semanal: uma barra por dia, contra o dia mais cheio
             deste professor. Diz de relance onde ele está apertado. */
          const maiorDoDia = Math.max(1, ...porDia.map((d) => d.turmas.length));
          const carga: ItemDeBarra[] = porDia.map(({ dia, turmas: doDia }) => ({
            rotulo: NOME_DO_DIA[dia],
            fracao: doDia.length / maiorDoDia,
            cor: doDia.length ? "var(--amber)" : "var(--surface-3)",
            valor: doDia.length ? `${doDia.length}h` : "livre",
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
              <div className="grid grid-cols-2 gap-2.5 px-4 py-4 md:grid-cols-4">
                <Metrica valor={String(meusAlunos.length)} rotulo="alunos" icone="alunos" />
                <Metrica valor={String(minhasTurmas.length)} rotulo="turmas" icone="agenda" />
                <Metrica valor={`${horas}h`} rotulo="por semana" icone="relogio" />
                <Metrica
                  valor={dinheiroCurto(receita)}
                  rotulo="movimenta por mês"
                  icone="dinheiro"
                  cor="var(--amber)"
                />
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
                <p className="etiqueta mb-3">Carga da semana</p>
                <Barras itens={carga} />
              </div>

              <div className="border-t border-line px-4 py-3">
                <p className="etiqueta mb-2">
                  Alunos de {primeiroNome(professor.nome)}
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                  {meusAlunos.map((a) => {
                    const c = cobrancaPorAluno.get(a.id);
                    return (
                      <Link
                        key={a.id}
                        href={`/admin/alunos?q=${encodeURIComponent(a.nome)}`}
                        className="flex items-center gap-1.5 text-[0.8125rem] text-ink-2 hover:text-amber"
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
                      </Link>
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
