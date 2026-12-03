import { AtSign, Clock, Mail, MapPin, MessageCircle } from "lucide-react";
import { buscarConfig } from "@/lib/dados";
import { linkWhatsApp } from "@/lib/formato";

export const revalidate = 300;
export const metadata = { title: "Contato" };

export default async function PaginaContato() {
  const config = await buscarConfig();
  const zap = linkWhatsApp(
    config.whatsapp,
    "Olá! Vim pelo site da ZH Informática."
  );

  return (
    <div className="palco">
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-16">
        <p className="olho text-zh-laranja-400">Contato</p>
        <h1 className="titulo mt-6 text-[30px] text-white sm:text-[46px]">
          Fale com a <span className="grifo">ZH Informática.</span>
        </h1>
        <p className="mt-6 max-w-lg text-[14.5px] font-light leading-relaxed text-white/50">
          Estamos no Centro de Faxinal dos Guedes. Passe na loja ou chame no
          WhatsApp.
        </p>

        <div className="mt-10 grid gap-3 lg:grid-cols-[360px_1fr]">
          <div className="grid gap-3">
            <Bloco icone={MapPin} titulo="Endereço">
              {config.endereco}
            </Bloco>

            <Bloco icone={MessageCircle} titulo="WhatsApp">
              <a
                href={zap}
                target="_blank"
                rel="noopener noreferrer"
                className="text-zh-laranja-400 transition hover:underline"
              >
                Clique para conversar agora
              </a>
            </Bloco>

            {config.horario && (
              <Bloco icone={Clock} titulo="Horário">
                {config.horario}
              </Bloco>
            )}

            {config.instagram && (
              <Bloco icone={AtSign} titulo="Instagram">
                <a
                  href={config.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-zh-laranja-400 transition hover:underline"
                >
                  zhinformatica
                </a>
              </Bloco>
            )}

            {config.email && (
              <Bloco icone={Mail} titulo="E-mail">
                {config.email}
              </Bloco>
            )}
          </div>

          <iframe
            title="Mapa da ZH Informática"
            src={`https://www.google.com/maps?q=${encodeURIComponent(
              config.endereco
            )}&output=embed`}
            className="vidro h-full min-h-[460px] w-full opacity-90"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
}

function Bloco({
  icone: Icone,
  titulo,
  children,
}: {
  icone: React.ElementType;
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <div className="vidro flex gap-5 px-7 py-7">
      <Icone className="mt-0.5 size-[18px] shrink-0 text-white/30" />
      <div>
        <p className="olho text-white/35">
          {titulo}
        </p>
        <div className="mt-3 text-[14px] font-light leading-relaxed text-white/80">
          {children}
        </div>
      </div>
    </div>
  );
}
