interface Product {
  name: string;
  description: string;
}

const products: Product[] = [
  {
    name: "CRM",
    description:
      "Gestiona prospectos, clientes y tu pipeline de ventas en un solo lugar, adaptado a tu proceso comercial.",
  },
  {
    name: "Punto de venta",
    description:
      "Sistema de ventas ágil y confiable para tu operación diaria, con control de inventario y reportes.",
  },
  {
    name: "Desarrollo personalizado",
    description:
      "Construimos la aplicación web o el sistema interno que tu negocio necesita, desde cero y a tu medida.",
  },
  {
    name: "Consultoría",
    description:
      "Te acompañamos en decisiones técnicas, arquitectura y estrategia para llevar tus ideas a producción.",
  },
];

export default function Products() {
  return (
    <section
      id="productos"
      className="scroll-mt-20 bg-brand-blue-soft/40 py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-2xl flex-col gap-4 text-center">
          <span className="mx-auto w-fit font-body text-sm font-medium uppercase tracking-wide text-brand-blue">
            Productos
          </span>
          <h2 className="font-display text-3xl font-bold tracking-tight text-dark-navy sm:text-4xl">
            Soluciones listas para tu negocio
          </h2>
          <p className="font-body text-lg leading-relaxed text-neutral-500">
            Combinamos productos probados con desarrollo a la medida para
            resolver los retos de tu operación.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map(({ name, description }) => (
            <article
              key={name}
              className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-6 transition-shadow hover:shadow-lg"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-dashed border-brand-blue/30 bg-brand-blue-soft font-body text-xs text-neutral-500">
                Img
              </div>
              <h3 className="font-body text-lg font-semibold text-dark-navy">
                {name}
              </h3>
              <p className="font-body text-sm leading-relaxed text-neutral-500">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
