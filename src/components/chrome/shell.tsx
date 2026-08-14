"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Marca } from "./marca";
import { Onda } from "./onda";
import { TrocaDeTema } from "./tema";
import { ALUNO_DEMO, alunos } from "@/data/alunos";
import { professores, turmas } from "@/data/escola";
import { cobrancaPorAluno, resumoFinanceiro } from "@/data/financeiro";
import { avisos, videos } from "@/data/conteudo";
import { Icone, type NomeDeIcone } from "@/components/ui/icones";
import { AbasDoAluno } from "./abas-do-aluno";

/*
  A moldura do app.

  Barra superior com a marca e a troca de papel; menu lateral com as seções
  do papel ativo. Abaixo de lg o menu vira uma faixa horizontal rolável —
  uma gaveta seria mais elegante e um clique pior numa demo.
*/

type Papel = "admin" | "aluno" | "professor";

type Secao = {
  rotulo: string;
  href: string;
  icone: NomeDeIcone;
  nota?: string;
  cor?: string;
};

/*
  `entrada` é por onde se chega ao papel — para o aluno, a tela de login,
  como quem abre o aplicativo pela primeira vez. `inicio` é o "home" de quem
  já está dentro, e é para lá que a marca no topo leva.
*/
const PAPEIS: {
  id: Papel;
  rotulo: string;
  curto: string;
  entrada: string;
  inicio: string;
}[] = [
  {
    id: "admin",
    rotulo: "Administração",
    curto: "Escola",
    entrada: "/admin",
    inicio: "/admin",
  },
  {
    id: "aluno",
    rotulo: "Aluno",
    curto: "Aluno",
    entrada: "/aluno",
    inicio: "/aluno/trilha",
  },
  {
    id: "professor",
    rotulo: "Professor",
    curto: "Prof.",
    entrada: "/professor",
    inicio: "/professor/agenda",
  },
];

function secoesDe(papel: Papel): Secao[] {
  if (papel === "aluno") {
    const cobranca = cobrancaPorAluno.get(ALUNO_DEMO);
    return [
      { rotulo: "Trilha", href: "/aluno/trilha", icone: "trilha" },
      { rotulo: "Vídeos", href: "/aluno/videos", icone: "video", nota: String(videos.length) },
      {
        rotulo: "Financeiro",
        href: "/aluno/financeiro",
        icone: "dinheiro",
        nota: cobranca?.status === "vencido" ? "1" : undefined,
        cor: cobranca?.status === "vencido" ? "var(--vencido)" : undefined,
      },
      { rotulo: "Presença", href: "/aluno/presenca", icone: "check" },
      { rotulo: "Avisos", href: "/aluno/avisos", icone: "avisos", nota: String(avisos.length) },
    ];
  }

  if (papel === "professor") {
    return [
      { rotulo: "Agenda", href: "/professor/agenda", icone: "agenda" },
      { rotulo: "Chamada", href: "/professor/chamada", icone: "chamada" },
      { rotulo: "Avaliações", href: "/professor/avaliacoes", icone: "estrela" },
      { rotulo: "Materiais", href: "/professor/materiais", icone: "materiais" },
    ];
  }

  const resumo = resumoFinanceiro();

  return [
    { rotulo: "Dashboard", href: "/admin", icone: "painel" },
    { rotulo: "Alunos", href: "/admin/alunos", icone: "alunos", nota: String(alunos.length) },
    {
      rotulo: "Financeiro",
      href: "/admin/financeiro",
      icone: "dinheiro",
      nota: String(resumo.qtdVencido),
      cor: resumo.qtdVencido > 0 ? "var(--vencido)" : undefined,
    },
    { rotulo: "Agenda", href: "/admin/agenda", icone: "agenda", nota: String(turmas.length) },
    { rotulo: "Aulas online", href: "/admin/aulas-online", icone: "video" },
    {
      rotulo: "Professores",
      href: "/admin/professores",
      icone: "musica",
      nota: String(professores.length),
    },
  ];
}

function papelDaRota(pathname: string): Papel {
  if (pathname.startsWith("/aluno")) return "aluno";
  if (pathname.startsWith("/professor")) return "professor";
  return "admin";
}

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const papel = papelDaRota(pathname);
  const secoes = secoesDe(papel);

  /* A tela de entrada não tem menu — quem ainda não entrou não navega.
     A barra de cima fica, porque é ela que devolve o visitante ao protótipo. */
  const comMenu = secoes.length > 1 && pathname !== "/aluno/login";

  /* Só o aluno ganha abas de rodapé: são cinco seções e um telefone. */
  const comAbas = comMenu && papel === "aluno";

  return (
    <div className="flex min-h-full flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-breu/95 backdrop-blur">
        <div className="mx-auto flex max-w-[92rem] flex-wrap items-center gap-x-6 gap-y-2.5 px-5 py-2.5 md:h-14 md:flex-nowrap md:py-0">
          <Link
            href={PAPEIS.find((p) => p.id === papel)!.inicio}
            className="shrink-0"
          >
            <Marca />
          </Link>

          <div className="ml-auto flex min-w-0 items-center gap-3 md:gap-4">
            <span className="etiqueta hidden shrink-0 border border-line-soft px-1.5 py-0.5 text-ink-3 lg:inline">
              protótipo
            </span>
            <SeletorDePapel atual={papel} />
            <TrocaDeTema />
          </div>
        </div>
      </header>

      {comMenu && !comAbas && <MenuFaixa secoes={secoes} pathname={pathname} />}

      <div
        className={`mx-auto flex w-full max-w-[92rem] flex-1 ${
          comMenu ? "lg:gap-8" : ""
        }`}
      >
        {comMenu && <MenuLateral secoes={secoes} pathname={pathname} />}

        <main className={`min-w-0 flex-1 px-5 py-8 ${comAbas ? "pb-24 lg:pb-8" : ""}`}>
          {children}
        </main>
      </div>

      <footer className={`border-t border-line-soft ${comAbas ? "pb-16 lg:pb-0" : ""}`}>
        <div className="mx-auto flex max-w-[92rem] flex-wrap items-center justify-between gap-2 px-5 py-4">
          <span className="etiqueta">
            GigMusic · protótipo navegável · dados fictícios
          </span>
          <span className="etiqueta">por Linkeed</span>
        </div>
      </footer>

      {comAbas && (
        <AbasDoAluno
          secoes={secoes}
          ehAtiva={(href) => ehAtiva(href, pathname)}
        />
      )}
    </div>
  );
}

/* ---------- menu lateral (lg pra cima) ---------- */

function MenuLateral({
  secoes,
  pathname,
}: {
  secoes: Secao[];
  pathname: string;
}) {
  return (
    <nav
      aria-label="Seções"
      className="hidden w-56 shrink-0 border-r border-line-soft py-8 pl-5 lg:block"
    >
      <div className="sticky top-[5.5rem] flex flex-col gap-0.5">
        {secoes.map((s) => (
          <ItemLateral key={s.href} secao={s} ativo={ehAtiva(s.href, pathname)} />
        ))}

        <div className="mt-8 flex flex-col gap-3 border-t border-line-soft pt-5">
          <Onda largura="2.75rem" altura={12} opacidade={0.55} />
          <p className="etiqueta leading-relaxed">
            Protótipo navegável
            <br />
            Dados fictícios
          </p>
        </div>
      </div>
    </nav>
  );
}

function ItemLateral({ secao, ativo }: { secao: Secao; ativo: boolean }) {
  return (
    <Link
      href={secao.href}
      aria-current={ativo ? "page" : undefined}
      className={`group flex items-center justify-between gap-2 rounded-controle py-2 pr-3 pl-3 text-[0.875rem] transition-colors ${
        ativo
          ? "bg-surface font-medium text-ink"
          : "text-ink-3 hover:bg-surface/60 hover:text-ink-2"
      }`}
      style={
        ativo
          ? { boxShadow: "inset 2px 0 0 0 var(--amber)" }
          : undefined
      }
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <Icone nome={secao.icone} tamanho={15} />
        <span className="truncate">{secao.rotulo}</span>
      </span>
      {secao.nota && (
        <span
          className="tabular shrink-0 font-[family-name:var(--font-mono)] text-[0.6875rem]"
          style={{ color: secao.cor ?? "var(--ink-3)" }}
        >
          {secao.nota}
        </span>
      )}
    </Link>
  );
}

/* ---------- faixa horizontal (abaixo de lg) ---------- */

function MenuFaixa({
  secoes,
  pathname,
}: {
  secoes: Secao[];
  pathname: string;
}) {
  return (
    <nav
      aria-label="Seções"
      className="sticky top-[3.5rem] z-20 border-b border-line-soft bg-breu/95 backdrop-blur lg:hidden"
    >
      <div className="mx-auto flex max-w-[92rem] gap-1 overflow-x-auto px-5 py-2">
        {secoes.map((s) => {
          const ativo = ehAtiva(s.href, pathname);
          return (
            <Link
              key={s.href}
              href={s.href}
              aria-current={ativo ? "page" : undefined}
              className={`shrink-0 rounded-controle px-2.5 py-1.5 text-[0.8125rem] transition-colors ${
                ativo
                  ? "bg-surface-2 font-medium text-ink"
                  : "text-ink-3 hover:text-ink-2"
              }`}
            >
              {s.rotulo}
              {s.nota && (
                <span
                  className="tabular ml-1.5 font-[family-name:var(--font-mono)] text-[0.6875rem]"
                  style={{ color: s.cor ?? "var(--ink-3)" }}
                >
                  {s.nota}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/* O dashboard mora na raiz do papel, então só casa exato. */
function ehAtiva(href: string, pathname: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/*
  Existe só no protótipo. Sai quando a autenticação real entrar — cada
  pessoa vai chegar direto no portal que lhe pertence.
*/
function SeletorDePapel({ atual }: { atual: Papel }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="etiqueta hidden md:inline">vendo como</span>
      <div className="flex rounded-controle border border-line bg-surface p-0.5">
        {PAPEIS.map((p) => {
          const ativo = p.id === atual;
          return (
            <Link
              key={p.id}
              href={p.entrada}
              aria-current={ativo ? "true" : undefined}
              className={`rounded-selo px-2.5 py-1 text-[0.75rem] font-medium transition-colors ${
                ativo ? "bg-amber text-contraste" : "text-ink-3 hover:text-ink-2"
              }`}
            >
              <span className="sm:hidden">{p.curto}</span>
              <span className="hidden sm:inline">{p.rotulo}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
