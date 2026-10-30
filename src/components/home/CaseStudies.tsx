interface CaseStudy {
  id: string;
  quote: string;
  author: string;
  role: string;
}

const caseStudies: CaseStudy[] = [
  {
    id: "caso-1",
    quote:
      "Centralizamos nuestro proceso de ventas y dejamos de perder prospectos en hojas de cálculo.",
    author: "Nombre del cliente",
    role: "Cargo, Empresa",
  },
  {
    id: "caso-2",
    quote:
      "El punto de venta se adaptó a nuestra operación, no al revés. El equipo lo adoptó sin fricción.",
    author: "Nombre del cliente",
    role: "Cargo, Empresa",
  },
  {
    id: "caso-3",
    quote:
      "Llevaron nuestra idea a un producto en producción en menos tiempo del que esperábamos.",
    author: "Nombre del cliente",
    role: "Cargo, Empresa",
  },
];

export default function CaseStudies() {
  return (
    <section id="casos-de-exito" className="scroll-mt-20 bg-white py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-2xl flex-col gap-4 text-center">
          <span className="mx-auto w-fit font-body text-sm font-medium uppercase tracking-wide text-brand-blue">
            Casos de éxito
          </span>
          <h2 className="font-display text-3xl font-bold tracking-tight text-dark-navy sm:text-4xl">
            Negocios que ya confían en nosotros
          </h2>
          <p className="font-body text-lg leading-relaxed text-neutral-500">
            Historias reales de equipos que transformaron su operación con
            software a la medida.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {caseStudies.map(({ id, quote, author, role }) => (
            <figure
              key={id}
              className="flex flex-col gap-6 rounded-2xl border border-neutral-200 bg-white p-8"
            >
              <blockquote className="font-body text-base leading-relaxed text-dark-navy">
                &ldquo;{quote}&rdquo;
              </blockquote>
              <figcaption className="flex items-center gap-4">
                <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full border border-dashed border-brand-blue/30 bg-brand-blue-soft font-body text-xs text-neutral-500">
                  Img
                </span>
                <div>
                  <p className="font-body text-sm font-semibold text-dark-navy">
                    {author}
                  </p>
                  <p className="font-body text-sm text-neutral-500">{role}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
