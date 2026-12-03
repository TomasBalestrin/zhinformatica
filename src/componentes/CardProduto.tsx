import Image from "next/image";
import { ImageOff } from "lucide-react";
import { formatarPreco, linkWhatsApp, mensagemProduto } from "@/lib/formato";
import type { Produto } from "@/lib/tipos";

/**
 * Card de vidro escuro: a foto flutua sobre o fundo e o preço é o ponto
 * de cor. O card inteiro leva para o WhatsApp.
 */
export function CardProduto({
  produto,
  whatsapp,
}: {
  produto: Produto;
  whatsapp: string;
}) {
  const zap = linkWhatsApp(whatsapp, mensagemProduto(produto));

  return (
    <a
      href={zap}
      target="_blank"
      rel="noopener noreferrer"
      className="card-produto group flex flex-col p-6 focus:outline-none focus-visible:ring-1 focus-visible:ring-zh-laranja-400"
    >
      <div className="relative mx-auto aspect-square w-full max-w-[200px]">
        {produto.imagem_url ? (
          <Image
            src={produto.imagem_url}
            alt={produto.nome}
            fill
            sizes="(max-width: 640px) 45vw, 200px"
            className="object-contain transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-white/15">
            <ImageOff className="size-10" />
          </div>
        )}

        {produto.destaque && (
          <span className="olho absolute left-0 top-0 bg-zh-laranja-500 px-2.5 py-1 text-[9px] text-white">
            Destaque
          </span>
        )}
      </div>

      <h3 className="mt-6 text-[14px] font-light leading-relaxed text-white/85">
        {produto.nome}
      </h3>

      {produto.descricao && (
        <p className="mt-2 line-clamp-2 text-[12.5px] font-light leading-relaxed text-white/40">
          {produto.descricao}
        </p>
      )}

      <p
        className={`mt-auto pt-5 ${
          produto.preco
            ? "text-[17px] font-normal text-zh-laranja-400"
            : "olho text-white/40"
        }`}
      >
        {formatarPreco(produto.preco)}
      </p>
    </a>
  );
}
