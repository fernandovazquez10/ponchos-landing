import Image from "next/image";

import { LuHeart } from "react-icons/lu";
import {
  FaInstagram,
  FaLinkedin,
  FaXTwitter,
  FaWhatsapp,
} from "react-icons/fa6";
import type { IconType } from "react-icons";

interface SocialLink {
  label: string;
  href: string;
  Icon: IconType;
}

const socialLinks: SocialLink[] = [
  { label: "Instagram", href: "#", Icon: FaInstagram },
  { label: "LinkedIn", href: "#", Icon: FaLinkedin },
  { label: "X", href: "#", Icon: FaXTwitter },
  { label: "WhatsApp", href: "#", Icon: FaWhatsapp },
];

export default function Footer() {
  return (
    <footer className="bg-brand-blue-deep px-6 py-12 text-brand-cream">
      <div className="mx-auto grid max-w-7xl items-center gap-10 text-center md:grid-cols-3">
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm text-brand-cream/60">
            &copy; {new Date().getFullYear()} Ponchos Tech.<br></br>Todos los derechos
            reservados.
          </p>
        </div>

        <div className="flex flex-col items-center gap-4">
          <h2 className="font-body text-sm font-semibold uppercase tracking-wide text-brand-cream">
            Síguenos en nuestras redes
          </h2>
          <ul className="flex items-center gap-4">
            {socialLinks.map(({ label, href, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-white hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-brand-blue-deep"
                >
                  <Icon className="h-5 w-5" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col items-center gap-2">
          <p className="flex items-center gap-1.5 font-body text-sm text-brand-cream/80">
            Made with
            <LuHeart className="h-4 w-4 fill-white text-white" aria-hidden />
          </p>
        </div>
      </div>
    </footer>
  );
}
