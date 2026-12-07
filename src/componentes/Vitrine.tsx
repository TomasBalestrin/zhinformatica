"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";
import { formatarPreco, linkWhatsApp, mensagemProduto } from "@/lib/formato";
import { temaPorIndice } from "@/lib/cores";
import type { Produto } from "@/lib/tipos";

const PASSO_MS = 900;
const SAIDA_MS = 380;
const ENTRADA_MS = 820;

/** A foto chega sem o fundo branco, recortada no servidor. */
function recorte(url: string) {
  return `/api/recorte?url=${encodeURIComponent(url)}`;
}

export function Vitrine({
  produtos,
  whatsapp,
}: {
  produtos: Produto[];
  whatsapp: string;
}) {
  const [indice, setIndice] = useState(0);
  const [anterior, setAnterior] = useState<number | null>(null);
  const [direcao, setDirecao] = useState(1);
  const palcoRef = useRef<HTMLElement>(null);
  const ultimoPasso = useRef(0);

  const total = produtos.length;
  const produto = produtos[indice];
  const tema = temaPorIndice(indice);

  const ir = useCallback(
    (destino: number, dir: number) => {
      if (destino < 0 || destino >= total || destino === indice) return;
      ultimoPasso.current = Date.now();
      setDirecao(dir);
      setAnterior(indice);
      setIndice(destino);
      window.setTimeout(() => setAnterior(null), SAIDA_MS + ENTRADA_MS);
    },
    [indice, total]
  );

  const passo = useCallback((dir: number) => ir(indice + dir, dir), [ir, indice]);

  /**
   * Roda do mouse: um produto por gesto. Na ponta da lista a rolagem volta
   * a ser da página, senão o visitante fica preso na vitrine.
   */
  useEffect(() => {
    if (total < 2) return;
    const palco = palcoRef.current;
    if (!palco) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(min-width: 768px)").matches) return;

    function aoGirar(e: WheelEvent) {
      const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const dir = Math.sign(d);
      if (dir === 0) return;
      if ((dir > 0 && indice === total - 1) || (dir < 0 && indice === 0)) return;

      e.preventDefault();
      if (Date.now() - ultimoPasso.current < PASSO_MS) return;
      passo(dir);
    }

    palco.addEventListener("wheel", aoGirar, { passive: false });
    return () => palco.removeEventListener("wheel", aoGirar);
  }, [indice, passo, total]);

  /**
   * Publica o tema no <html> para o cabeçalho acompanhar a cor da tela.
   * Ele é irmão da vitrine, então não herda as variáveis daqui.
   */
  useEffect(() => {
    const raiz = document.documentElement;
    const chaves: [string, string][] = [
      ["--t-fundoA", tema.fundoA],
      ["--t-fundoB", tema.fundoB],
      ["--t-tinta", tema.tinta],
      ["--t-suave", tema.suave],
      ["--t-acento", tema.acento],
    ];
    chaves.forEach(([k, v]) => raiz.style.setProperty(k, v));
    raiz.classList.add("tem-vitrine");

    // Acompanha a barra de status do navegador no celular.
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", tema.fundoA);

    return () => {
      raiz.classList.remove("tem-vitrine");
      chaves.forEach(([k]) => raiz.style.removeProperty(k));
    };
  }, [tema]);

  useEffect(() => {
    function aoTeclar(e: KeyboardEvent) {
      if (e.key === "ArrowRight") passo(1);
      if (e.key === "ArrowLeft") passo(-1);
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [passo]);

  useEffect(() => {
    const palco = palcoRef.current;
    if (!palco) return;
    let x0 = 0;
    let y0 = 0;

    function aoTocar(e: TouchEvent) {
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
    }
    function aoSoltar(e: TouchEvent) {
      const dx = e.changedTouches[0].clientX - x0;
      const dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) passo(dx < 0 ? 1 : -1);
    }

    palco.addEventListener("touchstart", aoTocar, { passive: true });
    palco.addEventListener("touchend", aoSoltar, { passive: true });
    return () => {
      palco.removeEventListener("touchstart", aoTocar);
      palco.removeEventListener("touchend", aoSoltar);
    };
  }, [passo]);

  if (total === 0) return null;

  const zap = linkWhatsApp(whatsapp, mensagemProduto(produto));

  return (
    <section
      ref={palcoRef}
      className="vitrine relative flex min-h-[100svh] flex-col overflow-hidden"
      style={
        {
          "--v-fundoA": tema.fundoA,
          "--v-fundoB": tema.fundoB,
          "--v-fundoFundo": tema.fundoFundo,
          "--v-brilho": tema.brilho,
          "--v-tinta": tema.tinta,
          "--v-suave": tema.suave,
          "--v-acento": tema.acento,
          "--v-sombra": tema.sombra,
        } as React.CSSProperties
      }
    >
      {/* ficha do produto, discreta no topo */}
      <div className="relative z-20 mx-auto flex w-full max-w-6xl items-start justify-between gap-6 px-5 pt-20 sm:pt-24">
        <p className="olho text-[color:var(--v-suave)]">
          {String(indice + 1).padStart(2, "0")}
          <span className="opacity-40"> / {String(total).padStart(2, "0")}</span>
        </p>

        <div className="max-w-[240px] text-right">
          <p className="olho text-[color:var(--v-tinta)]">{produto.nome}</p>
          {produto.descricao && (
            <p className="mt-2.5 line-clamp-2 text-[12px] font-light leading-relaxed text-[color:var(--v-suave)]">
              {resumir(produto.descricao)}
            </p>
          )}
        </div>
      </div>

      {/* o produto */}
      <div className="relative flex flex-1 items-center justify-center px-5">
        <NomeAoFundo texto={produto.nome} chave={produto.id} />

        <div
          aria-hidden="true"
          className="vitrine-chao absolute left-1/2 top-[64%] -translate-x-1/2"
        />

        <div className="relative aspect-square w-[min(68vw,400px)]">
          {anterior !== null && produtos[anterior]?.imagem_url && (
            <Image
              key={`sai-${produtos[anterior].id}`}
              src={recorte(produtos[anterior].imagem_url)}
              alt=""
              fill
              sizes="400px"
              unoptimized
              aria-hidden="true"
              className="vitrine-sai object-contain"
              style={{ "--dir": String(-direcao) } as React.CSSProperties}
            />
          )}
          {produto.imagem_url ? (
            <Image
              key={`entra-${produto.id}`}
              src={recorte(produto.imagem_url)}
              alt={produto.nome}
              fill
              priority
              sizes="400px"
              unoptimized
              className="vitrine-entra object-contain"
              style={{ "--dir": String(direcao) } as React.CSSProperties}
            />
          ) : (
            <div className="grid h-full place-items-center">
              <span className="olho text-[color:var(--v-suave)]">Sem foto</span>
            </div>
          )}
        </div>
      </div>

      {/* seletor e ações */}
      <div className="relative z-20 mx-auto flex w-full max-w-6xl flex-col items-center gap-6 px-5 pb-8">
        {total > 1 && (
          <div className="flex items-center gap-4">
            <Seta dir={-1} desabilitada={indice === 0} aoClicar={() => passo(-1)} />

            <div className="sem-barra flex max-w-[400px] items-end gap-3 overflow-x-auto px-1 py-2">
              {produtos.map((p, i) => (
                <button
                  key={p.id}
                  onClick={() => ir(i, i > indice ? 1 : -1)}
                  aria-label={p.nome}
                  aria-current={i === indice}
                  className={`vitrine-mini relative size-[62px] shrink-0 rounded-full transition-transform duration-500 ${
                    i === indice ? "-translate-y-3 scale-90" : "hover:scale-105"
                  }`}
                >
                  {p.imagem_url && (
                    <Image
                      src={recorte(p.imagem_url)}
                      alt=""
                      fill
                      sizes="62px"
                      unoptimized
                      className="object-contain p-2"
                    />
                  )}
                </button>
              ))}
            </div>

            <Seta
              dir={1}
              desabilitada={indice === total - 1}
              aoClicar={() => passo(1)}
            />
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-4">
          <p
            className={
              produto.preco
                ? "text-[26px] font-normal leading-none text-[color:var(--v-tinta)]"
                : "olho text-[color:var(--v-suave)]"
            }
          >
            {formatarPreco(produto.preco)}
          </p>

          <a
            href={zap}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-v btn-v-cheio !inline-flex items-center gap-2.5"
          >
            <MessageCircle className="size-4" />
            Tenho interesse
          </a>
          <Link href="/produtos" className="btn-v btn-v-vazio">
            Ver catálogo
          </Link>
        </div>
      </div>
    </section>
  );
}

/**
 * Fichas técnicas coladas no cadastro passam de mil caracteres. Aqui o
 * produto é o protagonista, então o texto só dá contexto.
 */
function resumir(texto: string): string {
  const limpo = texto.replace(/\s+/g, " ").trim();
  if (limpo.length <= 110) return limpo;
  const corte = limpo.slice(0, 110);
  const ultimo = corte.lastIndexOf(" ");
  return `${corte.slice(0, ultimo > 70 ? ultimo : 110)}…`;
}

function Seta({
  dir,
  desabilitada,
  aoClicar,
}: {
  dir: number;
  desabilitada: boolean;
  aoClicar: () => void;
}) {
  const Icone = dir > 0 ? ChevronRight : ChevronLeft;
  return (
    <button
      onClick={aoClicar}
      disabled={desabilitada}
      aria-label={dir > 0 ? "Próximo produto" : "Produto anterior"}
      className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-[color:var(--v-tinta)] shadow-md transition hover:scale-110 disabled:opacity-25 disabled:hover:scale-100"
    >
      <Icone className="size-4" />
    </button>
  );
}

/** Nome do produto em letras grandes atrás da foto, entrando em sequência. */
function NomeAoFundo({ texto, chave }: { texto: string; chave: string }) {
  const palavras = texto.split(" ").slice(0, 2);
  let n = 0;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-center overflow-hidden px-4"
    >
      <p className="titulo flex flex-wrap justify-center gap-x-[0.2em] text-[13vw] leading-[0.88] text-white/90">
        {palavras.map((palavra, pi) => (
          <span key={`${chave}-${pi}`} className="inline-flex overflow-hidden">
            {palavra.split("").map((letra, li) => (
              <span
                key={li}
                className="vitrine-letra inline-block"
                style={{ animationDelay: `${n++ * 30}ms` }}
              >
                {letra}
              </span>
            ))}
          </span>
        ))}
      </p>
    </div>
  );
}
