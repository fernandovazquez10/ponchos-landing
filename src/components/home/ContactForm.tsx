"use client";

import { useState, type FormEvent } from "react";

interface ContactFormData {
  name: string;
  email: string;
  company: string;
  message: string;
}

type ContactFormErrors = Partial<Record<keyof ContactFormData, string>>;

const initialFormData: ContactFormData = {
  name: "",
  email: "",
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
 * @returns Mapa de errores por campo (vacío si no hay errores).
 */
function validateContactForm(data: ContactFormData): ContactFormErrors {
  const errors: ContactFormErrors = {};

  if (!data.name.trim()) {
    errors.name = "Ingresa tu nombre.";
  }

  if (!data.email.trim()) {
    errors.email = "Ingresa tu correo electrónico.";
  } else if (!emailPattern.test(data.email.trim())) {
    errors.email = "Ingresa un correo electrónico válido.";
  }

  if (!data.message.trim()) {
    errors.message = "Cuéntanos sobre tu proyecto.";
  }

  return errors;
}

/**
 * Formulario de contacto de la landing. Gestiona el estado de los campos y su
 * validación en el cliente; el envío todavía no persiste datos ni llama a
 * ningún endpoint.
 */
export default function ContactForm() {
  const [formData, setFormData] = useState<ContactFormData>(initialFormData);
  const [errors, setErrors] = useState<ContactFormErrors>({});

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target;
    const field = name as keyof ContactFormData;

    setFormData((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => {
      if (!previous[field]) {
        return previous;
      }
      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validateContactForm(formData);
    setErrors(validationErrors);
  }

  function fieldClassName(field: keyof ContactFormData): string {
    const stateClassName = errors[field]
      ? invalidFieldClassName
      : validFieldClassName;
    return `${baseFieldClassName} ${stateClassName}`;
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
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
        <label htmlFor="company" className={labelClassName}>
          Empresa
        </label>
        <input
          id="company"
          name="company"
          type="text"
          autoComplete="organization"
          value={formData.company}
          onChange={handleChange}
          placeholder="Nombre de tu empresa"
          className={fieldClassName("company")}
        />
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

      <button
        type="submit"
        className="rounded-full bg-brand-blue px-6 py-3 font-body text-base font-medium text-white transition-colors hover:bg-brand-blue-dark focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2"
      >
        Enviar mensaje
      </button>
    </form>
  );
}
