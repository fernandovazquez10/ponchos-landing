"use client";

import { useState, type FormEvent } from "react";
import PhoneInput from "@/components/ui/PhoneInput";
import TurnstileWidget from "@/components/ui/TurnstileWidget";
import {
  fieldMaxLength,
  sendLead,
  type ContactFormData,
  type ContactFormErrors,
} from "@/lib/leads";
import { DEFAULT_COUNTRY, toE164, type CountryCode } from "@/lib/phone";

const initialFormData: ContactFormData = {
  name: "",
  email: "",
  phone: "",
  company: "",
  message: "",
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const baseFieldClassName =
  "w-full rounded-lg border bg-white px-4 py-3 font-body text-sm text-dark-navy transition-colors placeholder:text-neutral-500 focus:outline-none focus:ring-2";

const validFieldClassName =
  "border-neutral-200 focus:border-brand-blue focus:ring-brand-blue/30";

const invalidFieldClassName =
  "border-red-500 focus:border-red-500 focus:ring-red-500/30";

const labelClassName = "font-body text-sm font-medium text-dark-navy";

const errorMessageClassName = "font-body text-sm text-red-600";

/**
 * Valida los campos del formulario de contacto y devuelve los mensajes de
 * error por campo. Un objeto vacío significa que el formulario es válido.
 *
 * @param data - Datos actuales del formulario.
 * @param phoneNumber - Teléfono en E.164, o `null` si no es válido.
 * @returns Mapa de errores por campo (vacío si no hay errores).
 */
function validateContactForm(
  data: ContactFormData,
  phoneNumber: string | null,
): ContactFormErrors {
  const errors: ContactFormErrors = {};

  if (!data.name.trim()) {
    errors.name = "Ingresa tu nombre.";
  }

  if (!data.email.trim()) {
    errors.email = "Ingresa tu correo electrónico.";
  } else if (!emailPattern.test(data.email.trim())) {
    errors.email = "Ingresa un correo electrónico válido.";
  }

  if (!data.phone.trim()) {
    errors.phone = "Ingresa tu teléfono.";
  } else if (!phoneNumber) {
    errors.phone = "Ingresa un teléfono válido para el país seleccionado.";
  }

  if (!data.message.trim()) {
    errors.message = "Cuéntanos sobre tu proyecto.";
  }

  return errors;
}

/**
 * Formulario de contacto de la landing. Valida en el cliente, pide un token de
 * Turnstile y envía el lead al CRM, que es quien verifica el token.
 */
export default function ContactForm() {
  const [formData, setFormData] = useState<ContactFormData>(initialFormData);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [phoneCountry, setPhoneCountry] =
    useState<CountryCode>(DEFAULT_COUNTRY);
  const [contactRef, setContactRef] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [captchaKey, setCaptchaKey] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target;
    updateField(name as keyof ContactFormData, value);
  }

  function handleCountryChange(country: CountryCode) {
    setPhoneCountry(country);
    clearError("phone");
  }

  function updateField(field: keyof ContactFormData, value: string) {
    setFormData((previous) => ({ ...previous, [field]: value }));
    clearError(field);
  }

  function clearError(field: keyof ContactFormData) {
    setErrors((previous) => {
      if (!previous[field]) {
        return previous;
      }
      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const phoneNumber = toE164(formData.phone, phoneCountry);
    const validationErrors = validateContactForm(formData, phoneNumber);
    setErrors(validationErrors);
    setSubmitError(null);

    if (
      isSending ||
      !phoneNumber ||
      Object.keys(validationErrors).length > 0
    ) {
      return;
    }

    if (!token) {
      setSubmitError(
        "Espera a que termine la verificación de seguridad e inténtalo de nuevo.",
      );
      return;
    }

    setIsSending(true);
    const result = await sendLead({
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: phoneNumber,
      company: formData.company.trim(),
      message: formData.message.trim(),
      contact_ref: contactRef,
      turnstile_token: token,
    });
    setIsSending(false);

    // El token es de un solo uso: se pide otro para el siguiente intento.
    setToken(null);
    setCaptchaKey((previous) => previous + 1);

    if (result.status === "success") {
      setFormData(initialFormData);
      setIsSent(true);
    } else if (result.status === "invalid") {
      setErrors(result.errors);
    } else {
      setSubmitError(result.message);
    }
  }

  function fieldClassName(field: keyof ContactFormData): string {
    const stateClassName = errors[field]
      ? invalidFieldClassName
      : validFieldClassName;
    return `${baseFieldClassName} ${stateClassName}`;
  }

  if (isSent) {
    return (
      <div role="status" className="flex flex-col items-start gap-4">
        <h3 className="font-body text-lg font-semibold text-dark-navy">
          ¡Gracias por escribirnos!
        </h3>
        <p className="font-body text-sm leading-relaxed text-neutral-500">
          Recibimos tu mensaje y te contactaremos pronto.
        </p>
        <button
          type="button"
          onClick={() => setIsSent(false)}
          className="font-body text-sm font-medium text-brand-blue underline-offset-4 hover:underline focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2"
        >
          Enviar otro mensaje
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="relative flex flex-col gap-5"
    >
      <div className="flex flex-col gap-2">
        <label htmlFor="name" className={labelClassName}>
          Nombre
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          value={formData.name}
          maxLength={fieldMaxLength.name}
          onChange={handleChange}
          placeholder="Tu nombre"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "name-error" : undefined}
          className={fieldClassName("name")}
        />
        {errors.name ? (
          <p id="name-error" className={errorMessageClassName}>
            {errors.name}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="email" className={labelClassName}>
          Correo electrónico
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          value={formData.email}
          maxLength={fieldMaxLength.email}
          onChange={handleChange}
          placeholder="tucorreo@empresa.com"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
          className={fieldClassName("email")}
        />
        {errors.email ? (
          <p id="email-error" className={errorMessageClassName}>
            {errors.email}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="phone" className={labelClassName}>
          Teléfono
        </label>
        <PhoneInput
          id="phone"
          value={formData.phone}
          country={phoneCountry}
          onValueChange={(value) => updateField("phone", value)}
          onCountryChange={handleCountryChange}
          inputClassName={fieldClassName("phone")}
          isInvalid={Boolean(errors.phone)}
          errorId={errors.phone ? "phone-error" : undefined}
        />
        {errors.phone ? (
          <p id="phone-error" className={errorMessageClassName}>
            {errors.phone}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="company" className={labelClassName}>
          Empresa
        </label>
        <input
          id="company"
          name="company"
          type="text"
          autoComplete="organization"
          value={formData.company}
          maxLength={fieldMaxLength.company}
          onChange={handleChange}
          placeholder="Nombre de tu empresa"
          aria-invalid={Boolean(errors.company)}
          aria-describedby={errors.company ? "company-error" : undefined}
          className={fieldClassName("company")}
        />
        {errors.company ? (
          <p id="company-error" className={errorMessageClassName}>
            {errors.company}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="message" className={labelClassName}>
          Mensaje
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          value={formData.message}
          maxLength={fieldMaxLength.message}
          onChange={handleChange}
          placeholder="Cuéntanos sobre tu proyecto"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "message-error" : undefined}
          className={`${fieldClassName("message")} resize-none`}
        />
        {errors.message ? (
          <p id="message-error" className={errorMessageClassName}>
            {errors.message}
          </p>
        ) : null}
      </div>

      {/* Campo trampa: oculto para personas, los bots simples lo rellenan. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label htmlFor="contact_ref">No llenes este campo</label>
        <input
          id="contact_ref"
          name="contact_ref"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={contactRef}
          onChange={(event) => setContactRef(event.target.value)}
        />
      </div>

      <TurnstileWidget
        key={captchaKey}
        action="contact"
        onTokenChange={setToken}
      />

      {submitError ? (
        <p role="alert" className={errorMessageClassName}>
          {submitError}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isSending}
        className="rounded-full bg-brand-blue px-6 py-3 font-body text-base font-medium text-white transition-colors hover:bg-brand-blue-dark focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSending ? "Enviando..." : "Enviar mensaje"}
      </button>
    </form>
  );
}
