"use client";

import type { Cobranca } from "@/lib/tipos";
import { alunoPorId } from "@/data/alunos";
import { dataCurta, dinheiro } from "@/lib/formato";

/*
  A assinatura da plataforma.

  É a onda do logo, mas cada barra carrega um número: um aluno, a altura é a
  mensalidade, a cor é o estado da cobrança, e o eixo horizontal é o mês
  correndo da esquerda para a direita. A linha de hoje corta a onda — tudo o
  que ficou vermelho à esquerda dela é o que precisa de você.

  O motivo da marca vira instrumento de leitura. É a única liberdade visual
  grande da interface; o resto se comporta.
*/

const COR: Record<Cobranca["status"], string> = {
  pago: "var(--pago)",
  aguardando: "var(--aguardando)",
  vencido: "var(--vencido)",
};

export function OndaDoMes({
  cobrancas,
  selecionado,
  onSelecionar,
  diaDeHoje,
}: {
  cobrancas: Cobranca[];
  selecionado: string | null;
  onSelecionar: (alunoId: string | null) => void;
  diaDeHoje: number;
}) {
  const ordenadas = [...cobrancas].sort(
    (a, b) =>
      a.vencimento.localeCompare(b.vencimento) ||
      (alunoPorId.get(a.alunoId)?.nome ?? "").localeCompare(
        alunoPorId.get(b.alunoId)?.nome ?? "",
      ),
  );

  const valores = ordenadas.map((c) => c.valor);
  const min = Math.min(...valores);
  const max = Math.max(...valores);
  const alturaDe = (v: number) =>
    max === min ? 100 : 28 + 72 * ((v - min) / (max - min));

  // A linha de hoje cai na fronteira entre o último vencimento já passado
  // e o próximo a vencer.
  const jaVenceram = ordenadas.filter(
    (c) => Number(c.vencimento.split("-")[2]) < diaDeHoje,
  ).length;
  const posicaoHoje = (jaVenceram / ordenadas.length) * 100;

  const marcosDeDia = ordenadas.reduce<{ dia: string; indice: number }[]>(
    (acc, c, i) => {
      const dia = c.vencimento.split("-")[2];
      if (acc.at(-1)?.dia !== dia) acc.push({ dia, indice: i });
      return acc;
    },
    [],
  );

  return (
    <div className="rounded-sm border border-line bg-surface px-4 pt-4 pb-3">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="etiqueta">O mês, aluno por aluno</h2>
        <p className="text-[0.75rem] text-ink-3">
          altura: mensalidade · cor: situação · eixo: vencimento
        </p>
      </div>

      <div className="relative pt-5">
        <div
          className="flex h-24 items-end gap-px"
          onMouseLeave={() => onSelecionar(null)}
        >
          {ordenadas.map((c) => {
            const aluno = alunoPorId.get(c.alunoId)!;
            const ativo = selecionado === c.alunoId;
            const apagado = selecionado !== null && !ativo;

            return (
              <button
                key={c.id}
                type="button"
                onMouseEnter={() => onSelecionar(c.alunoId)}
                onFocus={() => onSelecionar(c.alunoId)}
                onClick={() => onSelecionar(ativo ? null : c.alunoId)}
                title={`${aluno.nome} — ${dinheiro(c.valor)} — ${c.status} — vence ${dataCurta(c.vencimento)}`}
                aria-label={`${aluno.nome}, ${dinheiro(c.valor)}, ${c.status}, vence ${dataCurta(c.vencimento)}`}
                className="group relative flex-1 self-end transition-opacity"
                style={{ opacity: apagado ? 0.28 : 1 }}
              >
                <span
                  className="block w-full transition-[height]"
                  style={{
                    height: `${alturaDe(c.valor)}px`,
                    backgroundColor: COR[c.status],
                  }}
                />
              </button>
            );
          })}
        </div>

        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 border-l border-dashed border-ink-3"
          style={{ left: `${posicaoHoje}%` }}
        >
          <span className="etiqueta absolute top-0 left-1.5 whitespace-nowrap leading-none text-amber">
            hoje
          </span>
        </div>
      </div>

      <div className="relative mt-1.5 h-4">
        {marcosDeDia.map((m) => (
          <span
            key={m.dia}
            className="tabular absolute font-[family-name:var(--font-mono)] text-[0.6875rem] text-ink-3"
            style={{ left: `${(m.indice / ordenadas.length) * 100}%` }}
          >
            {m.dia}
          </span>
        ))}
      </div>

      <Legenda />
    </div>
  );
}

function Legenda() {
  const itens = [
    { rotulo: "pago", cor: "var(--pago)" },
    { rotulo: "aguardando", cor: "var(--aguardando)" },
    { rotulo: "vencido", cor: "var(--vencido)" },
  ];

  return (
    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 border-t border-line-soft pt-2.5">
      {itens.map((i) => (
        <span key={i.rotulo} className="etiqueta flex items-center gap-1.5">
          <span
            aria-hidden
            className="block h-2.5 w-1"
            style={{ backgroundColor: i.cor }}
          />
          {i.rotulo}
        </span>
      ))}
    </div>
  );
}
