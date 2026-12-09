"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, Search, X } from "lucide-react";
import { Logo } from "./Logo";
import { linkWhatsApp } from "@/lib/formato";
import type { Categoria } from "@/lib/tipos";

export function Cabecalho({
  categorias,
  whatsapp,
  logo = null,
}: {
  categorias: Categoria[];
  whatsapp: string;
  logo?: string | null;
}) {
  const [aberto, setAberto] = useState(false);
  const [buscaAberta, setBuscaAberta] = useState(false);
  const zap = linkWhatsApp(
    whatsapp,
    "Olá! Vim pelo site da ZH Informática e gostaria de atendimento."
  );

  return (
    <header className="cabecalho sticky top-0 z-50 backdrop-blur-xl">
      {/* cápsula flutuante de vidro */}
      <div className="mx-auto flex h-[74px] max-w-6xl items-center gap-5 px-4 lg:h-[96px] lg:gap-7 lg:px-6">
        <Link
          href="/"
          aria-label="ZH Informática — início"
          className="marca shrink-0"
        >
          <Logo src={logo} claro tamanho={38} />
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-6 lg:flex">
          {categorias.slice(0, 4).map((c) => (
            <Link
              key={c.id}
              href={`/produtos?categoria=${c.slug}`}
              className="olho-nav whitespace-nowrap text-white/55 transition hover:text-white"
            >
              {c.nome}
            </Link>
          ))}
          <Link
            href="/assistencia"
            className="olho-nav whitespace-nowrap text-white/55 transition hover:text-white"
          >
            Assistência
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-2.5 lg:ml-0">
          <button
            onClick={() => setBuscaAberta((v) => !v)}
            aria-label="Buscar produtos"
            aria-expanded={buscaAberta}
            className="hidden size-9 place-items-center text-white/55 transition hover:text-white lg:grid"
          >
            <Search className="size-[17px]" />
          </button>

          <a
            href={zap}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-vazio btn-pequeno hidden sm:block"
          >
            WhatsApp
          </a>

          <button
            onClick={() => setAberto((v) => !v)}
            className="grid size-10 place-items-center text-white/80 transition hover:text-white lg:hidden"
            aria-label="Abrir menu"
            aria-expanded={aberto}
          >
            {aberto ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* busca */}
      {buscaAberta && (
        <form
          action="/produtos"
          className="mx-auto flex max-w-6xl items-center gap-3 border-t border-white/[0.07] px-4 py-4"
        >
          <Search className="size-[18px] shrink-0 text-white/40" />
          <input
            name="busca"
            autoFocus
            placeholder="Buscar iPhone, notebook, PS5…"
            className="w-full bg-transparent text-[15px] text-white outline-none placeholder:text-white/35"
          />
          <button
            type="submit"
            className="olho shrink-0 border border-white/20 px-4 py-2 text-white/70 transition hover:text-white"
          >
            Buscar
          </button>
        </form>
      )}

      {/* menu no celular */}
      {aberto && (
        <div className="mx-auto max-w-6xl border-t border-white/[0.07] px-4 py-5 lg:hidden">
          <form
            action="/produtos"
            className="mb-5 flex items-center gap-2.5 border border-white/10 px-4 py-3"
          >
            <Search className="size-4 text-white/40" />
            <input
              name="busca"
              placeholder="Buscar produto…"
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/35"
            />
          </form>

          <div className="grid">
            {categorias.map((c) => (
              <Link
                key={c.id}
                href={`/produtos?categoria=${c.slug}`}
                onClick={() => setAberto(false)}
                className="olho border-b border-white/[0.07] py-4 text-white/70"
              >
                {c.nome}
              </Link>
            ))}
            <Link
              href="/assistencia"
              onClick={() => setAberto(false)}
              className="olho border-b border-white/[0.07] py-4 text-white/70"
            >
              Assistência técnica
            </Link>
            <Link
              href="/contato"
              onClick={() => setAberto(false)}
              className="olho py-4 text-white/70"
            >
              Contato
            </Link>
          </div>

          <a
            href={zap}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-cheio mt-5 block w-full text-center"
          >
            Falar no WhatsApp
          </a>
        </div>
      )}
    </header>
  );
}
