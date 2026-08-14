"use client";

import { useEffect, useRef, useState } from "react";
import { Icone } from "@/components/ui/icones";

/*
  A barra de busca e filtro, uma só para todas as listas.

  Nasceu dentro de `tela-alunos`, que era a única tela com filtro. Saiu
  de lá quando a busca de vídeos passou a precisar do mesmo.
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
  busca?: {
    valor: string;
    onMudar: (v: string) => void;
    rotulo: string;
    dica?: string;
  };
  opcoes: OpcaoDeFiltro[];
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {busca && <CampoDeBusca busca={busca} />}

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

/*
  A URL é quem manda no valor da busca, mas o input não pode ficar
  controlado por ela direto: cada tecla dispara `router.replace`, e entre
  o clique e a URL confirmar o novo valor o React ainda enxerga o texto
  antigo — no reflow seguinte ele reimpõe esse texto velho no campo e
  engole a letra que acabou de ser digitada. O espelho local resolve
  isso escrevendo na tela na hora, sem esperar a navegação.

  A volta da URL não chega sempre na ordem em que foi pedida — duas
  teclas digitadas em sequência podem disparar duas navegações que
  respondem fora de ordem, e a mais antiga chegando por último não pode
  apagar letra nenhuma. Por isso o que decide se um `busca.valor` é eco
  ou novidade não é só "é o último que mandei", e sim "eu mandei esse
  valor em algum momento desta digitação" — só um valor que este campo
  nunca pediu (um link chegando com `?q=…`, por exemplo) conta como
  mudança de fora e reseta o rastro.
*/
function CampoDeBusca({
  busca,
}: {
  busca: { valor: string; onMudar: (v: string) => void; rotulo: string; dica?: string };
}) {
  const [texto, setTexto] = useState(busca.valor);
  const enviados = useRef(new Set([busca.valor]));

  useEffect(() => {
    if (!enviados.current.has(busca.valor)) {
      enviados.current = new Set([busca.valor]);
      setTexto(busca.valor);
    }
  }, [busca.valor]);

  function mudar(v: string) {
    setTexto(v);
    enviados.current.add(v);
    busca.onMudar(v);
  }

  return (
    <label className="relative flex items-center">
      <span className="pointer-events-none absolute left-2.5 text-ink-3">
        <Icone nome="busca" tamanho={14} />
      </span>
      <input
        type="search"
        value={texto}
        onChange={(e) => mudar(e.target.value)}
        placeholder={busca.dica ?? busca.rotulo}
        aria-label={busca.rotulo}
        className="w-44 rounded-controle border border-line bg-surface-2 py-1.5 pr-2.5 pl-8 text-[0.8125rem] text-ink placeholder:text-ink-3"
      />
    </label>
  );
}
