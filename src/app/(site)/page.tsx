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
import { Vitrine } from "@/componentes/Vitrine";
import { CardProduto } from "@/componentes/CardProduto";
import { temasDosProdutos } from "@/lib/paleta";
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

  // A vitrine usa os destaques; sem eles, os mais recentes.
  const naVitrine = (destaques.length > 0 ? destaques : recentes).filter(
    (p) => p.imagem_url
  );
  const temasVitrine = await temasDosProdutos(naVitrine);
  const vitrine = destaques.length > 0 ? destaques : recentes;

  return (
    <>
      <section className="palco">
        <div className="mx-auto max-w-6xl px-4 pb-20 pt-24 text-center sm:pt-32">
          <p className="olho olho-centro text-zh-laranja-400">
            Faxinal dos Guedes · SC
          </p>

          <h1 className="titulo mx-auto mt-8 max-w-4xl text-[32px] text-white sm:text-[56px]">
            Tecnologia que você vê de perto,
            <br />
            <span className="grifo">atendimento que você conhece.</span>
          </h1>

          <p className="mx-auto mt-8 max-w-lg text-[14px] font-light leading-relaxed text-white/60 sm:text-[16px]">
            iPhones, notebooks, PS5, Starlink e periféricos. Loja física,
            assistência própria e conversa direta no WhatsApp — sem carrinho,
            sem espera.
          </p>

          <div className="mt-12 flex flex-wrap justify-center gap-4">
            <Link href="/produtos" className="btn btn-cheio">
              Ver produtos
            </Link>
            <a
              href={linkWhatsApp(
                config.whatsapp,
                "Olá! Vim pelo site da ZH Informática."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-vazio"
            >
              Falar no WhatsApp
            </a>
          </div>
        </div>
      </section>

      {banners.length > 0 && (
        <div className="pb-4">
          <Carrossel banners={banners} proporcoes={proporcoesBanner} />
        </div>
      )}

      {naVitrine.length > 0 && (
        <Vitrine
          produtos={naVitrine}
          temas={temasVitrine}
          whatsapp={config.whatsapp}
        />
      )}

      {/* garantias */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icone: ShieldCheck, titulo: "Produtos originais", texto: "Com garantia de fábrica" },
            { icone: Wrench, titulo: "Assistência própria", texto: "Técnicos na loja" },
            { icone: Truck, titulo: "Entrega na região", texto: "Faxinal e cidades vizinhas" },
            { icone: MapPin, titulo: "Loja física", texto: "Centro da cidade" },
          ].map((d) => (
            <div key={d.titulo} className="vidro px-6 py-8">
              <d.icone className="size-5 text-zh-laranja-400" />
              <p className="olho mt-5 text-white/85">
                {d.titulo}
              </p>
              <p className="mt-2.5 text-[13px] font-light text-white/45">{d.texto}</p>
            </div>
          ))}
        </div>
      </section>

      {/* categorias */}
      <Secao olho="Catálogo" titulo="O que você" grifo="procura.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categorias.map((c) => {
            const Icone = ICONES[c.slug] ?? Monitor;
            return (
              <Link
                key={c.id}
                href={`/produtos?categoria=${c.slug}`}
                className="card-produto group flex flex-col items-center gap-5 px-4 py-10 text-center"
              >
                <Icone className="size-7 text-white/30 transition group-hover:text-zh-laranja-400" />
                <span className="olho leading-relaxed text-white/70">
                  {c.nome}
                </span>
              </Link>
            );
          })}
        </div>
      </Secao>

      {/* vitrine */}
      <Secao
        olho={destaques.length > 0 ? "Seleção da loja" : "Recém-chegados"}
        titulo={destaques.length > 0 ? "Em" : "Novidades da"}
        grifo={destaques.length > 0 ? "destaque." : "semana."}
        verTudo="/produtos"
      >
        {vitrine.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {vitrine.map((p) => (
              <CardProduto key={p.id} produto={p} whatsapp={config.whatsapp} />
            ))}
          </div>
        ) : (
          <div className="vidro px-6 py-24 text-center">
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
        <div className="vidro overflow-hidden">
          <div className="grid lg:grid-cols-2">
            <div className="flex flex-col justify-center px-8 py-14 sm:px-12">
              <p className="olho text-zh-laranja-400">Assistência técnica</p>
              <h2 className="titulo mt-6 text-[28px] text-white sm:text-[40px]">
                Quebrou?
                <br />
                <span className="grifo">a gente conserta.</span>
              </h2>
              <p className="mt-6 max-w-md text-[14.5px] font-light leading-relaxed text-white/55">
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
                  className="btn btn-cheio"
                >
                  Pedir orçamento
                </a>
                <Link
                  href="/assistencia"
                  className="btn btn-vazio"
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
                  <p className="olho leading-relaxed text-white/60">
                    {s.texto}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* localização */}
      <Secao olho="Visite a loja" titulo="Onde" grifo="estamos.">
        <div className="vidro grid overflow-hidden lg:grid-cols-[360px_1fr]">
          <div className="px-8 py-10">
            <h3 className="titulo text-[22px] text-white">ZH Informática</h3>
            <p className="mt-5 text-[14px] font-light leading-relaxed text-white/55">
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
              className="btn btn-cheio mt-9"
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
  olho,
  titulo,
  grifo,
  verTudo,
  children,
}: {
  olho: string;
  titulo: string;
  grifo?: string;
  verTudo?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <p className="olho olho-centro text-zh-laranja-400">{olho}</p>

      <div className="mb-10 mt-6 flex items-end justify-between gap-6">
        <h2 className="titulo text-[26px] text-white sm:text-[38px]">
          {titulo}
          {grifo && <span className="grifo"> {grifo}</span>}
        </h2>
        {verTudo && (
          <Link
            href={verTudo}
            className="olho flex shrink-0 items-center gap-2 pb-1 text-white/45 transition hover:text-zh-laranja-400"
          >
            Ver tudo <ArrowRight className="size-3" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
