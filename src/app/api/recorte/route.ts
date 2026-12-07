import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const revalidate = 86400;

/**
 * Entrega a foto do produto sem o fundo branco.
 *
 * As fotos de catálogo vêm sobre fundo branco sólido; na vitrine escura isso
 * vira um retângulo. Aqui o branco é apagado a partir das bordas — só o que
 * está conectado à moldura some, então um produto branco no centro continua
 * inteiro.
 */
export async function GET(requisicao: Request) {
  const { searchParams } = new URL(requisicao.url);
  const origem = searchParams.get("url");

  if (!origem || !origem.startsWith("http")) {
    return NextResponse.json({ erro: "url ausente" }, { status: 400 });
  }

  try {
    const resposta = await fetch(origem, { next: { revalidate: 86400 } });
    if (!resposta.ok) return NextResponse.redirect(origem);

    const sharp = (await import("sharp")).default;
    const bruto = Buffer.from(await resposta.arrayBuffer());

    // Foto já recortada passa direto: mexer nela só pioraria.
    const meta = await sharp(bruto).metadata();
    if (meta.hasAlpha) {
      const png = await sharp(bruto).trim({ threshold: 2 }).png().toBuffer();
      return new NextResponse(new Uint8Array(png), {
        headers: {
          "Content-Type": "image/png",
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }

    const { data, info } = await sharp(bruto)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const { width: w, height: h, channels: c } = info;
    const recortado = apagarFundo(data, w, h, c);

    const png = await sharp(recortado, {
      raw: { width: w, height: h, channels: 4 },
    })
      .png({ compressionLevel: 9 })
      .toBuffer();

    return new NextResponse(new Uint8Array(png), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.redirect(origem);
  }
}

/**
 * Apaga o branco ligado à borda, por preenchimento a partir da moldura.
 *
 * Varrer a imagem inteira apagaria também o branco do próprio produto — o
 * corpo do PS5, por exemplo. Partindo das bordas, só o fundo é alcançado.
 */
function apagarFundo(
  pixels: Buffer,
  w: number,
  h: number,
  c: number
): Buffer {
  const saida = Buffer.alloc(w * h * 4);
  for (let i = 0, j = 0; i < pixels.length; i += c, j += 4) {
    saida[j] = pixels[i];
    saida[j + 1] = pixels[i + 1];
    saida[j + 2] = pixels[i + 2];
    saida[j + 3] = c === 4 ? pixels[i + 3] : 255;
  }

  /**
   * Só o branco puro e neutro vira fundo. Um limite mais frouxo mordia o
   * corpo do produto quando ele próprio é branco — o console do PS5, por
   * exemplo, encosta no fundo e seria apagado junto.
   */
  const claro = (p: number) => {
    const r = saida[p];
    const g = saida[p + 1];
    const b = saida[p + 2];
    if (r < 246 || g < 246 || b < 246) return false;
    // Sombras e reflexos do produto têm leve matiz; o fundo é neutro.
    return Math.max(r, g, b) - Math.min(r, g, b) <= 4;
  };

  const visitado = new Uint8Array(w * h);
  const fila: number[] = [];

  const enfileirar = (x: number, y: number) => {
    const idx = y * w + x;
    if (visitado[idx]) return;
    visitado[idx] = 1;
    if (claro(idx * 4)) fila.push(idx);
  };

  for (let x = 0; x < w; x++) {
    enfileirar(x, 0);
    enfileirar(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    enfileirar(0, y);
    enfileirar(w - 1, y);
  }

  /**
   * O preenchimento para na primeira coluna/linha onde o produto encosta.
   *
   * Produtos brancos — o console do PS5 é rgb(255,255,255), idêntico ao
   * fundo — não se distinguem por cor. Limitando o avanço ao retângulo
   * livre de produto, o fundo sai sem morder a peça.
   */
  const limite = margemSegura(saida, w, h);

  while (fila.length > 0) {
    const idx = fila.pop()!;
    const x = idx % w;
    const y = (idx / w) | 0;

    if (
      x >= limite.x0 &&
      x <= limite.x1 &&
      y >= limite.y0 &&
      y <= limite.y1
    ) {
      continue;
    }

    saida[idx * 4 + 3] = 0;

    if (x > 0) enfileirar(x - 1, y);
    if (x < w - 1) enfileirar(x + 1, y);
    if (y > 0) enfileirar(x, y - 1);
    if (y < h - 1) enfileirar(x, y + 1);
  }

  // Dentro da área protegida o fundo continua branco. Esmaecer as margens
  // dissolve o retângulo no palco sem tocar no produto.
  esmaecerMargens(saida, w, h, limite);
  suavizarBorda(saida, w, h);
  return saida;
}

/**
 * Faz o branco protegido desaparecer aos poucos em direção às bordas.
 *
 * Produtos brancos sobre fundo branco não podem ser recortados por cor
 * (o corpo do PS5 é rgb(255,255,255), igual ao fundo). Em vez de morder a
 * peça, a moldura some num degradê — o retângulo deixa de aparecer.
 */
function esmaecerMargens(
  px: Buffer,
  w: number,
  h: number,
  limite: { x0: number; y0: number; x1: number; y1: number }
) {
  if (limite.x1 < 0) return;

  const faixa = Math.round(Math.min(w, h) * 0.34);
  if (faixa < 2) return;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (px[i + 3] === 0) continue;
      // Só o branco puro desvanece; o produto fica intacto.
      if (px[i] < 246 || px[i + 1] < 246 || px[i + 2] < 246) continue;

      const dist = Math.min(x, y, w - 1 - x, h - 1 - y);
      if (dist >= faixa) continue;

      px[i + 3] = Math.round(255 * (dist / faixa) ** 2.2);
    }
  }
}

/**
 * Retângulo que envolve tudo o que não é branco puro — ou seja, o produto
 * e suas sombras. O fundo só é apagado fora dele.
 */
function margemSegura(px: Buffer, w: number, h: number) {
  let x0 = w;
  let y0 = h;
  let x1 = -1;
  let y1 = -1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (px[i] >= 246 && px[i + 1] >= 246 && px[i + 2] >= 246) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }

  if (x1 < 0) return { x0: 0, y0: 0, x1: -1, y1: -1 };

  // Uma folga pequena evita cortar o contorno claro do produto.
  const folga = Math.round(Math.max(w, h) * 0.015);
  return {
    x0: Math.max(0, x0 - folga),
    y0: Math.max(0, y0 - folga),
    x1: Math.min(w - 1, x1 + folga),
    y1: Math.min(h - 1, y1 + folga),
  };
}

/** Tira o halo branco que sobra no contorno depois do recorte. */
function suavizarBorda(px: Buffer, w: number, h: number) {
  const copia = Buffer.from(px);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = (y * w + x) * 4;
      if (copia[i + 3] === 0) continue;

      let vizinhosVazios = 0;
      for (const d of [-4, 4, -w * 4, w * 4]) {
        if (copia[i + d + 3] === 0) vizinhosVazios++;
      }
      if (vizinhosVazios > 0) {
        px[i + 3] = Math.round(255 * (1 - vizinhosVazios / 5));
      }
    }
  }
}
