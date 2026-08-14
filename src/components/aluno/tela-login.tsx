"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import { Botao } from "@/components/ui/primitivos";
import { Onda } from "@/components/chrome/onda";

/*
  A tela de entrada.

  Vale mostrar porque é a primeira coisa que o aluno vê — e porque é aqui
  que a PWA se apresenta: a plataforma abre no navegador do celular e pode
  ser instalada na tela inicial, sem passar pela loja.
*/

export function TelaLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [esqueci, setEsqueci] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-[26rem] flex-col items-center py-10">
      <span className="relative mb-6 block h-20 w-56 overflow-hidden">
        <Image
          src="/gigmusic-logo.jpg"
          alt="GigMusic"
          width={1080}
          height={1080}
          priority
          className="marca absolute max-w-none"
          style={{ width: 340, height: 340, left: -42, top: -44 }}
        />
      </span>

      <h1 className="etiqueta mb-8">Portal do aluno</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          router.push("/aluno/trilha");
        }}
        className="flex w-full flex-col gap-4 rounded-sm border border-line bg-surface p-5"
      >
        <label className="flex flex-col gap-1.5">
          <span className="etiqueta">E-mail</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@email.com"
            autoComplete="username"
            className={campo}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="etiqueta">Senha</span>
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="••••••••"
            autoComplete="current-password"
            className={campo}
          />
        </label>

        <Botao variante="principal" type="submit">
          Entrar
        </Botao>

        {/* Sem o menu lateral, este botão é a única porta para dentro.
            Dizer isso evita que a demo trave nesta tela. */}
        <p className="text-center text-[0.75rem] text-ink-3">
          No protótipo, qualquer e-mail e senha entram.
        </p>

        <button
          type="button"
          onClick={() => setEsqueci(true)}
          className="self-center text-[0.8125rem] text-ink-3 underline underline-offset-2 hover:text-ink-2"
        >
          Esqueci minha senha
        </button>

        {esqueci && (
          <p className="rounded-sm border border-line-soft bg-surface-2 px-3 py-2 text-[0.8125rem] text-ink-2">
            Se esse e-mail estiver cadastrado, o link de troca de senha chega em
            alguns minutos.
          </p>
        )}
      </form>

      <div className="mt-8 flex flex-col items-center gap-3">
        <Onda largura="3rem" altura={12} opacidade={0.5} />
        <p className="max-w-[34ch] text-center text-[0.8125rem] leading-relaxed text-ink-3">
          No celular, use o menu do navegador e escolha{" "}
          <span className="text-ink-2">adicionar à tela inicial</span>. A
          plataforma passa a abrir como aplicativo, com ícone próprio.
        </p>
      </div>
    </div>
  );
}

const campo =
  "rounded-controle border border-line bg-surface-2 px-2.5 py-2 text-[0.875rem] text-ink placeholder:text-ink-3";
