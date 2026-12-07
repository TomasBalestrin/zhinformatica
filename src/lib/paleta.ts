import { TEMA_PADRAO, temaDoMatiz, type Tema } from "./cores";
import type { Produto } from "./tipos";

/**
 * Lê o matiz dominante da foto de cada produto, no servidor, para a vitrine
 * já chegar ao navegador com o tema pronto.
 *
 * Decodificar a imagem inteira seria caro; basta amostrar os bytes do JPEG/PNG
 * entregues pelo Supabase com um redimensionamento agressivo.
 */
export async function temasDosProdutos(produtos: Produto[]): Promise<Tema[]> {
  return Promise.all(produtos.map((p) => temaDoProduto(p)));
}

async function temaDoProduto(produto: Produto): Promise<Tema> {
  if (!produto.imagem_url) return TEMA_PADRAO;

  try {
    const resposta = await fetch(produto.imagem_url, {
      next: { revalidate: 86400 },
    });
    if (!resposta.ok) return TEMA_PADRAO;

    const bruto = Buffer.from(await resposta.arrayBuffer());

    // Reduz a 24x24 e lê os pixels de verdade: ler bytes comprimidos
    // devolvia ruído, não cor.
    const sharp = (await import("sharp")).default;
    const { data, info } = await sharp(bruto)
      .resize(24, 24, { fit: "inside" })
      .flatten({ background: "#ffffff" })
      .raw()
      .toBuffer({ resolveWithObject: true });

    const medida = matizDominante(data, info.channels);
    return medida ? temaDoMatiz(medida.matiz, medida.saturacao) : TEMA_PADRAO;
  } catch {
    return TEMA_PADRAO;
  }
}

/**
 * Procura o matiz mais presente entre os pixels, ignorando os quase-cinzas:
 * num produto sobre fundo branco, eles são a maior parte da imagem e
 * esconderiam a cor real do objeto.
 */
function matizDominante(
  pixels: Buffer,
  canais: number
): { matiz: number; saturacao: number } | null {
  const baldes = new Array(12).fill(0);
  const somaSat = new Array(12).fill(0);
  let coloridos = 0;

  for (let i = 0; i + canais - 1 < pixels.length; i += canais) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;

    if (delta < 25 || max < 35 || max > 250) continue;

    let h: number;
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
    h = (h * 60 + 360) % 360;

    const l = (max + min) / 2 / 255;
    const s = (delta / 255 / Math.max(0.001, 1 - Math.abs(2 * l - 1))) * 100;

    const balde = Math.floor(h / 30) % 12;
    baldes[balde]++;
    somaSat[balde] += Math.min(100, s);
    coloridos++;
  }

  // Produto quase sem cor (branco, prata, preto) fica no tema da marca.
  if (coloridos < 12) return null;

  let melhor = 0;
  for (let i = 1; i < 12; i++) if (baldes[i] > baldes[melhor]) melhor = i;

  return {
    matiz: melhor * 30 + 15,
    saturacao: somaSat[melhor] / baldes[melhor],
  };
}
