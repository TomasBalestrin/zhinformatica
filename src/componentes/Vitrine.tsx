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
      className="vitrine relative overflow-hidden"
      style={
        {
          "--v-fundoA": tema.fundoA,
          "--v-fundoB": tema.fundoB,
          "--v-brilho": tema.brilho,
          "--v-acento": tema.acento,
        } as React.CSSProperties
      }
    >
      <div className="relative mx-auto flex min-h-[86vh] max-w-6xl flex-col justify-center px-4 py-20">
        {/* nome gigante ao fundo */}
        <NomeGigante texto={produto.nome} chave={produto.id} />

        <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1fr_minmax(0,380px)]">
          {/* foto */}
          <div className="vitrine-foto relative mx-auto aspect-square w-full max-w-[420px] overflow-hidden rounded-full">
            {anterior !== null && produtos[anterior]?.imagem_url && (
              <Image
                key={`sai-${produtos[anterior].id}`}
                src={produtos[anterior].imagem_url}
                alt=""
                fill
                sizes="420px"
                aria-hidden="true"
                className="vitrine-sai object-contain"
                style={
                  { "--dir": String(-direcao) } as React.CSSProperties
                }
              />
            )}
            {produto.imagem_url ? (
              <Image
                key={`entra-${produto.id}`}
                src={produto.imagem_url}
                alt={produto.nome}
                fill
                priority
                sizes="420px"
                className="vitrine-entra object-contain"
                style={{ "--dir": String(direcao) } as React.CSSProperties}
              />
            ) : (
              <div className="grid h-full place-items-center text-white/15">
                <span className="olho">Sem foto</span>
              </div>
            )}
          </div>

          {/* ficha do produto */}
          <div className="text-center lg:text-left">
            <p className="olho text-[color:var(--v-acento)]">
              {String(indice + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </p>

            <h2 className="titulo mt-5 text-[24px] text-white sm:text-[30px]">
              {produto.nome}
            </h2>

            {produto.descricao && (
              <p className="mx-auto mt-4 line-clamp-3 max-w-sm text-[13.5px] font-light leading-relaxed text-white/55 lg:mx-0">
                {resumir(produto.descricao)}
              </p>
            )}

            <p
              className={`mt-6 ${
                produto.preco
                  ? "text-[26px] font-normal text-[color:var(--v-acento)]"
                  : "olho text-white/50"
              }`}
            >
              {formatarPreco(produto.preco)}
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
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
          </div>
        </div>

        {/* seletor */}
        {total > 1 && (
          <div className="relative z-10 mt-14 flex items-center justify-center gap-5">
            <Seta
              dir={-1}
              desabilitada={indice === 0}
              aoClicar={() => passo(-1)}
            />

            <div className="sem-barra flex max-w-[460px] gap-3 overflow-x-auto px-1 py-1">
              {produtos.map((p, i) => (
                <button
                  key={p.id}
                  onClick={() => ir(i, i > indice ? 1 : -1)}
                  aria-label={p.nome}
                  aria-current={i === indice}
                  className={`relative size-16 shrink-0 overflow-hidden border transition ${
                    i === indice
                      ? "border-[color:var(--v-acento)] bg-white/10"
                      : "border-white/10 bg-white/[0.03] hover:border-white/30"
                  }`}
                >
                  {p.imagem_url && (
                    <Image
                      src={p.imagem_url}
                      alt=""
                      fill
                      sizes="64px"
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
      </div>
    </section>
  );
}

/**
 * Fichas técnicas coladas no cadastro passam de mil caracteres e tomariam
 * a tela inteira. Na vitrine mostramos só a abertura.
 */
function resumir(texto: string): string {
  const limpo = texto.replace(/\s+/g, " ").trim();
  if (limpo.length <= 150) return limpo;
  const corte = limpo.slice(0, 150);
  const ultimo = corte.lastIndexOf(" ");
  return `${corte.slice(0, ultimo > 100 ? ultimo : 150)}…`;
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
  const palavras = texto.split(" ").slice(0, 3);
  let n = 0;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-center overflow-hidden px-4"
    >
      <p className="titulo flex flex-wrap justify-center gap-x-[0.25em] text-[12vw] leading-[0.95] text-white/[0.055]">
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
