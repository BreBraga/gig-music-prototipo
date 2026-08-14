/*
  Esqueleto de carregamento.

  As quatro telas que usam Suspense no App Router — alunos, financeiro,
  agenda e vídeos do aluno — perdiam o corpo inteiro no HTML gerado no
  servidor sempre que o `<Suspense>` não tinha `fallback`: o React grava
  um marcador de "renderizar só no cliente" e devolve nada abaixo do
  cabeçalho até o JS hidratar. Este componente cobre essa lacuna com uma
  forma cinza que já sai no HTML, parametrizada o bastante para servir às
  quatro — elas diferem principalmente em quantos blocos de métrica e
  cartões aparecem acima da lista.
*/

export function EsqueletoDeTela({
  metricas = 0,
  cartoes = 1,
  linhas = 6,
}: {
  /** Quantos blocos de métrica aparecem na faixa do topo (0 = sem faixa). */
  metricas?: number;
  /** Quantos cartões de gráfico/resumo aparecem acima da lista. */
  cartoes?: number;
  /** Quantas linhas a lista final sugere. */
  linhas?: number;
}) {
  return (
    <div aria-hidden className="animate-pulse">
      <div className="mb-7">
        <div className="mb-3 h-[13px] w-[3.25rem] rounded-full bg-surface-3" />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="mb-1.5 h-[0.6875rem] w-24 rounded-full bg-surface-3" />
            <div className="h-7 w-64 rounded-controle bg-surface-3" />
          </div>
          <div className="h-9 w-40 rounded-controle bg-surface-3" />
        </div>
      </div>

      {metricas > 0 && (
        <div className="mb-6 grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {Array.from({ length: metricas }, (_, i) => (
            <div
              key={i}
              className="h-[3.75rem] rounded-cartao border border-line-soft bg-surface"
            />
          ))}
        </div>
      )}

      {cartoes > 0 && (
        <div className="mb-6 grid gap-4 lg:grid-cols-2">
          {Array.from({ length: cartoes }, (_, i) => (
            <div
              key={i}
              className="h-40 rounded-cartao border border-line-soft bg-surface"
            />
          ))}
        </div>
      )}

      <div className="overflow-hidden rounded-cartao border border-line-soft bg-surface">
        <div className="border-b border-line-soft px-4 py-3">
          <div className="h-[0.6875rem] w-32 rounded-full bg-surface-3" />
        </div>
        <ul className="divide-y divide-line-soft">
          {Array.from({ length: linhas }, (_, i) => (
            <li key={i} className="px-4 py-3.5">
              <div className="h-4 w-full max-w-[28rem] rounded-full bg-surface-3" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
