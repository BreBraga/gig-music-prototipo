/*
  Gráficos em SVG escrito à mão.

  São poucos e simples, e a paleta é de tokens em CSS variable medidos nos
  dois temas — uma biblioteca traria o próprio sistema de cor para brigar
  com esse, e renderizaria só no cliente. Nada aqui tem estado: recebe
  dado, devolve desenho.
*/

import {
  poligono,
  pontoNoCirculo,
  pontosParaAtributo,
  posicaoNaFaixa,
  tracoDeArco,
} from "@/lib/geometria";

/* ---------------------------------------------------------------- anel */

export interface FatiaDoAnel {
  chave: string;
  fracao: number;
  cor: string;
}

/**
 * Rosca. Use `fracao` + `cor` para um arco só, ou `fatias` para empilhar
 * vários (pago, aguardando, vencido). `centro` e `rodape` são o texto que
 * mora no miolo.
 */
export function Anel({
  fracao,
  fatias,
  centro,
  rodape,
  cor = "var(--amber)",
  tamanho = 92,
  espessura = 8,
  comoProgresso = false,
}: {
  fracao?: number;
  fatias?: FatiaDoAnel[];
  centro: string;
  rodape?: string;
  cor?: string;
  tamanho?: number;
  espessura?: number;
  /** Marca a rosca como indicador de progresso para o leitor de tela.
      Só faz sentido com `fracao`; uma rosca de várias fatias não é um
      progresso, é uma repartição. */
  comoProgresso?: boolean;
}) {
  const raio = 21 - espessura / 2;
  const lista: FatiaDoAnel[] =
    fatias ?? [{ chave: "unica", fracao: fracao ?? 0, cor }];

  const limita = (n: number) => Math.max(0, Math.min(1, n));
  const volta = 2 * Math.PI * raio;

  /* Cada fatia começa onde a anterior parou. O deslocamento é negativo
     porque o dashoffset corre no sentido contrário ao do traço. Somar as
     anteriores a cada passo custa nada — são três fatias — e evita
     mutar durante a renderização. */
  const arcos = lista.map((fatia, i) => ({
    fatia,
    deslocamento:
      -volta * lista.slice(0, i).reduce((t, f) => t + limita(f.fracao), 0),
  }));

  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 42 42"
      role={comoProgresso ? "progressbar" : "img"}
      aria-label={rodape ? `${centro} — ${rodape}` : centro}
      aria-valuenow={comoProgresso ? Math.round((fracao ?? 0) * 100) : undefined}
      aria-valuemin={comoProgresso ? 0 : undefined}
      aria-valuemax={comoProgresso ? 100 : undefined}
    >
      <circle
        cx="21"
        cy="21"
        r={raio}
        fill="none"
        stroke="var(--surface-3)"
        strokeWidth={espessura}
      />
      {arcos.map(({ fatia, deslocamento }) => {
        const [traco, lacuna] = tracoDeArco(raio, fatia.fracao);
        return (
          <circle
            key={fatia.chave}
            cx="21"
            cy="21"
            r={raio}
            fill="none"
            stroke={fatia.cor}
            strokeWidth={espessura}
            strokeDasharray={`${traco} ${lacuna}`}
            strokeDashoffset={deslocamento}
            strokeLinecap="butt"
            transform="rotate(-90 21 21)"
          />
        );
      })}
      {/* `y` em SVG é a linha de base, não o meio do glifo: sem
          `dominantBaseline` o número assenta acima do centro do anel.
          Com rótulo embaixo, o par sobe um pouco para que o conjunto —
          e não só o número — fique centrado no buraco.

          O rótulo é o que corre risco de encostar no traço: quanto mais
          longe do centro, mais estreito é o buraco. A `${raio - espessura / 2}`
          de raio interno, na altura dele sobra pouco mais de dez unidades
          para cada lado — por isso o corpo pequeno e o entreletra curto. */}
      <text
        x="21"
        y={rodape ? 19.2 : 21}
        textAnchor="middle"
        dominantBaseline="central"
        /* Três caracteres ("73%") já ocupam quase toda a largura do
           buraco. A partir do quarto o corpo encolhe na mesma proporção,
           para que "100%" ocupe o mesmo espaço que "73%" em vez de
           transbordar por cima do traço. */
        fontSize={centro.length > 3 ? (9 * 3) / centro.length : 9}
        fontWeight="600"
        fill="var(--ink)"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        {centro}
      </text>
      {rodape && (
        <text
          x="21"
          y="26.2"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="3.4"
          letterSpacing="0.3"
          fill="var(--ink-3)"
          style={{ textTransform: "uppercase" }}
        >
          {rodape}
        </text>
      )}
    </svg>
  );
}

/* -------------------------------------------------------------- barras */

export interface ItemDeBarra {
  rotulo: string;
  fracao: number;
  cor: string;
  valor?: string;
}

/** Barras horizontais rotuladas. `fracao` vai de 0 a 1. */
export function Barras({ itens }: { itens: ItemDeBarra[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {itens.map((i) => (
        <li key={i.rotulo} className="flex items-center gap-3">
          <span className="etiqueta w-[5.5rem] shrink-0 truncate normal-case tracking-normal">
            {i.rotulo}
          </span>
          <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface-3">
            <span
              className="block h-full rounded-full transition-[width] duration-500"
              style={{
                width: `${Math.max(0, Math.min(1, i.fracao)) * 100}%`,
                backgroundColor: i.cor,
              }}
            />
          </span>
          {i.valor && (
            <span
              className="tabular w-16 shrink-0 text-right font-[family-name:var(--font-mono)] text-[0.75rem]"
              style={{ color: i.cor }}
            >
              {i.valor}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------- linha do tempo */

export interface BlocoDeTempo {
  chave: string;
  de: string;
  ate: string;
  cor: string;
  titulo: string;
}

/** O dia numa faixa só: cada bloco é uma aula, posicionada pela hora. */
export function LinhaDoTempo({
  blocos,
  inicio,
  fim,
}: {
  blocos: BlocoDeTempo[];
  inicio: string;
  fim: string;
}) {
  const marcos = marcosDeHora(inicio, fim);

  return (
    <div className="pt-1 pb-5">
      <div className="relative h-7 rounded-controle bg-surface-2">
        {blocos.map((b) => {
          const de = posicaoNaFaixa(b.de, inicio, fim);
          const ate = posicaoNaFaixa(b.ate, inicio, fim);
          return (
            <span
              key={b.chave}
              title={b.titulo}
              className="absolute top-1 bottom-1 rounded-selo"
              style={{
                left: `${de}%`,
                width: `${Math.max(1.5, ate - de)}%`,
                backgroundColor: b.cor,
              }}
            />
          );
        })}
      </div>

      <div className="relative mt-1.5 h-3">
        {marcos.map((m) => (
          <span
            key={m.hora}
            className="tabular absolute -translate-x-1/2 font-[family-name:var(--font-mono)] text-[0.625rem] text-ink-3"
            style={{ left: `${m.posicao}%` }}
          >
            {m.hora}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------- grade de ocupação */

interface BlocoDeGrade {
  chave: string;
  de: string;
  ate: string;
  texto: string;
  cor: string;
  conflito?: boolean;
  /** Marca o bloco como o alvo de um atalho de navegação — um contorno
      âmbar, não vermelho, porque isto não é um conflito de horário. */
  destaque?: boolean;
}

export interface FaixaDaGrade {
  chave: string;
  rotulo: string;
  blocos: BlocoDeGrade[];
}

/** Uma faixa por sala (ou por dia), cada bloco posicionado pela hora. */
export function GradeDeOcupacao({
  faixas,
  inicio,
  fim,
}: {
  faixas: FaixaDaGrade[];
  inicio: string;
  fim: string;
}) {
  const marcos = marcosDeHora(inicio, fim);

  return (
    <div className="flex flex-col gap-1.5">
      {faixas.map((f) => (
        <div key={f.chave} className="flex items-center gap-3">
          <span className="etiqueta w-16 shrink-0 truncate">{f.rotulo}</span>
          <div className="relative h-8 flex-1 rounded-controle bg-surface-2">
            {f.blocos.map((b) => {
              const de = posicaoNaFaixa(b.de, inicio, fim);
              const ate = posicaoNaFaixa(b.ate, inicio, fim);
              return (
                <span
                  key={b.chave}
                  title={b.texto}
                  className="absolute top-1 bottom-1 flex items-center overflow-hidden rounded-selo px-1.5 text-[0.6875rem] font-medium"
                  style={{
                    left: `${de}%`,
                    width: `${Math.max(2, ate - de)}%`,
                    backgroundColor: b.conflito
                      ? "var(--vencido-dim)"
                      : b.destaque
                        ? "var(--amber-suave)"
                        : b.cor,
                    color: b.conflito
                      ? "var(--vencido)"
                      : b.destaque
                        ? "var(--amber)"
                        : "var(--contraste)",
                    border: b.conflito
                      ? "1px solid var(--vencido)"
                      : b.destaque
                        ? "1px solid var(--amber)"
                        : undefined,
                  }}
                >
                  <span className="truncate">{b.texto}</span>
                </span>
              );
            })}
          </div>
        </div>
      ))}

      <div className="relative ml-[4.75rem] h-3">
        {marcos.map((m) => (
          <span
            key={m.hora}
            className="tabular absolute -translate-x-1/2 font-[family-name:var(--font-mono)] text-[0.625rem] text-ink-3"
            style={{ left: `${m.posicao}%` }}
          >
            {m.hora}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------- fita de presença */

export interface QuadradoDaFita {
  chave: string;
  cor: string;
  titulo: string;
}

/** Um quadrado por aula, em ordem. Lê-se a frequência de relance. */
export function FitaDePresenca({
  registros,
}: {
  registros: QuadradoDaFita[];
}) {
  return (
    <div className="flex flex-wrap gap-1">
      {registros.map((r) => (
        <span
          key={r.chave}
          title={r.titulo}
          className="block size-4 rounded-[3px]"
          style={{ backgroundColor: r.cor }}
        />
      ))}
    </div>
  );
}

/* --------------------------------------------------------------- radar */

/** Pentágono de competências. `valores` na mesma ordem de `eixos`. */
export function Radar({
  eixos,
  valores,
  maximo = 5,
  tamanho = 210,
}: {
  eixos: string[];
  valores: number[];
  maximo?: number;
  tamanho?: number;
}) {
  const centro = 50;
  const raio = 32;
  const lados = eixos.length;

  const teias = [0.25, 0.5, 0.75, 1].map((escala) => ({
    escala,
    pontos: pontosParaAtributo(poligono(centro, centro, raio * escala, lados)),
  }));

  const area = pontosParaAtributo(
    valores.map((v, i) =>
      pontoNoCirculo(
        centro,
        centro,
        (raio * Math.max(0, Math.min(maximo, v))) / maximo,
        i / lados,
      ),
    ),
  );

  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 100 100"
      role="img"
      aria-label={eixos.map((e, i) => `${e}: ${valores[i]}`).join(", ")}
    >
      {teias.map((t) => (
        <polygon
          key={t.escala}
          points={t.pontos}
          fill="none"
          stroke="var(--line)"
          strokeWidth="0.5"
        />
      ))}

      {poligono(centro, centro, raio, lados).map((p, i) => (
        <line
          key={eixos[i]}
          x1={centro}
          y1={centro}
          x2={p.x}
          y2={p.y}
          stroke="var(--line)"
          strokeWidth="0.5"
        />
      ))}

      <polygon
        points={area}
        fill="var(--amber)"
        fillOpacity="0.22"
        stroke="var(--amber)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {poligono(centro, centro, raio + 11, lados).map((p, i) => (
        <text
          key={eixos[i]}
          x={p.x}
          y={p.y}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="4.6"
          fill="var(--ink-3)"
        >
          {eixos[i]}
        </text>
      ))}
    </svg>
  );
}

/* --------------------------------------------------------------- apoio */

/** Rótulos de hora cheia dentro da faixa, para o eixo horizontal. */
function marcosDeHora(inicio: string, fim: string) {
  const primeira = Number(inicio.split(":")[0]);
  const ultima = Number(fim.split(":")[0]);
  const passo = ultima - primeira > 8 ? 2 : 1;

  const horas: string[] = [];
  for (let h = primeira; h <= ultima; h += passo) {
    horas.push(`${String(h).padStart(2, "0")}:00`);
  }

  return horas.map((hora) => ({
    hora,
    posicao: posicaoNaFaixa(hora, inicio, fim),
  }));
}
