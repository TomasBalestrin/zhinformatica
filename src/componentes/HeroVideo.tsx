"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ChevronDown } from "lucide-react";

/**
 * Hero de vídeo puro, controlado pelo scroll.
 *
 * Não há texto sobre o vídeo: a rolagem dentro da seção vira o `currentTime`,
 * então descer avança e subir volta. O arquivo é baixado inteiro como blob
 * antes de começar — este vídeo tem só um keyframe, e buscar pela rede a cada
 * quadro deixaria o movimento travado.
 *
 * Em telas pequenas e com "reduzir movimento" ligado, o vídeo toca em laço:
 * prender a rolagem no celular atrapalha mais do que impressiona.
 */
export function HeroVideo() {
  const secaoRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [pronto, setPronto] = useState(false);
  const [progresso, setProgresso] = useState(0);

  const scrubbing = useSyncExternalStore(
    assinarMidia,
    () =>
      window.matchMedia("(min-width: 768px)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );

  // Carrega o vídeo conforme o modo.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let urlBlob: string | null = null;
    let cancelado = false;

    async function carregar() {
      if (!video) return;

      if (!scrubbing) {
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
      const p = Math.min(1, Math.max(0, percorrido / Math.max(1, total)));
      alvo = p * (video.duration || 0);
      setProgresso(p);
    }

    /**
     * Persegue o alvo em vez de saltar, para o movimento ficar contínuo —
     * mas sem deixar o vídeo para trás: o passo mínimo garante que ele
     * alcance a rolagem em poucos quadros mesmo depois de um giro brusco,
     * e o salto direto cobre distâncias grandes.
     */
    function animar() {
      const distancia = alvo - atual;
      const absoluta = Math.abs(distancia);

      if (absoluta > 0.35) {
        atual = alvo;
      } else if (absoluta > 0.002) {
        const passo = Math.max(absoluta * 0.3, 0.035);
        atual += Math.sign(distancia) * Math.min(passo, absoluta);
      }

      if (video && Math.abs(video.currentTime - atual) > 0.002) {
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
      className={scrubbing ? "relative h-[180vh]" : "relative"}
    >
      <div
        className={
          scrubbing
            ? "sticky top-0 h-screen overflow-hidden"
            : "relative h-[62vh] min-h-[420px] overflow-hidden"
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

        {/* Só o bastante para o vídeo encostar no fundo da página sem emenda. */}
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#0a0f1f]" />

        {scrubbing && (
          <div
            className="absolute bottom-10 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-3 text-white/45"
            style={{ opacity: 1 - Math.min(1, progresso / 0.18) }}
          >
            <span className="olho">Role para ver</span>
            <ChevronDown className="size-4 animate-bounce" />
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
