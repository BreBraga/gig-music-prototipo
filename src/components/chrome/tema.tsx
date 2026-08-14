"use client";

/*
  Troca de tema.

  O escuro é o padrão — a marca é branca sobre preto e o produto foi desenhado
  assim. O claro existe porque o financeiro é tela de uso diário, e nem todo
  mundo aguenta o dia inteiro no escuro.

  O botão não guarda estado em React: renderiza os dois ícones e deixa o CSS
  esconder um, pelo atributo `data-theme` no <html>. Assim não há descompasso
  de hidratação nem ícone errado na primeira pintura.
*/

const CHAVE = "gigmusic:tema";

/** Roda antes da primeira pintura, injetado direto no HTML. */
export const SCRIPT_DO_TEMA = `
(function(){
  try {
    var t = localStorage.getItem(${JSON.stringify(CHAVE)});
    if (t === "light" || t === "dark") {
      document.documentElement.setAttribute("data-theme", t);
    }
  } catch (e) {}
})();
`;

export function TrocaDeTema() {
  function alternar() {
    const raiz = document.documentElement;
    const claro = raiz.getAttribute("data-theme") === "light";
    const novo = claro ? "dark" : "light";
    raiz.setAttribute("data-theme", novo);
    try {
      localStorage.setItem(CHAVE, novo);
    } catch {
      /* navegação privada: o tema vale só para esta aba */
    }
  }

  return (
    <button
      type="button"
      onClick={alternar}
      aria-label="Alternar entre tema claro e escuro"
      title="Alternar tema"
      className="flex size-7 shrink-0 items-center justify-center rounded-controle border border-line bg-surface text-ink-3 transition-colors hover:border-amber hover:text-amber"
    >
      <Sol className="so-escuro" />
      <Lua className="so-claro" />
    </button>
  );
}

/* Mostrado no tema escuro: clicar leva ao claro. */
function Sol({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden
    >
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

/* Mostrado no tema claro: clicar leva ao escuro. */
function Lua({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a7 7 0 1 0 10.5 10.5z" />
    </svg>
  );
}
