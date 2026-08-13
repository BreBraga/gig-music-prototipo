import { describe, expect, it } from "vitest";
import {
  minutosDoDia,
  poligono,
  pontoNoCirculo,
  pontosParaAtributo,
  posicaoNaFaixa,
  tracoDeArco,
} from "./geometria";

describe("pontoNoCirculo", () => {
  it("põe a fração 0 no topo do círculo", () => {
    const p = pontoNoCirculo(50, 50, 10, 0);
    expect(p.x).toBeCloseTo(50);
    expect(p.y).toBeCloseTo(40);
  });

  it("gira no sentido horário — um quarto de volta cai à direita", () => {
    const p = pontoNoCirculo(50, 50, 10, 0.25);
    expect(p.x).toBeCloseTo(60);
    expect(p.y).toBeCloseTo(50);
  });

  it("meia volta cai embaixo", () => {
    const p = pontoNoCirculo(50, 50, 10, 0.5);
    expect(p.x).toBeCloseTo(50);
    expect(p.y).toBeCloseTo(60);
  });
});

describe("tracoDeArco", () => {
  it("divide a circunferência na fração pedida", () => {
    const volta = 2 * Math.PI * 16;
    const [traco, lacuna] = tracoDeArco(16, 0.25);
    expect(traco).toBeCloseTo(volta * 0.25);
    expect(lacuna).toBeCloseTo(volta * 0.75);
  });

  it("satura fração negativa em zero", () => {
    const [traco] = tracoDeArco(16, -3);
    expect(traco).toBe(0);
  });

  it("satura fração acima de 1 na volta inteira", () => {
    const volta = 2 * Math.PI * 16;
    const [traco, lacuna] = tracoDeArco(16, 4);
    expect(traco).toBeCloseTo(volta);
    expect(lacuna).toBeCloseTo(0);
  });
});

describe("poligono", () => {
  it("devolve um vértice por lado", () => {
    expect(poligono(50, 50, 20, 5)).toHaveLength(5);
  });

  it("começa no topo", () => {
    const [primeiro] = poligono(50, 50, 20, 5);
    expect(primeiro.x).toBeCloseTo(50);
    expect(primeiro.y).toBeCloseTo(30);
  });
});

describe("pontosParaAtributo", () => {
  it("junta os pares com vírgula e espaço, arredondados a duas casas", () => {
    const texto = pontosParaAtributo([
      { x: 1.005, y: 2 },
      { x: 3, y: 4.567 },
    ]);
    expect(texto).toBe("1,2 3,4.57");
  });
});

describe("minutosDoDia", () => {
  it("converte hora e minuto em minutos desde a meia-noite", () => {
    expect(minutosDoDia("00:00")).toBe(0);
    expect(minutosDoDia("14:30")).toBe(870);
    expect(minutosDoDia("23:59")).toBe(1439);
  });
});

describe("posicaoNaFaixa", () => {
  it("põe o início em 0% e o fim em 100%", () => {
    expect(posicaoNaFaixa("14:00", "14:00", "20:00")).toBe(0);
    expect(posicaoNaFaixa("20:00", "14:00", "20:00")).toBe(100);
  });

  it("põe o meio da faixa em 50%", () => {
    expect(posicaoNaFaixa("17:00", "14:00", "20:00")).toBeCloseTo(50);
  });

  it("satura o que cai fora da faixa", () => {
    expect(posicaoNaFaixa("08:00", "14:00", "20:00")).toBe(0);
    expect(posicaoNaFaixa("23:00", "14:00", "20:00")).toBe(100);
  });

  it("devolve 0 quando a faixa tem largura zero, em vez de dividir por zero", () => {
    expect(posicaoNaFaixa("14:00", "14:00", "14:00")).toBe(0);
  });
});
