import { Cabecalho, Cartao } from "@/components/ui/primitivos";
import { Onda } from "@/components/chrome/onda";
import { avisos } from "@/data/conteudo";
import { dataLonga } from "@/lib/formato";

/*
  Avisos da escola.

  Tela de leitura, sem ação: o que a secretaria publica para todos, em ordem
  do mais recente. É o mural que hoje mora em grupo de WhatsApp e some entre
  as outras conversas.
*/

export function TelaAvisos() {
  const ordenados = [...avisos].sort((a, b) => b.data.localeCompare(a.data));

  return (
    <>
      <Cabecalho
        etiqueta="Avisos"
        titulo="Recados da escola"
      />

      {ordenados.length === 0 ? (
        <Cartao>
          <div className="flex flex-col items-center gap-3 px-4 py-12">
            <Onda largura="3rem" altura={12} opacidade={0.5} />
            <p className="text-[0.875rem] text-ink-3">
              Nenhum aviso por enquanto.
            </p>
          </div>
        </Cartao>
      ) : (
        <div className="flex flex-col gap-4">
          {ordenados.map((a) => (
            <article
              key={a.id}
              className="rounded-cartao border border-line-soft bg-surface px-4 py-4 shadow-cartao"
              style={{ borderLeft: "3px solid var(--amber)" }}
            >
              <p className="etiqueta mb-1.5 flex items-center gap-2">
                <span aria-hidden className="block size-1.5 rounded-full bg-amber" />
                {dataLonga(a.data)}
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-[1.0625rem] font-semibold tracking-[-0.01em] text-ink">
                {a.titulo}
              </h2>
              <p className="mt-2 max-w-[70ch] text-[0.9375rem] leading-relaxed text-ink-2">
                {a.corpo}
              </p>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
