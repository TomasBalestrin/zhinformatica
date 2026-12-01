import Link from "next/link";
import { CardProduto } from "@/componentes/CardProduto";
import { buscarCategorias, buscarConfig, buscarProdutos } from "@/lib/dados";

export const revalidate = 60;
export const metadata = { title: "Produtos" };

export default async function PaginaProdutos({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; busca?: string }>;
}) {
  const { categoria, busca } = await searchParams;

  const [categorias, config, produtos] = await Promise.all([
    buscarCategorias(),
    buscarConfig(),
    buscarProdutos({ categoriaSlug: categoria, busca }),
  ]);

  const atual = categorias.find((c) => c.slug === categoria);
  const titulo = busca
    ? `Resultados para "${busca}"`
    : (atual?.nome ?? "Todos os produtos");

  return (
    <div className="palco">
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-14">
        <nav className="text-[12px] text-white/35">
          <Link href="/" className="transition hover:text-white/70">
            Início
          </Link>
          <span className="mx-2">/</span>
          <span className="text-white/60">{titulo}</span>
        </nav>

        <h1 className="titulo-serif mt-4 text-[34px] leading-tight text-white sm:text-[44px]">
          {titulo}
        </h1>
        <p className="mt-2 text-[13.5px] text-white/45">
          {produtos.length} {produtos.length === 1 ? "produto" : "produtos"}
        </p>

        {/* filtros em pílula */}
        <div className="sem-barra mt-8 flex gap-2 overflow-x-auto pb-1">
          <Chip ativo={!categoria && !busca} href="/produtos">
            Todos
          </Chip>
          {categorias.map((c) => (
            <Chip
              key={c.id}
              ativo={c.slug === categoria}
              href={`/produtos?categoria=${c.slug}`}
            >
              {c.nome}
            </Chip>
          ))}
        </div>

        {produtos.length > 0 ? (
          <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {produtos.map((p) => (
              <CardProduto key={p.id} produto={p} whatsapp={config.whatsapp} />
            ))}
          </div>
        ) : (
          <div className="vidro mt-8 rounded-2xl px-6 py-24 text-center">
            <p className="text-[16px] text-white/85">
              Nenhum produto encontrado
            </p>
            <p className="mx-auto mt-2 max-w-sm text-[14px] leading-relaxed text-white/45">
              Tente outra categoria ou chame no WhatsApp — o estoque da loja é
              maior do que o site mostra.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function Chip({
  href,
  ativo,
  children,
}: {
  href: string;
  ativo: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`whitespace-nowrap rounded-full px-4 py-2 text-[13px] transition ${
        ativo
          ? "bg-zh-laranja-500 font-semibold text-white"
          : "vidro text-white/60 hover:text-white"
      }`}
    >
      {children}
    </Link>
  );
}
