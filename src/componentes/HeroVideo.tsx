"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ChevronDown } from "lucide-react";

/**
 * Hero com vídeo controlado pelo scroll.
 *
 * Em vez de tocar sozinho, o vídeo avança e volta conforme a rolagem: a
 * posição dentro da seção vira o `currentTime`. O arquivo é baixado inteiro
 * como blob antes de começar — este vídeo tem só um keyframe, então buscar
 * pela rede a cada quadro ficaria travado.
 *
 * Em telas pequenas e com "reduzir movimento" ligado, o vídeo toca em laço
 * normalmente: prender a rolagem no celular atrapalha mais do que impressiona.
 */
export function HeroVideo({
  titulo,
  destaque,
  descricao,
  acoes,
}: {
  titulo: string;
  destaque: string;
  descricao: string;
  acoes: React.ReactNode;
}) {
  const secaoRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [pronto, setPronto] = useState(false);

  /**
   * Telas pequenas e "reduzir movimento" tocam o vídeo em laço: prender a
   * rolagem no celular atrapalha mais do que impressiona. Lido na montagem
   * com useSyncExternalStore para o servidor renderizar o modo simples.
   */
  const scrubbing = useSyncExternalStore(
    assinarMidia,
    () =>
      window.matchMedia("(min-width: 768px)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

  // Carrega o vídeo conforme o modo.
  useEffect(() => {
    const podeScrub = scrubbing;
    const video = videoRef.current;
    if (!video) return;

    let urlBlob: string | null = null;
    let cancelado = false;

    async function carregar() {
      if (!video) return;

      if (!podeScrub) {
        video.src = "/hero-laptop.mp4";
        video.loop = true;
        video.play().catch(() => {});
        setPronto(true);
        return;
      }

      try {
        const resposta = await fetch("/hero-laptop.mp4");
        const blob = await resposta.blob();
        if (cancelado) return;
        urlBlob = URL.createObjectURL(blob);
        video.src = urlBlob;
      } catch {
        // Sem blob o scrub engasga, mas é melhor que hero vazio.
        video.src = "/hero-laptop.mp4";
      }
      setPronto(true);
    }

    carregar();

    return () => {
      cancelado = true;
      if (urlBlob) URL.revokeObjectURL(urlBlob);
    };
  }, [scrubbing]);

  // Liga a rolagem ao tempo do vídeo.
  useEffect(() => {
    if (!scrubbing || !pronto) return;

    const video = videoRef.current;
    const secao = secaoRef.current;
    if (!video || !secao) return;

    let alvo = 0;
    let atual = 0;
    let frame = 0;

    function aoRolar() {
      if (!secao || !video) return;
      const percorrido = -secao.getBoundingClientRect().top;
      const total = secao.offsetHeight - window.innerHeight;
      const progresso = Math.min(1, Math.max(0, percorrido / Math.max(1, total)));
      alvo = progresso * (video.duration || 0);
    }

    // Persegue o alvo em vez de saltar: o movimento fica contínuo.
    function animar() {
      atual += (alvo - atual) * 0.12;
      if (video && Math.abs(alvo - atual) > 0.002) {
        video.currentTime = atual;
      }
      frame = requestAnimationFrame(animar);
    }

    function iniciar() {
      aoRolar();
      atual = alvo;
      frame = requestAnimationFrame(animar);
    }

    if (video.readyState >= 1) iniciar();
    else video.addEventListener("loadedmetadata", iniciar, { once: true });

    window.addEventListener("scroll", aoRolar, { passive: true });
    window.addEventListener("resize", aoRolar);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", aoRolar);
      window.removeEventListener("resize", aoRolar);
    };
  }, [scrubbing, pronto]);

  return (
    <section
      ref={secaoRef}
      className={scrubbing ? "relative h-[320vh]" : "relative"}
    >
      <div
        className={
          scrubbing
            ? "sticky top-0 flex h-screen items-center justify-center overflow-hidden"
            : "relative flex min-h-[620px] items-center justify-center overflow-hidden"
        }
      >
        <video
          ref={videoRef}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${
            pronto ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Escurece o vídeo para o texto ficar legível. A camada plana garante
            contraste mesmo nos trechos claros; o gradiente funde com a página. */}
        <div className="absolute inset-0 bg-[#070b22]/72" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070b22]/80 via-[#070b22]/35 to-[#070b22]" />

        <div className="relative z-10 mx-auto max-w-5xl px-4 text-center">
          <h1 className="titulo-serif text-[40px] leading-[1.08] text-white sm:text-[68px]">
            {titulo}
            <br />
            <span className="text-white/70">{destaque}</span>
          </h1>

          <p className="mx-auto mt-7 max-w-xl text-[15px] leading-relaxed text-white/85 sm:text-[17px]">
            {descricao}
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-3">{acoes}</div>
        </div>

        {scrubbing && (
          <div className="absolute bottom-10 left-1/2 z-10 -translate-x-1/2 text-white/35">
            <ChevronDown className="size-5 animate-bounce" />
          </div>
        )}
      </div>
    </section>
  );
}

/** Avisa o React quando o tamanho da tela ou a preferência de movimento muda. */
function assinarMidia(aoMudar: () => void) {
  const consultas = [
    window.matchMedia("(min-width: 768px)"),
    window.matchMedia("(prefers-reduced-motion: reduce)"),
  ];
  consultas.forEach((c) => c.addEventListener("change", aoMudar));
  return () => consultas.forEach((c) => c.removeEventListener("change", aoMudar));
}

/** Reexportado para a home montar os botões sem duplicar estilo. */
export function BotaoHero({
  href,
  externo = false,
  primario = false,
  children,
}: {
  href: string;
  externo?: boolean;
  primario?: boolean;
  children: React.ReactNode;
}) {
  const classe = primario
    ? "rounded-full bg-zh-laranja-500 px-7 py-3.5 text-[14px] font-semibold text-white transition hover:bg-zh-laranja-400"
    : "vidro rounded-full px-7 py-3.5 text-[14px] font-semibold text-white transition hover:bg-white/10";

  if (externo) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classe}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classe}>
      {children}
    </Link>
  );
}
