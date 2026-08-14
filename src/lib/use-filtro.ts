"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/*
  Filtro com estado na URL.

  Duas coisas pelo preço de uma: o filtro fica compartilhável, e o atalho
  de navegação — clicar num vencido no painel e cair no financeiro já
  filtrado — passa a ser um `<Link href="…?status=vencido">`, sem
  precisar de estado global.

  O valor padrão nunca vai para a URL: "todos" some da barra de endereço
  em vez de sujá-la com o estado neutro.
*/
export function useFiltro() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const valor = useCallback(
    (chave: string, padrao = "todos") => params.get(chave) ?? padrao,
    [params],
  );

  const definir = useCallback(
    (chave: string, novo: string, padrao = "todos") => {
      const proximos = new URLSearchParams(params.toString());
      if (novo === padrao) proximos.delete(chave);
      else proximos.set(chave, novo);

      const consulta = proximos.toString();
      router.replace(consulta ? `${pathname}?${consulta}` : pathname, {
        scroll: false,
      });
    },
    [params, pathname, router],
  );

  return { valor, definir };
}
