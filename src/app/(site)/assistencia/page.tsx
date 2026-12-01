import {
  BatteryCharging,
  Cpu,
  HardDrive,
  Printer,
  ShieldCheck,
  Smartphone,
  Wifi,
  Wrench,
} from "lucide-react";
import { buscarConfig } from "@/lib/dados";
import { linkWhatsApp } from "@/lib/formato";

export const revalidate = 300;
export const metadata = { title: "Assistência técnica" };

const SERVICOS = [
  {
    icone: Smartphone,
    titulo: "Troca de tela",
    texto: "iPhone, Xiaomi, Samsung e Motorola, com peças de qualidade.",
  },
  {
    icone: BatteryCharging,
    titulo: "Troca de bateria",
    texto: "Celulares e notebooks com bateria viciada ou inchada.",
  },
  {
    icone: Cpu,
    titulo: "Formatação e limpeza",
    texto: "Reinstalação do sistema, remoção de vírus e limpeza interna.",
  },
  {
    icone: HardDrive,
    titulo: "Upgrade de SSD e memória",
    texto: "Seu notebook fica muito mais rápido com SSD e mais RAM.",
  },
  {
    icone: Printer,
    titulo: "Manutenção de impressoras",
    texto: "Limpeza de cabeçote, reparo e abastecimento de tanque.",
  },
  {
    icone: Wifi,
    titulo: "Redes e internet",
    texto: "Instalação de Starlink, roteadores e configuração de rede.",
  },
  {
    icone: ShieldCheck,
    titulo: "Recuperação de dados",
    texto: "Resgate de arquivos de HDs, SSDs e cartões de memória.",
  },
  {
    icone: Wrench,
    titulo: "Montagem de PCs",
    texto: "Montamos seu setup gamer ou de trabalho sob medida.",
  },
];

export default async function PaginaAssistencia() {
  const config = await buscarConfig();
  const zap = linkWhatsApp(
    config.whatsapp,
    "Olá! Gostaria de um orçamento de assistência técnica."
  );

  return (
    <>
      <section className="palco">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-20 text-center">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-zh-laranja-400">
            Assistência técnica
          </p>
          <h1 className="titulo-serif mx-auto mt-5 max-w-3xl text-[40px] leading-[1.1] text-white sm:text-[58px]">
            Conserto rápido, honesto e com garantia.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-[15px] leading-relaxed text-white/55 sm:text-[16px]">
            Celulares, notebooks, computadores, impressoras e consoles. O
            diagnóstico é gratuito e o orçamento sai antes do conserto — você só
            aprova se concordar com o valor.
          </p>
          <a
            href={zap}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-10 inline-block rounded-full bg-zh-laranja-500 px-7 py-3.5 text-[14px] font-semibold text-white transition hover:bg-zh-laranja-400"
          >
            Pedir orçamento
          </a>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="titulo-serif mb-6 text-[26px] text-white sm:text-[32px]">
          O que fazemos
        </h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {SERVICOS.map((s) => (
            <div key={s.titulo} className="card-produto rounded-2xl px-6 py-8">
              <s.icone className="size-6 text-zh-laranja-400" />
              <h3 className="mt-5 text-[14.5px] font-semibold text-white/90">
                {s.titulo}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-white/45">
                {s.texto}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="vidro rounded-3xl px-8 py-14 text-center">
          <h2 className="titulo-serif text-[28px] text-white sm:text-[34px]">
            Não achou o serviço que precisa?
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-white/55">
            Descreva o problema no WhatsApp. Um técnico responde no horário
            comercial.
          </p>
          <a
            href={zap}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-block rounded-full bg-zh-laranja-500 px-7 py-3.5 text-[14px] font-semibold text-white transition hover:bg-zh-laranja-400"
          >
            Falar com um técnico
          </a>
        </div>
      </section>
    </>
  );
}
