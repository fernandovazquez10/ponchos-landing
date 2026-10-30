import ContactForm from "@/components/home/ContactForm";

export default function Contact() {
  return (
    <section
      id="contacto"
      className="scroll-mt-20 bg-brand-blue-soft/40 py-20 md:py-28"
    >
      <div className="mx-auto grid max-w-7xl items-start gap-12 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
        <div className="flex flex-col gap-6">
          <span className="w-fit font-body text-sm font-medium uppercase tracking-wide text-brand-blue">
            Contacto
          </span>
          <h2 className="font-display text-3xl font-bold tracking-tight text-dark-navy sm:text-4xl">
            Cuéntanos qué necesitas
          </h2>
          <p className="font-body text-lg leading-relaxed text-neutral-500">
            Déjanos tus datos y una breve descripción de tu proyecto. Te
            contactaremos para entender tu operación y proponerte el mejor
            camino.
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
