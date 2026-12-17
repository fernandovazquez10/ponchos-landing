"use client";

import CountrySelect from "@/components/ui/CountrySelect";
import { detectCountry, type CountryCode } from "@/lib/phone";

interface PhoneInputProps {
  id: string;
  value: string;
  country: CountryCode;
  onValueChange: (value: string) => void;
  onCountryChange: (country: CountryCode) => void;
  /** Clases del campo de texto (borde, foco y estado de error). */
  inputClassName: string;
  isInvalid: boolean;
  errorId?: string;
}

/** Holgura para espacios, guiones y paréntesis; E.164 usa 16 como máximo. */
const INPUT_MAX_LENGTH = 25;

/**
 * Campo de teléfono con selector de país. Entrega el texto tal como se escribe;
 * para obtener el número en E.164 se usa `toE164`.
 */
export default function PhoneInput({
  id,
  value,
  country,
  onValueChange,
  onCountryChange,
  inputClassName,
  isInvalid,
  errorId,
}: PhoneInputProps) {
  function handleValueChange(nextValue: string) {
    onValueChange(nextValue);

    const detectedCountry = detectCountry(nextValue);
    if (detectedCountry && detectedCountry !== country) {
      onCountryChange(detectedCountry);
    }
  }

  return (
    <div className="relative flex gap-2">
      <CountrySelect value={country} onChange={onCountryChange} />

      <input
        id={id}
        name={id}
        type="tel"
        autoComplete="tel"
        value={value}
        maxLength={INPUT_MAX_LENGTH}
        onChange={(event) => handleValueChange(event.target.value)}
        placeholder="Tu número de teléfono"
        aria-invalid={isInvalid}
        aria-describedby={errorId}
        className={`${inputClassName} min-w-0`}
      />
    </div>
  );
}
