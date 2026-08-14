"use client";

import { useCallback, useEffect, useRef } from "react";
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

  /* `params` é um retrato de quando o React renderizou por último — e
     `router.replace` não é instantâneo, leva a volta de uma transição de
     navegação (na prática, uns 400ms) até esse retrato se atualizar. Se
     dois controles diferentes chamam `definir` dentro dessa janela (por
     exemplo, digitar um nome e trocar o instrumento logo em seguida), o
     segundo `definir` ainda lê o `params` de antes do primeiro — e monta
     a URL nova sem a mudança que acabou de acontecer, apagando-a. Guardar
     o retrato mais recente numa ref, e atualizá-la tanto pelo efeito
     quanto otimisticamente dentro do próprio `definir`, faz a segunda
     chamada na mesma janela construir em cima da primeira, e não por
     cima da foto antiga. */
  const paramsRef = useRef<URLSearchParams>(params);
  useEffect(() => {
    paramsRef.current = params;
  }, [params]);

  const valor = useCallback(
    (chave: string, padrao = "todos") => params.get(chave) ?? padrao,
    [params],
  );

  const definir = useCallback(
    (chave: string, novo: string, padrao = "todos") => {
      const proximos = new URLSearchParams(paramsRef.current.toString());
      if (novo === padrao) proximos.delete(chave);
      else proximos.set(chave, novo);

      paramsRef.current = proximos;

      const consulta = proximos.toString();
      router.replace(consulta ? `${pathname}?${consulta}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router],
  );

  return { valor, definir };
}
