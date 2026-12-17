import FadeImage from "../ui/FadeImage";

export default function Hero() {
  return (
    <section
      id="inicio"
      className="scroll-mt-20 bg-gradient-to-b from-brand-blue-soft to-white"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 md:grid-cols-2 md:py-28 lg:px-8">
        <div className="flex flex-col gap-6 text-center md:text-left">
          <span className="mx-auto w-fit rounded-full bg-brand-blue/10 px-4 py-1 font-body text-sm font-medium text-brand-blue md:mx-0">
            Consultora de software a la medida
          </span>
          <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-dark-navy sm:text-5xl lg:text-6xl">
            Construimos el software que tu negocio necesita
          </h1>
          <p className="mx-auto max-w-xl font-body text-lg leading-relaxed text-neutral-500 md:mx-0">
            En Ponchos Tech diseñamos y desarrollamos soluciones a la medida:
            desde un CRM o un punto de venta, hasta desarrollo personalizado y
            consultoría para llevar tus ideas a producción.
          </p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row md:justify-start">
            <a
              href="#contacto"
              className="rounded-full bg-brand-blue px-6 py-3 font-body text-base font-medium text-white transition-colors hover:bg-brand-blue-dark focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2"
            >
              Contáctanos
            </a>
            <a
              href="#productos"
              className="rounded-full border border-neutral-200 px-6 py-3 font-body text-base font-medium text-dark-navy transition-colors hover:border-brand-blue hover:text-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2"
            >
              Ver productos
            </a>
          </div>
        </div>

        {/* Con una sola columna, el logo va antes del texto y sin crecer de más. */}
        <div className="order-first mx-auto flex aspect-[4/3] w-full max-w-sm items-center justify-center rounded-2xl font-body text-sm text-neutral-500 md:order-none md:max-w-none">
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl ">
            <FadeImage
              src="/hero-logo.png"
              alt="Ponchos Tech, software a la medida"
              fill
              loading="eager"
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-contain"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
