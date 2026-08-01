import Image from "next/image";

/*
  A marca no topo: o microfone recortado do logo, mais o nome em Archivo com
  a entreletra larga do original.

  O recorte é feito em CSS sobre o JPEG que o cliente enviou — a arte é
  branca sobre preto, e `mix-blend-mode: screen` derruba o fundo, então o
  microfone assenta sobre a superfície sem retângulo aparente.

  Região usada do original (1080×1080): x 427–663, y 162–398.
*/

const LADO = 236; // tamanho do recorte no original
const ORIGEM_X = 427;
const ORIGEM_Y = 162;

export function Marca({ tamanho = 26 }: { tamanho?: number }) {
  const escala = tamanho / LADO;

  return (
    <span className="flex items-center gap-2.5">
      <span
        className="relative block shrink-0 overflow-hidden"
        style={{ width: tamanho, height: tamanho }}
      >
        <Image
          src="/gigmusic-logo.jpg"
          alt=""
          width={1080}
          height={1080}
          priority
          className="marca absolute max-w-none"
          style={{
            width: 1080 * escala,
            height: 1080 * escala,
            left: -ORIGEM_X * escala,
            top: -ORIGEM_Y * escala,
          }}
        />
      </span>
      <span
        className="font-[family-name:var(--font-display)] text-[0.8125rem] font-semibold tracking-[0.22em] text-ink"
        style={{ lineHeight: 1 }}
      >
        GIG MUSIC
      </span>
      <span className="sr-only">— plataforma de gestão</span>
    </span>
  );
}
