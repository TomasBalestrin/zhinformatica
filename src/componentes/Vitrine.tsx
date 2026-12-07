"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";
import { formatarPreco, linkWhatsApp, mensagemProduto } from "@/lib/formato";
import { TEMA_PADRAO, type Tema } from "@/lib/cores";
import type { Produto } from "@/lib/tipos";

const PASSO_MS = 1100; // intervalo mínimo entre trocas
const SAIDA_MS = 360; // a foto antiga sai antes da nova entrar
const ENTRADA_MS = 760;

export function Vitrine({
  produtos,
  temas,
  whatsapp,
}: {
  produtos: Produto[];
  temas: Tema[];
  whatsapp: string;
}) {
  const [indice, setIndice] = useState(0);
  const [anterior, setAnterior] = useState<number | null>(null);
  const [direcao, setDirecao] = useState(1);
  const palcoRef = useRef<HTMLDivElement>(null);
  const ultimoPasso = useRef(0);

  const total = produtos.length;
  const produto = produtos[indice];
  const tema = temas[indice] ?? TEMA_PADRAO;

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

  const passo = useCallback(
    (dir: number) => ir(indice + dir, dir),
    [ir, indice]
  );

  /**
   * Roda do mouse: um produto por gesto.
   *
   * Um giro de roda dispara vários eventos em sequência; sem a janela de
   * tempo a vitrine passaria cinco produtos de uma vez. Só prendemos a
   * rolagem enquanto houver para onde ir, senão a página trava no hero.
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

      // Na ponta da lista a página volta a rolar normalmente.
      const naPonta =
        (dir > 0 && indice === total - 1) || (dir < 0 && indice === 0);
      if (naPonta) return;

      e.preventDefault();
      if (Date.now() - ultimoPasso.current < PASSO_MS) return;
      passo(dir);
    }

    palco.addEventListener("wheel", aoGirar, { passive: false });
    return () => palco.removeEventListener("wheel", aoGirar);
  }, [indice, passo, total]);

  // Setas do teclado.
  useEffect(() => {
    function aoTeclar(e: KeyboardEvent) {
      if (e.key === "ArrowRight") passo(1);
      if (e.key === "ArrowLeft") passo(-1);
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [passo]);

  // Deslizar com o dedo.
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
      className="vitrine relative flex min-h-[92vh] flex-col overflow-hidden pt-4"
      style={
        {
          "--v-fundoA": tema.fundoA,
          "--v-fundoB": tema.fundoB,
          "--v-brilho": tema.brilho,
          "--v-acento": tema.acento,
        } as React.CSSProperties
      }
    >
      {/* ficha discreta no canto: o produto é que ocupa a cena */}
      <div className="relative z-20 mx-auto flex w-full max-w-6xl items-start justify-between gap-6 px-4 pt-8">
        <p className="olho text-[color:var(--v-acento)]">
          {String(indice + 1).padStart(2, "0")}
          <span className="text-white/25"> / {String(total).padStart(2, "0")}</span>
        </p>

        <div className="max-w-[260px] text-right">
          <h2 className="olho text-white/80">{produto.nome}</h2>
          {produto.descricao && (
            <p className="mt-3 line-clamp-2 text-[12px] font-light leading-relaxed text-white/40">
              {resumir(produto.descricao)}
            </p>
          )}
        </div>
      </div>

      {/* o palco do produto */}
      <div className="relative flex flex-1 items-center justify-center">
        <NomeGigante texto={produto.nome} chave={produto.id} />

        {/* sombra no chão, ancorando o produto */}
        <div
          aria-hidden="true"
          className="vitrine-chao absolute left-1/2 top-[58%] -translate-x-1/2"
        />

        <div className="vitrine-produto relative aspect-square w-[min(74vw,430px)]">
          {anterior !== null && produtos[anterior]?.imagem_url && (
            <Image
              key={`sai-${produtos[anterior].id}`}
              src={produtos[anterior].imagem_url}
              alt=""
              fill
              sizes="430px"
              aria-hidden="true"
              className="vitrine-sai object-contain"
              style={{ "--dir": String(-direcao) } as React.CSSProperties}
            />
          )}
          {produto.imagem_url ? (
            <Image
              key={`entra-${produto.id}`}
              src={produto.imagem_url}
              alt={produto.nome}
              fill
              priority
              sizes="430px"
              className="vitrine-entra object-contain"
              style={{ "--dir": String(direcao) } as React.CSSProperties}
            />
          ) : (
            <div className="grid h-full place-items-center text-white/15">
              <span className="olho">Sem foto</span>
            </div>
          )}
        </div>
      </div>

      {/* preço e ações, embaixo */}
      <div className="relative z-20 mx-auto flex w-full max-w-6xl flex-col items-center gap-7 px-4 pb-8">
        <p
          className={
            produto.preco
              ? "text-[30px] font-normal leading-none text-[color:var(--v-acento)]"
              : "olho text-white/50"
          }
        >
          {formatarPreco(produto.preco)}
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          <a
            href={zap}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-cheio !inline-flex items-center gap-2.5"
          >
            <MessageCircle className="size-4" />
            Tenho interesse
          </a>
          <Link href="/produtos" className="btn btn-vazio">
            Ver catálogo
          </Link>
        </div>

        {/* seletor */}
        {total > 1 && (
          <div className="flex items-center gap-5">
            <Seta dir={-1} desabilitada={indice === 0} aoClicar={() => passo(-1)} />

            <div className="sem-barra flex max-w-[380px] gap-3 overflow-x-auto px-1 py-2">
              {produtos.map((p, i) => (
                <button
                  key={p.id}
                  onClick={() => ir(i, i > indice ? 1 : -1)}
                  aria-label={p.nome}
                  aria-current={i === indice}
                  className={`relative size-14 shrink-0 overflow-hidden rounded-full border transition ${
                    i === indice
                      ? "-translate-y-1.5 border-[color:var(--v-acento)] bg-white/12"
                      : "border-white/10 bg-white/[0.03] hover:border-white/30"
                  }`}
                >
                  {p.imagem_url && (
                    <Image
                      src={p.imagem_url}
                      alt=""
                      fill
                      sizes="56px"
                      className="object-contain p-1.5"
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
      </div>
    </section>
  );
}

/**
 * Fichas técnicas coladas no cadastro passam de mil caracteres. Na vitrine
 * o produto é o protagonista, então o texto só dá o contexto.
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
      className="grid size-10 shrink-0 place-items-center border border-white/15 text-white/70 transition hover:border-white/40 hover:text-white disabled:opacity-25"
    >
      <Icone className="size-4" />
    </button>
  );
}

/** Nome do produto em letras grandes atrás da foto, cada letra entrando em sequência. */
function NomeGigante({ texto, chave }: { texto: string; chave: string }) {
  const palavras = texto.split(" ").slice(0, 2);
  let n = 0;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-center overflow-hidden px-4"
    >
      <p className="titulo flex flex-wrap justify-center gap-x-[0.22em] text-[15vw] leading-[0.88] text-white/[0.07]">
        {palavras.map((palavra, pi) => (
          <span key={`${chave}-${pi}`} className="inline-flex overflow-hidden">
            {palavra.split("").map((letra, li) => (
              <span
                key={li}
                className="vitrine-letra inline-block"
                style={{ animationDelay: `${(n++) * 28}ms` }}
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
