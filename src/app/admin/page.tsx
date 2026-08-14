import Link from "next/link";
import { Cabecalho, Cartao, FaixaDeMetricas, Metrica, SeloPresenca } from "@/components/ui/primitivos";
import { LinhaDoTempo, type BlocoDeTempo } from "@/components/ui/graficos";
import { PainelDeReposicoes } from "@/components/admin/painel-de-reposicoes";
import { alunoPorId, alunosDaTurma } from "@/data/alunos";
import { aulasDeHoje, faltasDeHoje, turmasDeHoje } from "@/data/aulas";
import { cobrancas, resumoFinanceiro } from "@/data/financeiro";
import {
  COMPETENCIA,
  HOJE,
  professorPorId,
  salaPorId,
  turmaPorId,
} from "@/data/escola";
import {
  capitalizar,
  competenciaLonga,
  dataCurta,
  dataLonga,
  diasEntre,
  dinheiroCurto,
} from "@/lib/formato";

export default function PainelDoDia() {
  const resumo = resumoFinanceiro();
  const vencidas = cobrancas
    .filter((c) => c.status === "vencido")
    .sort((a, b) => a.vencimento.localeCompare(b.vencimento));

  const totalAlunosHoje = turmasDeHoje.reduce(
    (t, turma) => t + alunosDaTurma(turma.id).length,
    0,
  );

  /* O dia numa faixa só: a hora de cada aula vira posição, e a falta
     pinta o bloco de vermelho. Substitui a frase que dizia que aqui
     estava "tudo num lugar só". */
  const blocosDoDia: BlocoDeTempo[] = aulasDeHoje.map((aula) => {
    const turma = turmaPorId.get(aula.turmaId)!;
    const faltas = aula.presencas.filter((p) => p.status === "falta").length;
    return {
      chave: aula.id,
      de: aula.inicio,
      ate: aula.fim,
      cor: faltas ? "var(--vencido)" : "var(--amber)",
      titulo: `${turma.nome} · ${aula.inicio} às ${aula.fim}${
        faltas ? ` · ${faltas} falta${faltas > 1 ? "s" : ""}` : ""
      }`,
    };
  });

  const abre = turmasDeHoje[0]?.inicio ?? "14:00";
  const fecha = turmasDeHoje.at(-1)?.fim ?? "20:00";

  return (
    <>
      <Cabecalho
        etiqueta="Painel"
        titulo={capitalizar(dataLonga(HOJE))}
      />

      <FaixaDeMetricas>
        <Metrica
          valor={String(turmasDeHoje.length)}
          rotulo="aulas hoje"
          icone="calendario"
        />
        <Metrica
          valor={String(totalAlunosHoje)}
          rotulo="alunos esperados"
          icone="alunos"
        />
        <Metrica
          valor={String(faltasDeHoje.length)}
          rotulo="faltas a repor"
          icone="alerta"
          cor={faltasDeHoje.length ? "var(--vencido)" : undefined}
        />
        <Metrica
          valor={dinheiroCurto(resumo.vencido)}
          rotulo={`vencido · ${resumo.qtdVencido} alunos`}
          icone="dinheiro"
          cor={resumo.vencido ? "var(--vencido)" : undefined}
          href="/admin/financeiro?status=vencido"
        />
      </FaixaDeMetricas>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Cartao
          className="self-start"
          titulo="Aulas de hoje"
          acessorio={
            <span className="etiqueta">
              {turmasDeHoje[0]?.inicio} às {turmasDeHoje.at(-1)?.fim}
            </span>
          }
        >
          <div className="border-b border-line-soft px-4 pt-3">
            <LinhaDoTempo
              blocos={blocosDoDia}
              inicio={abre}
              fim={fecha}
            />
          </div>
          <ul className="divide-y divide-line-soft">
            {aulasDeHoje.map((aula) => {
              const turma = turmaPorId.get(aula.turmaId)!;
              const professor = professorPorId.get(turma.professorId)!;
              const sala = salaPorId.get(turma.salaId)!;
              const faltas = aula.presencas.filter((p) => p.status === "falta");
              const reposicoes = aula.presencas.filter(
                (p) => p.status === "reposicao",
              );

              return (
                <li
                  key={aula.id}
                  className="relative transition-colors hover:bg-surface-2"
                >
                  {/* Cobre a linha inteira — o alvo de clique original.
                      O nome do professor abaixo reabre passagem com
                      `pointer-events-auto`, que é a única forma de linkar
                      ele também sem aninhar um <a> dentro doutro. */}
                  <Link
                    href={`/admin/agenda?turma=${turma.id}`}
                    aria-label={`${turma.nome}, ${aula.inicio}, com ${professor.nome} em ${sala.nome}`}
                    className="absolute inset-0"
                  />
                  <div className="pointer-events-none flex gap-4 px-4 py-3.5">
                    <span className="tabular w-14 shrink-0 pt-0.5 font-[family-name:var(--font-mono)] text-[0.8125rem] text-amber">
                      {aula.inicio}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[0.9375rem] font-medium text-ink">
                        {turma.nome}
                      </p>
                      <p className="mt-0.5 text-[0.8125rem] text-ink-3">
                        <Link
                          href={`/admin/professores#${professor.id}`}
                          className="pointer-events-auto relative hover:text-amber hover:underline"
                        >
                          {professor.nome}
                        </Link>{" "}
                        · {sala.nome} · {alunosDaTurma(turma.id).length} alunos
                      </p>
                      {(faltas.length > 0 || reposicoes.length > 0) && (
                        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1.5">
                          {faltas.map((f) => (
                            <span
                              key={f.alunoId}
                              className="flex items-center gap-1.5 text-[0.8125rem] text-ink-2"
                            >
                              <SeloPresenca status="falta" />
                              {alunoPorId.get(f.alunoId)?.nome}
                            </span>
                          ))}
                          {reposicoes.map((r) => (
                            <span
                              key={r.alunoId}
                              className="flex items-center gap-1.5 text-[0.8125rem] text-ink-2"
                            >
                              <SeloPresenca status="reposicao" />
                              {alunoPorId.get(r.alunoId)?.nome}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </Cartao>

        <div className="flex flex-col gap-6">
          <PainelDeReposicoes />

          <Cartao
            titulo={`Vencido · ${competenciaLonga(COMPETENCIA)}`}
            acessorio={
              <Link
                href="/admin/financeiro"
                className="text-[0.75rem] font-medium text-amber hover:text-amber-lift"
              >
                ver financeiro
              </Link>
            }
          >
            <ul className="divide-y divide-line-soft">
              {vencidas.slice(0, 6).map((c) => {
                const aluno = alunoPorId.get(c.alunoId)!;
                const atraso = -diasEntre(HOJE, c.vencimento);
                return (
                  <li key={c.id}>
                    {/* A tela de destino se posiciona sozinha (ver o efeito em
                        tela-financeiro.tsx); sem scroll={false} a rolagem
                        automática do Next disputa com ela e vence. */}
                    <Link
                      href={`/admin/financeiro?status=vencido#${c.alunoId}`}
                      scroll={false}
                      className="flex items-baseline justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-surface-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[0.875rem] text-ink">
                          {aluno.nome}
                        </p>
                        <p className="etiqueta mt-0.5">
                          venceu {dataCurta(c.vencimento)} · {atraso}d
                        </p>
                      </div>
                      <span className="tabular shrink-0 font-[family-name:var(--font-mono)] text-[0.8125rem] text-vencido">
                        {dinheiroCurto(c.valor)}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            {vencidas.length > 6 && (
              <p className="etiqueta border-t border-line-soft px-4 py-2.5">
                e mais {vencidas.length - 6} alunos
              </p>
            )}
          </Cartao>
        </div>
      </div>
    </>
  );
}
