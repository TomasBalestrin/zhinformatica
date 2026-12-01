import Link from "next/link";
import {
  ArrowRight,
  Gamepad2,
  Headphones,
  Laptop,
  MapPin,
  Monitor,
  Printer,
  Satellite,
  ShieldCheck,
  Smartphone,
  Truck,
  Wrench,
} from "lucide-react";
import { Carrossel } from "@/componentes/Carrossel";
import { CardProduto } from "@/componentes/CardProduto";
import {
  buscarBanners,
  buscarCategorias,
  buscarConfig,
  buscarProdutos,
  proporcoesDosBanners,
} from "@/lib/dados";
import { linkWhatsApp } from "@/lib/formato";

export const revalidate = 60;

const ICONES: Record<string, React.ElementType> = {
  celulares: Smartphone,
  notebooks: Laptop,
  fones: Headphones,
  "caixas-de-som": Headphones,
  perifericos: Monitor,
  gamer: Gamepad2,
  starlink: Satellite,
  impressoras: Printer,
  relogios: Smartphone,
  escritorio: Monitor,
};

export default async function Home() {
  const [banners, categorias, config, destaques, recentes] = await Promise.all([
    buscarBanners(),
    buscarCategorias(),
    buscarConfig(),
    buscarProdutos({ destaque: true, limite: 8 }),
    buscarProdutos({ limite: 8 }),
  ]);

  const proporcoesBanner = await proporcoesDosBanners(banners);
  const vitrine = destaques.length > 0 ? destaques : recentes;

  return (
    <>
      <section className="palco">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-20 text-center sm:pt-28">
          <h1 className="titulo-serif mx-auto max-w-4xl text-[42px] leading-[1.08] text-white sm:text-[68px]">
            Tecnologia que você vê de perto.
            <br />
            <span className="text-white/55">Atendimento que você conhece.</span>
          </h1>

          <p className="mx-auto mt-7 max-w-xl text-[15px] leading-relaxed text-white/55 sm:text-[17px]">
            iPhones, notebooks, PS5, Starlink e periféricos em Faxinal dos
            Guedes. Loja física, assistência própria e conversa direta no
            WhatsApp — sem carrinho, sem espera.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link
              href="/produtos"
              className="rounded-full bg-zh-laranja-500 px-7 py-3.5 text-[14px] font-semibold text-white transition hover:bg-zh-laranja-400"
            >
              Ver produtos
            </Link>
            <a
              href={linkWhatsApp(
                config.whatsapp,
                "Olá! Vim pelo site da ZH Informática."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="vidro rounded-full px-7 py-3.5 text-[14px] font-semibold text-white transition hover:bg-white/10"
            >
              Falar no WhatsApp
            </a>
          </div>
        </div>

        {banners.length > 0 && (
          <Carrossel banners={banners} proporcoes={proporcoesBanner} />
        )}
      </section>

      {/* garantias */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icone: ShieldCheck, titulo: "Produtos originais", texto: "Com garantia de fábrica" },
            { icone: Wrench, titulo: "Assistência própria", texto: "Técnicos na loja" },
            { icone: Truck, titulo: "Entrega na região", texto: "Faxinal e cidades vizinhas" },
            { icone: MapPin, titulo: "Loja física", texto: "Centro da cidade" },
          ].map((d) => (
            <div key={d.titulo} className="vidro rounded-2xl px-5 py-6">
              <d.icone className="size-5 text-zh-laranja-400" />
              <p className="mt-4 text-[14px] font-semibold text-white/90">
                {d.titulo}
              </p>
              <p className="mt-1 text-[12.5px] text-white/45">{d.texto}</p>
            </div>
          ))}
        </div>
      </section>

      {/* categorias */}
      <Secao titulo="O que você procura">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categorias.map((c) => {
            const Icone = ICONES[c.slug] ?? Monitor;
            return (
              <Link
                key={c.id}
                href={`/produtos?categoria=${c.slug}`}
                className="card-produto group flex flex-col items-center gap-4 rounded-2xl px-4 py-8 text-center"
              >
                <Icone className="size-7 text-white/30 transition group-hover:text-zh-laranja-400" />
                <span className="text-[13.5px] leading-tight text-white/75">
                  {c.nome}
                </span>
              </Link>
            );
          })}
        </div>
      </Secao>

      {/* vitrine */}
      <Secao
        titulo={destaques.length > 0 ? "Em destaque" : "Novidades"}
        verTudo="/produtos"
      >
        {vitrine.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {vitrine.map((p) => (
              <CardProduto key={p.id} produto={p} whatsapp={config.whatsapp} />
            ))}
          </div>
        ) : (
          <div className="vidro rounded-2xl px-6 py-20 text-center">
            <p className="text-[15px] text-white/50">
              Nenhum produto cadastrado ainda. Acesse a{" "}
              <Link href="/admin" className="text-zh-laranja-400 underline">
                área administrativa
              </Link>{" "}
              para cadastrar os primeiros.
            </p>
          </div>
        )}
      </Secao>

      {/* assistência */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="vidro overflow-hidden rounded-3xl">
          <div className="grid lg:grid-cols-2">
            <div className="flex flex-col justify-center px-8 py-14 sm:px-12">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-zh-laranja-400">
                Assistência técnica
              </p>
              <h2 className="titulo-serif mt-5 text-[30px] leading-tight text-white sm:text-[40px]">
                Quebrou? A gente conserta.
              </h2>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/55">
                Troca de tela, bateria, formatação, upgrade de SSD e memória,
                recuperação de dados e manutenção de impressoras. O orçamento
                sai antes do conserto.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={linkWhatsApp(
                    config.whatsapp,
                    "Olá! Gostaria de um orçamento de assistência técnica."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-zh-laranja-500 px-6 py-3 text-[13.5px] font-semibold text-white transition hover:bg-zh-laranja-400"
                >
                  Pedir orçamento
                </a>
                <Link
                  href="/assistencia"
                  className="rounded-full border border-white/15 px-6 py-3 text-[13.5px] font-semibold text-white transition hover:bg-white/5"
                >
                  Ver serviços
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 border-t border-white/[0.07] lg:border-l lg:border-t-0">
              {[
                { icone: Smartphone, texto: "Troca de tela e bateria" },
                { icone: Monitor, texto: "Formatação e limpeza" },
                { icone: Laptop, texto: "Upgrade de SSD e memória" },
                { icone: Printer, texto: "Manutenção de impressoras" },
              ].map((s, i) => (
                <div
                  key={s.texto}
                  className={`flex flex-col items-center justify-center gap-4 px-5 py-12 text-center ${
                    i % 2 === 0 ? "border-r border-white/[0.07]" : ""
                  } ${i < 2 ? "border-b border-white/[0.07]" : ""}`}
                >
                  <s.icone className="size-6 text-white/25" />
                  <p className="text-[13.5px] leading-snug text-white/70">
                    {s.texto}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* localização */}
      <Secao titulo="Onde estamos">
        <div className="vidro grid overflow-hidden rounded-3xl lg:grid-cols-[360px_1fr]">
          <div className="px-8 py-10">
            <h3 className="titulo-serif text-[24px] text-white">
              ZH Informática
            </h3>
            <p className="mt-4 text-[14px] leading-relaxed text-white/55">
              {config.endereco}
            </p>
            {config.horario && (
              <p className="mt-4 text-[13px] leading-relaxed text-white/40">
                {config.horario}
              </p>
            )}
            <a
              href={linkWhatsApp(
                config.whatsapp,
                "Olá! Vim pelo site da ZH Informática."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-block rounded-full bg-zh-laranja-500 px-6 py-3 text-[13.5px] font-semibold text-white transition hover:bg-zh-laranja-400"
            >
              Chamar no WhatsApp
            </a>
          </div>

          <iframe
            title="Mapa da ZH Informática"
            src={`https://www.google.com/maps?q=${encodeURIComponent(
              config.endereco
            )}&output=embed`}
            className="h-[340px] w-full border-0 opacity-90"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </Secao>
    </>
  );
}

function Secao({
  titulo,
  verTudo,
  children,
}: {
  titulo: string;
  verTudo?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 className="titulo-serif text-[26px] text-white sm:text-[32px]">
          {titulo}
        </h2>
        {verTudo && (
          <Link
            href={verTudo}
            className="flex shrink-0 items-center gap-1.5 text-[13px] text-white/50 transition hover:text-zh-laranja-400"
          >
            Ver tudo <ArrowRight className="size-3.5" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
