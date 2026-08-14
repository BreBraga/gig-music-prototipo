import Link from "next/link";
import { Icone, type NomeDeIcone } from "@/components/ui/icones";

/*
  A barra de abas do portal do aluno, no celular.

  O aluno usa pelo telefone, e cinco seções cabem numa barra de rodapé —
  é a forma que ele já conhece de qualquer aplicativo, e conversa com a
  promessa de instalar na tela inicial que a tela de login faz.

  Admin e professor não ganham isto: seis seções não cabem, e a faixa
  rolável já resolve.
*/

export interface AbaDoAluno {
  rotulo: string;
  href: string;
  icone: NomeDeIcone;
  nota?: string;
  cor?: string;
}

export function AbasDoAluno({
  secoes,
  ehAtiva,
}: {
  secoes: AbaDoAluno[];
  ehAtiva: (href: string) => boolean;
}) {
  return (
    <nav
      aria-label="Seções"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-breu/95 backdrop-blur lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="flex">
        {secoes.map((s) => {
          const ativa = ehAtiva(s.href);
          return (
            <li key={s.href} className="flex-1">
              <Link
                href={s.href}
                aria-current={ativa ? "page" : undefined}
                className={`relative flex flex-col items-center gap-1 py-2 transition-colors ${
                  ativa ? "text-amber" : "text-ink-3"
                }`}
              >
                <Icone nome={s.icone} tamanho={19} />
                <span className="text-[0.625rem] leading-none">{s.rotulo}</span>
                {/* O ponto é alerta, não contagem — Vídeos e Avisos sempre
                    têm `nota` (a quantidade), mas isso não é um alerta.
                    Só acende quando `cor` vem definida, que hoje só
                    acontece pra Financeiro vencido. As contagens
                    continuam visíveis no menu lateral e na faixa. */}
                {s.cor && (
                  <span
                    aria-hidden
                    className="absolute top-1.5 right-[calc(50%-1.15rem)] block size-1.5 rounded-full"
                    style={{ backgroundColor: s.cor }}
                  />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
