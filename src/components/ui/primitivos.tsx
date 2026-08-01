import type { StatusCobranca, StatusPresenca } from "@/lib/tipos";
import { Onda } from "@/components/chrome/onda";

export function Cabecalho({
  etiqueta,
  titulo,
  apoio,
  acao,
}: {
  etiqueta: string;
  titulo: string;
  apoio?: string;
  acao?: React.ReactNode;
}) {
  return (
    <div className="mb-8">
      <div className="mb-3">
        <Onda largura="3.25rem" altura={13} />
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="etiqueta mb-1.5">{etiqueta}</p>
          <h1 className="font-[family-name:var(--font-display)] text-[1.75rem] font-semibold leading-tight tracking-[-0.02em] text-ink">
            {titulo}
          </h1>
          {apoio && (
            <p className="mt-1.5 max-w-[52ch] text-[0.9375rem] text-ink-2">
              {apoio}
            </p>
          )}
        </div>
        {acao}
      </div>
    </div>
  );
}

export function Cartao({
  titulo,
  acessorio,
  children,
  className = "",
}: {
  titulo?: string;
  acessorio?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-sm border border-line bg-surface ${className}`}
    >
      {titulo && (
        <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-line px-4 py-3">
          <h2 className="etiqueta">{titulo}</h2>
          {acessorio}
        </header>
      )}
      {children}
    </section>
  );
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
      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[2px] px-1.5 py-0.5 font-[family-name:var(--font-display)] text-[0.625rem] font-semibold uppercase tracking-[0.12em]"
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

export function Numero({
  valor,
  rotulo,
  cor,
  destaque = false,
}: {
  valor: string;
  rotulo: string;
  cor?: string;
  destaque?: boolean;
}) {
  return (
    <div className="min-w-0">
      <p
        className={`tabular font-[family-name:var(--font-display)] font-semibold leading-none tracking-[-0.02em] ${
          destaque ? "text-[1.75rem]" : "text-[1.375rem]"
        }`}
        style={{ color: cor ?? "var(--ink)" }}
      >
        {valor}
      </p>
      <p className="etiqueta mt-2">{rotulo}</p>
    </div>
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
    "rounded-sm px-3 py-1.5 text-[0.8125rem] font-medium transition-colors disabled:cursor-default disabled:opacity-40";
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
