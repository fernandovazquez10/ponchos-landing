import FadeImage from "@/components/ui/FadeImage";

interface Value {
  title: string;
  description: string;
}

const values: Value[] = [
  {
    title: "A la medida",
    description:
      "No vendemos plantillas. Diseñamos cada solución alrededor de los procesos reales de tu negocio.",
  },
  {
    title: "Cerca de ti",
    description:
      "Trabajamos como una extensión de tu equipo, con comunicación clara en cada etapa del proyecto.",
  },
  {
    title: "Listo para producción",
    description:
      "Entregamos software mantenible y escalable, pensado para crecer contigo a largo plazo.",
  },
];

export default function About() {
  return (
    <section id="nosotros" className="scroll-mt-20 bg-white py-20 md:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl">
          <FadeImage
            src="/about-image.png"
            alt="Ponchos Tech, software a la medida"
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-contain"
          />
        </div>

        <div className="flex flex-col gap-6">
          <span className="w-fit font-body text-sm font-medium uppercase tracking-wide text-brand-blue">
            Nosotros
          </span>
          <h2 className="font-display text-3xl font-bold tracking-tight text-dark-navy sm:text-4xl">
            Tecnología con criterio, hecha para tu negocio
          </h2>
          <p className="font-body text-lg leading-relaxed text-neutral-500">
            Somos una consultora de software a la medida. Acompañamos a empresas
            y emprendedores a transformar sus ideas en productos digitales
            sólidos, desde la estrategia hasta el despliegue.
          </p>

          <ul className="flex flex-col gap-5">
            {values.map(({ title, description }) => (
              <li key={title} className="flex gap-4">
                <span className="mt-1.5 h-2.5 w-2.5 flex-shrink-0 rounded-full bg-brand-blue" />
                <div>
                  <h3 className="font-body text-base font-semibold text-dark-navy">
                    {title}
                  </h3>
                  <p className="font-body text-sm leading-relaxed text-neutral-500">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
