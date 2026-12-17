import Image from "next/image";

const navLinks = [
  { href: "#nosotros", label: "Nosotros" },
  { href: "#productos", label: "Productos" },
  { href: "#casos-de-exito", label: "Casos de éxito" },
  { href: "#contacto", label: "Contacto" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <a
          href="#inicio"
          className="flex-shrink-0 rounded focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2"
        >
          <Image
            src="/logo.svg"
            alt="Ponchos Tech"
            width={89}
            height={32}
            loading="eager"
            className="h-8 w-auto"
          />
        </a>

        <ul className="hidden items-center gap-8 font-body text-sm text-dark-navy md:flex">
          {navLinks.map(({ href, label }) => (
            <li key={href}>
              <a
                href={href}
                className="rounded transition-colors hover:text-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
