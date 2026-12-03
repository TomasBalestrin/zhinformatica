import Link from "next/link";
import { AtSign, Clock, MapPin, Phone } from "lucide-react";
import { linkWhatsApp } from "@/lib/formato";
import type { Categoria, Config } from "@/lib/tipos";

export function Rodape({
  categorias,
  config,
}: {
  categorias: Categoria[];
  config: Config;
}) {
  const zap = linkWhatsApp(
    config.whatsapp,
    "Olá! Vim pelo site da ZH Informática."
  );
  const telefoneBonito = formatarTelefone(config.whatsapp);

  return (
    <footer className="mt-10 border-t border-white/[0.07]">
      {/* chamada final */}
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="vidro flex flex-col items-center gap-6 px-6 py-16 text-center">
          <h2 className="titulo text-[24px] text-white sm:text-[34px]">
            Não achou <span className="grifo">o que procurava?</span>
          </h2>
          <p className="max-w-lg text-[14.5px] font-light leading-relaxed text-white/55">
            O estoque da loja é maior do que o site mostra. Chame no WhatsApp e
            pergunte — respondemos no horário comercial.
          </p>
          <a
            href={zap}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-cheio mt-2"
          >
            Falar com a loja
          </a>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h3 className="olho text-white/35">Categorias</h3>
          <ul className="mt-4 space-y-2.5">
            {categorias.slice(0, 6).map((c) => (
              <li key={c.id}>
                <Link
                  href={`/produtos?categoria=${c.slug}`}
                  className="text-[13px] font-light text-white/55 transition hover:text-zh-laranja-400"
                >
                  {c.nome}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="olho text-white/35">A loja</h3>
          <ul className="mt-4 space-y-2.5">
            {[
              { href: "/produtos", rotulo: "Todos os produtos" },
              { href: "/assistencia", rotulo: "Assistência técnica" },
              { href: "/contato", rotulo: "Contato e localização" },
              { href: "/admin", rotulo: "Área administrativa" },
            ].map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="text-[13px] font-light text-white/55 transition hover:text-zh-laranja-400"
                >
                  {l.rotulo}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="olho text-white/35">Atendimento</h3>
          <ul className="mt-4 space-y-3">
            <li className="flex gap-2.5">
              <Phone className="mt-0.5 size-4 shrink-0 text-white/25" />
              <a
                href={zap}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[13px] font-light text-white/55 transition hover:text-zh-laranja-400"
              >
                {telefoneBonito}
              </a>
            </li>
            {config.horario && (
              <li className="flex gap-2.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-white/25" />
                <span className="text-[13px] font-light leading-relaxed text-white/55">
                  {config.horario}
                </span>
              </li>
            )}
            {config.instagram && (
              <li className="flex gap-2.5">
                <AtSign className="mt-0.5 size-4 shrink-0 text-white/25" />
                <a
                  href={config.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[13px] font-light text-white/55 transition hover:text-zh-laranja-400"
                >
                  zhinformatica
                </a>
              </li>
            )}
          </ul>
        </div>

        <div>
          <h3 className="olho text-white/35">Endereço</h3>
          <p className="mt-4 flex gap-2.5">
            <MapPin className="mt-0.5 size-4 shrink-0 text-white/25" />
            <span className="text-[13px] font-light leading-relaxed text-white/55">
              {config.endereco}
            </span>
          </p>
        </div>
      </div>

      <div className="border-t border-white/[0.07]">
        <div className="mx-auto max-w-6xl px-4 py-6 text-center text-[12px] text-white/30">
          © {new Date().getFullYear()} ZH Informática — Faxinal dos Guedes/SC
        </div>
      </div>
    </footer>
  );
}

function formatarTelefone(numero: string): string {
  const d = (numero || "").replace(/\D/g, "");
  if (d.length >= 12) {
    const ddd = d.slice(2, 4);
    const resto = d.slice(4);
    const meio = resto.length === 9 ? resto.slice(0, 5) : resto.slice(0, 4);
    const fim = resto.length === 9 ? resto.slice(5) : resto.slice(4);
    return `(${ddd}) ${meio}-${fim}`;
  }
  return numero;
}
