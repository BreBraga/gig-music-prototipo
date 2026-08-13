/*
  A matemática dos gráficos.

  Vive separada dos componentes porque é a única parte do desenho que erra
  em silêncio: um sinal trocado não quebra a tela, só desenha o gráfico
  errado. Aqui dá para testar; dentro do JSX, não.
*/

export interface Ponto {
  x: number;
  y: number;
}

/**
 * Ponto na circunferência. `fracao` vai de 0 a 1, com 0 no topo e o giro
 * no sentido horário — a convenção que se lê num relógio, e não a do
 * cosseno, que começa à direita.
 */
export function pontoNoCirculo(
  cx: number,
  cy: number,
  raio: number,
  fracao: number,
): Ponto {
  const angulo = fracao * 2 * Math.PI - Math.PI / 2;
  return { x: cx + raio * Math.cos(angulo), y: cy + raio * Math.sin(angulo) };
}

/**
 * Traço e lacuna para o `stroke-dasharray` de um arco de rosca.
 * Fração fora de [0, 1] satura em vez de dar a volta.
 */
export function tracoDeArco(raio: number, fracao: number): [number, number] {
  const volta = 2 * Math.PI * raio;
  const traco = volta * Math.max(0, Math.min(1, fracao));
  return [traco, volta - traco];
}

/** Vértices de um polígono regular, o primeiro no topo. */
export function poligono(
  cx: number,
  cy: number,
  raio: number,
  lados: number,
): Ponto[] {
  return Array.from({ length: lados }, (_, i) =>
    pontoNoCirculo(cx, cy, raio, i / lados),
  );
}

/** Formato do atributo `points` de `<polygon>`. */
export function pontosParaAtributo(pontos: Ponto[]): string {
  return pontos.map((p) => `${arredonda(p.x)},${arredonda(p.y)}`).join(" ");
}

function arredonda(n: number) {
  return Math.round(n * 100) / 100;
}

/** "HH:MM" em minutos desde a meia-noite. */
export function minutosDoDia(hora: string): number {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

/**
 * Onde `hora` cai na faixa [inicio, fim], em porcentagem. Satura nas
 * pontas: aula que começou antes do expediente encosta em 0, não vaza
 * para a esquerda do gráfico.
 */
export function posicaoNaFaixa(
  hora: string,
  inicio: string,
  fim: string,
): number {
  const i = minutosDoDia(inicio);
  const f = minutosDoDia(fim);
  if (f === i) return 0;
  const h = minutosDoDia(hora);
  return Math.max(0, Math.min(100, ((h - i) / (f - i)) * 100));
}
