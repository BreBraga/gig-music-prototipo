/*
  Ícones de traço, desenhados aqui.

  São dezoito formas simples; um pacote de ícones traria mil e o peso de
  mais uma dependência. `currentColor` e `viewBox` de 24 mantêm todos
  intercambiáveis, e o traço de 1,75 é o que casa com o peso do texto.
*/

export type NomeDeIcone =
  | "agenda"
  | "alerta"
  | "alunos"
  | "avisos"
  | "busca"
  | "calendario"
  | "chamada"
  | "check"
  | "dinheiro"
  | "estrela"
  | "materiais"
  | "musica"
  | "painel"
  | "pasta"
  | "relogio"
  | "sala"
  | "trilha"
  | "video";

const TRACOS: Record<NomeDeIcone, React.ReactNode> = {
  agenda: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M8 3v4M16 3v4M3 11h18" />
    </>
  ),
  alerta: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.5h.01" />
    </>
  ),
  alunos: (
    <>
      <circle cx="9" cy="8" r="3.4" />
      <path d="M3 20c0-3.3 2.7-5.2 6-5.2s6 1.9 6 5.2" />
      <path d="M16.5 8.6a3.4 3.4 0 000-1.2M17 20c0-2.2-.7-3.9-1.8-5" />
    </>
  ),
  avisos: (
    <>
      <path d="M4 9v6h3l6 4V5L7 9H4z" />
      <path d="M17 9.5a4 4 0 010 5" />
    </>
  ),
  busca: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </>
  ),
  calendario: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M8 3v4M16 3v4M3 11h18M8 15h3" />
    </>
  ),
  chamada: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="3" />
      <path d="M8.5 9.5l1.5 1.5 3-3M8.5 16l1.5 1.5 3-3M16 10h1.5M16 16.5h1.5" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7" />,
  dinheiro: (
    <>
      <path d="M12 2.5v19" />
      <path d="M16.5 6.5H9.75a3.25 3.25 0 000 6.5h4.5a3.25 3.25 0 010 6.5H7" />
    </>
  ),
  estrela: (
    <path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.9l-5.3 2.8 1.1-5.9L3.5 9.7l5.9-.8L12 3.5z" />
  ),
  materiais: (
    <>
      <path d="M4 5.5A2.5 2.5 0 016.5 3H19v15H6.5A2.5 2.5 0 004 20.5v-15z" />
      <path d="M19 18v3H6.5A2.5 2.5 0 014 18.5" />
    </>
  ),
  musica: (
    <>
      <path d="M9 18V6l11-2v12" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="17.5" cy="16" r="2.5" />
    </>
  ),
  painel: (
    <>
      <rect x="3" y="3" width="7.5" height="8.5" rx="2" />
      <rect x="13.5" y="3" width="7.5" height="5.5" rx="2" />
      <rect x="3" y="14.5" width="7.5" height="6.5" rx="2" />
      <rect x="13.5" y="11.5" width="7.5" height="9.5" rx="2" />
    </>
  ),
  pasta: (
    <path d="M3 7.5A2.5 2.5 0 015.5 5h3.2l2 2.5h7.8A2.5 2.5 0 0121 10v7.5a2.5 2.5 0 01-2.5 2.5h-13A2.5 2.5 0 013 17.5v-10z" />
  ),
  relogio: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5.4l3.4 2" />
    </>
  ),
  sala: (
    <>
      <path d="M3.5 10.5L12 4l8.5 6.5V20a1 1 0 01-1 1h-15a1 1 0 01-1-1v-9.5z" />
      <path d="M9.5 21v-6h5v6" />
    </>
  ),
  trilha: (
    <>
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="18" cy="18" r="2.5" />
      <path d="M8.5 6h5.5a3.5 3.5 0 010 7H10a3.5 3.5 0 000 7h5.5" />
    </>
  ),
  video: (
    <>
      <rect x="2.5" y="5.5" width="13" height="13" rx="3" />
      <path d="M15.5 10.5l6-3.2v9.4l-6-3.2z" />
    </>
  ),
};

export function Icone({
  nome,
  tamanho = 14,
}: {
  nome: NomeDeIcone;
  tamanho?: number;
}) {
  return (
    <svg
      aria-hidden
      focusable="false"
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {TRACOS[nome]}
    </svg>
  );
}
