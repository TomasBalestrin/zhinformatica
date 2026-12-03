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
        <nav className="olho text-white/30">
          <Link href="/" className="transition hover:text-white/70">
            Início
          </Link>
          <span className="mx-2">/</span>
          <span className="text-white/60">{titulo}</span>
        </nav>

        <h1 className="titulo mt-6 text-[30px] text-white sm:text-[44px]">
          {titulo}
        </h1>
        <p className="olho mt-4 text-white/40">
          {produtos.length} {produtos.length === 1 ? "produto" : "produtos"}
        </p>

        {/* filtros em pílula */}
        <div className="sem-barra mt-10 flex gap-2.5 overflow-x-auto pb-1">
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
          <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {produtos.map((p) => (
              <CardProduto key={p.id} produto={p} whatsapp={config.whatsapp} />
            ))}
          </div>
        ) : (
          <div className="vidro mt-10 px-6 py-28 text-center">
            <p className="titulo text-[20px] text-white/85">
              Nenhum produto encontrado
            </p>
            <p className="mx-auto mt-4 max-w-sm text-[14px] font-light leading-relaxed text-white/45">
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
      className={`olho whitespace-nowrap border px-5 py-2.5 transition ${
        ativo
          ? "border-zh-laranja-500 bg-zh-laranja-500 text-white"
          : "border-white/15 text-white/55 hover:border-white/40 hover:text-white"
      }`}
    >
      {children}
    </Link>
  );
}
