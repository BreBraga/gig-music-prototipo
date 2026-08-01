/*
  O motivo do logo, em dois papéis.

  `Onda` é decorativa: separa seções e fecha estados vazios. Mesma construção
  da onda de proposta.html — listras mascaradas por uma elipse — para que o
  produto e o documento tenham o mesmo gesto.

  `OndaDados` é a assinatura: as mesmas barras, mas cada uma carrega um
  número. Ver OndaDados em @/components/financeiro/onda-do-mes.
*/

export function Onda({
  largura = "100%",
  altura = 14,
  cor = "var(--amber)",
  opacidade = 1,
}: {
  largura?: string;
  altura?: number;
  cor?: string;
  opacidade?: number;
}) {
  return (
    <div
      role="presentation"
      style={{
        width: largura,
        height: altura,
        opacity: opacidade,
        backgroundImage: `repeating-linear-gradient(90deg, ${cor} 0 2px, transparent 2px 6px)`,
        WebkitMaskImage:
          "radial-gradient(ellipse 60% 118% at 50% 100%, #000 0 42%, transparent 100%)",
        maskImage:
          "radial-gradient(ellipse 60% 118% at 50% 100%, #000 0 42%, transparent 100%)",
      }}
    />
  );
}
