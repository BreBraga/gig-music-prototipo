import Link from "next/link";
import type { StatusCobranca, StatusPresenca } from "@/lib/tipos";
import { Icone, type NomeDeIcone } from "@/components/ui/icones";
import { Onda } from "@/components/chrome/onda";

/*
  Os primitivos da casa.

  O cabeçalho não tem mais linha de apoio: o que explicava a tela por
  escrito virou gráfico dentro dela. Sobrou o que identifica — seção,
  título e a ação principal.
*/

export function Cabecalho({
  etiqueta,
  titulo,
  acao,
}: {
  etiqueta: string;
  titulo: string;
  acao?: React.ReactNode;
}) {
  return (
    <div className="mb-7">
      <div className="mb-3">
        <Onda largura="3.25rem" altura={13} />
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="etiqueta mb-1.5">{etiqueta}</p>
          <h1 className="font-[family-name:var(--font-display)] text-[1.75rem] font-semibold leading-tight tracking-[-0.02em] text-ink">
            {titulo}
          </h1>
        </div>
        {acao}
      </div>
    </div>
  );
}

export function Cartao({
  id,
  titulo,
  acessorio,
  children,
  className = "",
}: {
  id?: string;
  titulo?: string;
  acessorio?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={`overflow-hidden rounded-cartao border border-line-soft bg-surface shadow-cartao ${className}`}
    >
      {titulo && (
        <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-line-soft px-4 py-3">
          <h2 className="etiqueta">{titulo}</h2>
          {acessorio}
        </header>
      )}
      {children}
    </section>
  );
}

/*
  A faixa de métricas.

  Seis telas repetiam a mesma grade de 1px colada. Virou um invólucro com
  respiro entre os cartões — é a diferença mais visível entre o desenho
  antigo e o novo.
*/
export function FaixaDeMetricas({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-6 grid grid-cols-2 gap-2.5 md:grid-cols-4">{children}</div>
  );
}

export function Metrica({
  valor,
  rotulo,
  icone,
  cor,
  destaque = false,
  href,
}: {
  valor: string;
  rotulo: string;
  icone?: NomeDeIcone;
  cor?: string;
  destaque?: boolean;
  /** Quando presente, a métrica inteira vira link. */
  href?: string;
}) {
  const tinta = cor ?? "var(--ink)";

  const classe = `flex items-center gap-3 rounded-cartao border border-line-soft bg-surface px-3.5 py-3${
    href ? " transition-colors hover:border-amber" : ""
  }`;

  const miolo = (
    <>
      {icone && (
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-controle"
          style={{
            color: tinta,
            backgroundColor: cor
              ? `color-mix(in srgb, ${cor} 16%, transparent)`
              : "var(--amber-suave)",
          }}
        >
          <Icone nome={icone} tamanho={15} />
        </span>
      )}
      <div className="min-w-0">
        <p
          className={`tabular font-[family-name:var(--font-display)] font-semibold leading-none tracking-[-0.02em] ${
            destaque ? "text-[1.5rem]" : "text-[1.25rem]"
          }`}
          style={{ color: tinta }}
        >
          {valor}
        </p>
        <p className="etiqueta mt-1.5 truncate normal-case tracking-[0.06em]">
          {rotulo}
        </p>
      </div>
    </>
  );

  /* Quando é link, o `<a>` é o próprio cartão — e não um `display:
     contents` por fora dele. Assim o alvo de clique é a caixa inteira, e
     o link continua sendo um elemento de verdade para o leitor de tela. */
  if (href) {
    return (
      <Link href={href} className={classe}>
        {miolo}
      </Link>
    );
  }

  return <div className={classe}>{miolo}</div>;
}

const COBRANCA: Record<StatusCobranca, { rotulo: string; cor: string; fundo: string }> = {
  pago: { rotulo: "pago", cor: "var(--pago)", fundo: "var(--pago-dim)" },
  aguardando: { rotulo: "aguardando", cor: "var(--aguardando)", fundo: "var(--aguardando-dim)" },
  vencido: { rotulo: "vencido", cor: "var(--vencido)", fundo: "var(--vencido-dim)" },
};

const PRESENCA: Record<StatusPresenca, { rotulo: string; cor: string; fundo: string }> = {
  presente: { rotulo: "presente", cor: "var(--pago)", fundo: "var(--pago-dim)" },
  falta: { rotulo: "falta", cor: "var(--vencido)", fundo: "var(--vencido-dim)" },
  reposicao: { rotulo: "reposição", cor: "var(--amber)", fundo: "var(--amber-suave)" },
  pendente: { rotulo: "a marcar", cor: "var(--ink-3)", fundo: "var(--aguardando-dim)" },
};

/*
  A cor de cada estado de presença, para os gráficos.

  `pendente` usa o mesmo neutro do selo "a marcar". A primeira versão usava
  --surface-3, que é a cor de elevação de superfície: sobre o cartão o
  quadrado sumia, e uma aula que ainda vai acontecer virava um buraco na
  fita em vez de um quadrado apagado.
*/
export const COR_DA_PRESENCA: Record<StatusPresenca, string> = {
  presente: "var(--pago)",
  falta: "var(--vencido)",
  reposicao: "var(--amber)",
  pendente: "var(--aguardando)",
};

/** O rótulo acentuado de cada estado de presença, para textos e tooltips. */
export const ROTULO_DA_PRESENCA: Record<StatusPresenca, string> = Object.fromEntries(
  Object.entries(PRESENCA).map(([status, { rotulo }]) => [status, rotulo]),
) as Record<StatusPresenca, string>;

/** A cor de cada estado de cobrança, para os gráficos. */
export const COR_DA_COBRANCA: Record<StatusCobranca, string> = {
  pago: "var(--pago)",
  aguardando: "var(--aguardando)",
  vencido: "var(--vencido)",
};

/** O rótulo acentuado de cada estado de cobrança, para textos e tooltips. */
export const ROTULO_DA_COBRANCA: Record<StatusCobranca, string> = Object.fromEntries(
  Object.entries(COBRANCA).map(([status, { rotulo }]) => [status, rotulo]),
) as Record<StatusCobranca, string>;

export function SeloCobranca({ status }: { status: StatusCobranca }) {
  const s = COBRANCA[status];
  return <Selo rotulo={s.rotulo} cor={s.cor} fundo={s.fundo} />;
}

export function SeloPresenca({ status }: { status: StatusPresenca }) {
  const s = PRESENCA[status];
  return <Selo rotulo={s.rotulo} cor={s.cor} fundo={s.fundo} />;
}

function Selo({
  rotulo,
  cor,
  fundo,
}: {
  rotulo: string;
  cor: string;
  fundo: string;
}) {
  return (
    <span
      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-selo px-2 py-0.5 font-[family-name:var(--font-display)] text-[0.625rem] font-semibold uppercase tracking-[0.12em]"
      style={{ color: cor, backgroundColor: fundo }}
    >
      <span
        aria-hidden
        className="block size-1 rounded-full"
        style={{ backgroundColor: cor }}
      />
      {rotulo}
    </span>
  );
}

export function Botao({
  children,
  onClick,
  variante = "quieto",
  disabled,
  type = "button",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variante?: "principal" | "quieto";
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  const base =
    "rounded-controle px-3.5 py-2 text-[0.8125rem] font-medium transition-colors disabled:cursor-default disabled:opacity-40";
  const estilo =
    variante === "principal"
      ? "bg-amber text-contraste hover:bg-amber-lift"
      : "border border-line bg-surface-2 text-ink-2 hover:border-amber hover:text-amber";

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${estilo}`}
    >
      {children}
    </button>
  );
}
