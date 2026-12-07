/**
 * Paletas da vitrine.
 *
 * Cada produto recebe um clima próprio e a tela inteira muda com ele —
 * fundo, texto e acento. Os tons seguem o mesmo desenho: médio no topo,
 * uma faixa clara no meio e médio embaixo, com o produto recortado por cima.
 */
export type Tema = {
  fundoA: string;
  fundoB: string;
  fundoFundo: string;
  brilho: string;
  tinta: string;
  suave: string;
  acento: string;
  sombra: string;
};

export const TEMAS: Tema[] = [
  // Oliva
  {
    fundoA: "#BFAF78", fundoB: "#EFE6C6", fundoFundo: "#9A8A50",
    brilho: "#FBF6E2", tinta: "#33300F", suave: "#57532A",
    acento: "#5F6A2E", sombra: "#3D3510",
  },
  // Areia
  {
    fundoA: "#D2A47A", fundoB: "#F4DEC4", fundoFundo: "#B07E52",
    brilho: "#FFF0DE", tinta: "#3B2416", suave: "#6A4630",
    acento: "#7A4A2A", sombra: "#5A3418",
  },
  // Gelo
  {
    fundoA: "#9AA8BD", fundoB: "#E2E8F1", fundoFundo: "#6F7F99",
    brilho: "#F2F6FB", tinta: "#1E2A44", suave: "#3E4E6A",
    acento: "#2E4A7A", sombra: "#1E2A44",
  },
  // Brasa
  {
    fundoA: "#EC8961", fundoB: "#FBCDAA", fundoFundo: "#CD5C34",
    brilho: "#FFE2C8", tinta: "#2A1A14", suave: "#5A3426",
    acento: "#C2461A", sombra: "#78280E",
  },
  // Água
  {
    fundoA: "#7DB4D6", fundoB: "#DDEFF8", fundoFundo: "#4C8DB8",
    brilho: "#F0FAFF", tinta: "#12304A", suave: "#2D5470",
    acento: "#1E6E74", sombra: "#12304A",
  },
  // Lavanda
  {
    fundoA: "#AA97DD", fundoB: "#E8DFF8", fundoFundo: "#8670C4",
    brilho: "#F6F1FF", tinta: "#2A1E52", suave: "#4C3E7A",
    acento: "#6A4FB8", sombra: "#2A1E52",
  },
  // Rosé
  {
    fundoA: "#E99CB1", fundoB: "#FBDDE6", fundoFundo: "#CC6F8A",
    brilho: "#FFF0F4", tinta: "#4A1626", suave: "#7A3A4E",
    acento: "#D0607A", sombra: "#6E2238",
  },
  // Grafite
  {
    fundoA: "#A9A9A9", fundoB: "#EFEFEF", fundoFundo: "#858585",
    brilho: "#FFFFFF", tinta: "#151515", suave: "#444444",
    acento: "#2B2B2B", sombra: "#111111",
  },
];

/** Sempre o mesmo tema para o mesmo produto, mesmo mudando a ordem. */
export function temaPorIndice(i: number): Tema {
  return TEMAS[i % TEMAS.length];
}
