import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js/max";

export type { CountryCode };

export interface PhoneCountry {
  code: CountryCode;
  name: string;
  callingCode: string;
}

export const DEFAULT_COUNTRY: CountryCode = "MX";

/**
 * Convierte un teléfono a E.164 (p. ej. `+525512345678`).
 *
 * @param phone - Teléfono tal como lo escribió la persona.
 * @param country - País elegido; se ignora si el número ya empieza con `+`.
 * @returns El número en E.164, o `null` si no es válido.
 */
export function toE164(phone: string, country: CountryCode): string | null {
  const parsed = parsePhoneNumberFromString(phone, country);
  return parsed?.isValid() ? parsed.number : null;
}

/**
 * País de un número escrito en formato internacional, o `null` si no empieza
 * con `+` o todavía no se puede determinar.
 */
export function detectCountry(phone: string): CountryCode | null {
  if (!phone.trim().startsWith("+")) {
    return null;
  }
  return parsePhoneNumberFromString(phone)?.country ?? null;
}

const countryNames = new Intl.DisplayNames(["es"], { type: "region" });

/** Nombre del país en español. */
export function getCountryName(code: CountryCode): string {
  return countryNames.of(code) ?? code;
}

/** Lista de países con nombre en español, ordenada alfabéticamente. */
export function listPhoneCountries(): PhoneCountry[] {
  return getCountries()
    .map((code) => ({
      code,
      name: getCountryName(code),
      callingCode: getCountryCallingCode(code),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
}

/** Minúsculas y sin acentos, para que "mexico" encuentre "México". */
function normalizeText(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/**
 * Filtra países por nombre o por lada (`52` o `+52`). Los nombres que empiezan
 * con la búsqueda van primero.
 */
export function filterPhoneCountries(
  countries: PhoneCountry[],
  query: string,
): PhoneCountry[] {
  const search = normalizeText(query.trim());
  if (!search) {
    return countries;
  }

  const dialSearch = search.replace(/^\+/, "");
  if (/^\d+$/.test(dialSearch)) {
    return countries.filter(({ callingCode }) =>
      callingCode.startsWith(dialSearch),
    );
  }

  const matches = countries.filter(({ name }) =>
    normalizeText(name).includes(search),
  );
  const startsWithSearch = ({ name }: PhoneCountry) =>
    normalizeText(name).startsWith(search);

  return [
    ...matches.filter(startsWithSearch),
    ...matches.filter((country) => !startsWithSearch(country)),
  ];
}

export { getCountryCallingCode };
