"use client";

import Image from "next/image";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
} from "react";
import { LuChevronDown } from "react-icons/lu";
import {
  filterPhoneCountries,
  getCountryCallingCode,
  getCountryName,
  listPhoneCountries,
  type CountryCode,
} from "@/lib/phone";

interface CountrySelectProps {
  value: CountryCode;
  onChange: (country: CountryCode) => void;
}

/** Bandera decorativa: el nombre del país siempre se anuncia aparte. */
function Flag({ code }: { code: CountryCode }) {
  return (
    <Image
      src={`/flags/${code}.svg`}
      alt=""
      width={24}
      height={16}
      className="flex-shrink-0 rounded-sm"
    />
  );
}

/**
 * Selector de país con bandera y buscador. El panel se posiciona respecto al
 * ancestro `relative` más cercano, para ocupar todo el ancho del campo.
 */
export default function CountrySelect({ value, onChange }: CountrySelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  function close() {
    setIsOpen(false);
    triggerRef.current?.focus();
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsOpen(false);
    }
  }

  return (
    <div onBlur={handleBlur} className="flex flex-shrink-0">
      <button
        ref={triggerRef}
        type="button"
        aria-label={`País del teléfono: ${getCountryName(value)} (+${getCountryCallingCode(value)})`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        // Evita que el buscador pierda el foco y el panel se cierre y reabra.
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => (isOpen ? close() : setIsOpen(true))}
        className="flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 font-body text-sm text-dark-navy transition-colors focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
      >
        <Flag code={value} />+{getCountryCallingCode(value)}
        <LuChevronDown className="h-4 w-4 text-neutral-500" aria-hidden />
      </button>

      {isOpen ? (
        <CountryPanel
          value={value}
          onSelect={(country) => {
            onChange(country);
            close();
          }}
          onClose={close}
        />
      ) : null}
    </div>
  );
}

interface CountryPanelProps {
  value: CountryCode;
  onSelect: (country: CountryCode) => void;
  onClose: () => void;
}

function CountryPanel({ value, onSelect, onClose }: CountryPanelProps) {
  const listId = useId();
  const countries = useMemo(() => listPhoneCountries(), []);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(() =>
    countries.findIndex(({ code }) => code === value),
  );
  const activeOptionRef = useRef<HTMLLIElement>(null);

  const results = useMemo(
    () => filterPhoneCountries(countries, query),
    [countries, query],
  );
  const activeCountry = results[activeIndex];

  useEffect(() => {
    activeOptionRef.current?.scrollIntoView({ block: "nearest" });
  }, [activeCountry]);

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((index) => Math.min(index + 1, results.length - 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((index) => Math.max(index - 1, 0));
        break;
      case "Enter":
        // Siempre se cancela: Enter aquí no debe enviar el formulario.
        event.preventDefault();
        if (activeCountry) {
          onSelect(activeCountry.code);
        }
        break;
      case "Escape":
        event.preventDefault();
        onClose();
        break;
    }
  }

  return (
    <div className="absolute left-0 right-0 top-full z-20 mt-2 overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-lg">
      <input
        type="text"
        role="combobox"
        aria-label="Buscar país"
        aria-expanded="true"
        aria-autocomplete="list"
        aria-controls={listId}
        aria-activedescendant={
          activeCountry ? `${listId}-${activeCountry.code}` : undefined
        }
        autoFocus
        autoComplete="off"
        placeholder="Buscar país"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveIndex(0);
        }}
        onKeyDown={handleKeyDown}
        className="w-full border-b border-neutral-200 px-4 py-3 font-body text-sm text-dark-navy placeholder:text-neutral-500 focus:outline-none"
      />

      <ul
        id={listId}
        role="listbox"
        aria-label="Países"
        onMouseDown={(event) => event.preventDefault()}
        className="max-h-60 overflow-y-auto py-1"
      >
        {results.map(({ code, name, callingCode }, index) => (
          <li
            key={code}
            id={`${listId}-${code}`}
            ref={index === activeIndex ? activeOptionRef : undefined}
            role="option"
            aria-selected={code === value}
            onClick={() => onSelect(code)}
            className={`flex cursor-pointer items-center gap-3 px-4 py-2 font-body text-sm text-dark-navy hover:bg-brand-blue-soft ${
              index === activeIndex ? "bg-brand-blue-soft" : ""
            } ${code === value ? "font-semibold" : ""}`}
          >
            <Flag code={code} />
            <span className="min-w-0 flex-1 truncate">{name}</span>
            <span className="text-neutral-500">+{callingCode}</span>
          </li>
        ))}
      </ul>

      {results.length === 0 ? (
        <p
          role="status"
          className="px-4 pb-3 font-body text-sm text-neutral-500"
        >
          No encontramos ese país.
        </p>
      ) : null}
    </div>
  );
}
