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
    <header className="sticky top-0 z-50 px-4 pt-4">
      {/* cápsula flutuante de vidro */}
      <div className="vidro mx-auto flex h-16 max-w-6xl items-center gap-6 rounded-full pl-5 pr-2.5">
        <Link href="/" aria-label="ZH Informática — início" className="shrink-0">
          <Logo src={logo} claro tamanho={38} />
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-7 lg:flex">
          {categorias.slice(0, 5).map((c) => (
            <Link
              key={c.id}
              href={`/produtos?categoria=${c.slug}`}
              className="whitespace-nowrap text-[13.5px] text-white/65 transition hover:text-white"
            >
              {c.nome}
            </Link>
          ))}
          <Link
            href="/assistencia"
            className="whitespace-nowrap text-[13.5px] text-white/65 transition hover:text-white"
          >
            Assistência
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-2.5 lg:ml-0">
          <button
            onClick={() => setBuscaAberta((v) => !v)}
            aria-label="Buscar produtos"
            aria-expanded={buscaAberta}
            className="hidden size-9 place-items-center rounded-full text-white/65 transition hover:bg-white/10 hover:text-white lg:grid"
          >
            <Search className="size-[17px]" />
          </button>

          <a
            href={zap}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden whitespace-nowrap rounded-full bg-zh-laranja-500 px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-zh-laranja-400 sm:block"
          >
            Falar no WhatsApp
          </a>

          <button
            onClick={() => setAberto((v) => !v)}
            className="grid size-10 place-items-center rounded-full text-white/80 transition hover:bg-white/10 lg:hidden"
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
          className="vidro mx-auto mt-2 flex max-w-6xl items-center gap-3 rounded-full px-6 py-3.5"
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
            className="shrink-0 rounded-full bg-white/10 px-4 py-1.5 text-[12.5px] font-semibold text-white transition hover:bg-white/20"
          >
            Buscar
          </button>
        </form>
      )}

      {/* menu no celular */}
      {aberto && (
        <div className="vidro mx-auto mt-2 max-w-6xl rounded-3xl p-5 lg:hidden">
          <form
            action="/produtos"
            className="mb-4 flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 px-4 py-2.5"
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
                className="border-b border-white/[0.07] py-3 text-[15px] text-white/75"
              >
                {c.nome}
              </Link>
            ))}
            <Link
              href="/assistencia"
              onClick={() => setAberto(false)}
              className="border-b border-white/[0.07] py-3 text-[15px] text-white/75"
            >
              Assistência técnica
            </Link>
            <Link
              href="/contato"
              onClick={() => setAberto(false)}
              className="py-3 text-[15px] text-white/75"
            >
              Contato
            </Link>
          </div>

          <a
            href={zap}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 block rounded-full bg-zh-laranja-500 px-4 py-3 text-center text-sm font-semibold text-white"
          >
            Falar no WhatsApp
          </a>
        </div>
      )}
    </header>
  );
}
