"use client";

import { Icone } from "@/components/ui/icones";

/*
  A barra de busca e filtro, uma só para todas as listas.

  Nasceu dentro de `tela-alunos`, que era a única tela com filtro. Saiu
  de lá quando as outras cinco listas passaram a precisar do mesmo.
*/

export interface OpcaoDeFiltro {
  chave: string;
  rotulo: string;
  valor: string;
  itens: { valor: string; rotulo: string }[];
  onMudar: (valor: string) => void;
}

export function BarraDeFiltro({
  busca,
  opcoes,
}: {
  busca?: { valor: string; onMudar: (v: string) => void; rotulo: string };
  opcoes: OpcaoDeFiltro[];
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {busca && (
        <label className="relative flex items-center">
          <span className="pointer-events-none absolute left-2.5 text-ink-3">
            <Icone nome="busca" tamanho={14} />
          </span>
          <input
            type="search"
            value={busca.valor}
            onChange={(e) => busca.onMudar(e.target.value)}
            placeholder={busca.rotulo}
            aria-label={busca.rotulo}
            className="w-44 rounded-controle border border-line bg-surface-2 py-1.5 pr-2.5 pl-8 text-[0.8125rem] text-ink placeholder:text-ink-3"
          />
        </label>
      )}

      {opcoes.map((o) => (
        <select
          key={o.chave}
          value={o.valor}
          onChange={(e) => o.onMudar(e.target.value)}
          aria-label={o.rotulo}
          className="rounded-controle border border-line bg-surface-2 px-2.5 py-1.5 text-[0.8125rem] text-ink-2"
        >
          {o.itens.map((i) => (
            <option key={i.valor} value={i.valor}>
              {i.rotulo}
            </option>
          ))}
        </select>
      ))}
    </div>
  );
}
