/**
 * Paleta derivada da foto do produto.
 *
 * O tema de cada item nasce da cor dominante da própria imagem, então a
 * vitrine muda de clima sozinha conforme o catálogo cresce — sem ninguém
 * precisar escolher cor no painel.
 */
export type Tema = {
  fundoA: string;
  fundoB: string;
  brilho: string;
  acento: string;
};

/** Paleta usada quando o produto não tem foto, nas cores da marca. */
export const TEMA_PADRAO: Tema = {
  fundoA: "#0a0f1f",
  fundoB: "#131c3a",
  brilho: "#1c2bb8",
  acento: "#fd7b37",
};

function hslParaHex(h: number, s: number, l: number): string {
  const a = (s * Math.min(l, 1 - l)) / 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const cor = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * cor)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/**
 * Monta o tema a partir de um matiz (0-360) e da saturação medidos na foto.
 * Mantemos o fundo escuro e dessaturado: a foto é que precisa brilhar.
 */
export function temaDoMatiz(matiz: number, saturacao: number): Tema {
  const s = Math.min(55, Math.max(18, saturacao));
  return {
    fundoA: hslParaHex(matiz, s * 0.5, 7),
    fundoB: hslParaHex(matiz, s * 0.6, 16),
    brilho: hslParaHex(matiz, s, 32),
    acento: hslParaHex(matiz, Math.max(60, s + 25), 62),
  };
}
