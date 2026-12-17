/**
 * Cliente del endpoint público de leads del CRM.
 * Contrato completo en `.kiro/steering/plan-formulario-contacto.md`.
 */

export interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  company: string;
  message: string;
}

export type ContactFormErrors = Partial<Record<keyof ContactFormData, string>>;

export interface LeadPayload extends ContactFormData {
  /** Teléfono en formato E.164, p. ej. `+525512345678`. */
  phone: string;
  /** Campo trampa: una persona siempre lo deja vacío. */
  contact_ref: string;
  turnstile_token: string;
}

export type LeadResult =
  | { status: "success" }
  | { status: "invalid"; errors: ContactFormErrors }
  | { status: "error"; message: string };

/** Longitudes máximas del contrato; el backend debe aplicar las mismas. */
export const fieldMaxLength: Record<keyof ContactFormData, number> = {
  name: 100,
  email: 254,
  phone: 16,
  company: 150,
  message: 2000,
};

const LEADS_PATH = "/api/v1/request_from_landing/";

const REQUEST_TIMEOUT_MS = 15_000;

const genericErrorMessage =
  "No pudimos enviar tu mensaje. Inténtalo de nuevo en unos minutos.";

/**
 * Extrae los errores por campo de una respuesta 400, ignorando cualquier
 * campo que el formulario no conozca.
 */
function parseFieldErrors(body: unknown): ContactFormErrors {
  const errors: ContactFormErrors = {};
  const rawErrors = (body as { errors?: Record<string, unknown> } | null)
    ?.errors;

  if (!rawErrors || typeof rawErrors !== "object") {
    return errors;
  }

  for (const field of Object.keys(fieldMaxLength) as (keyof ContactFormData)[]) {
    const messages = rawErrors[field];
    if (Array.isArray(messages) && typeof messages[0] === "string") {
      errors[field] = messages[0];
    }
  }

  return errors;
}

/**
 * Envía el lead al CRM. Nunca lanza: cualquier fallo se devuelve como
 * resultado con un mensaje que se puede mostrar al usuario.
 *
 * @param payload - Datos del formulario, campo trampa y token de Turnstile.
 */
export async function sendLead(payload: LeadPayload): Promise<LeadResult> {
  const baseUrl = process.env.NEXT_PUBLIC_MASTER_URL;

  if (!baseUrl) {
    console.error("Falta NEXT_PUBLIC_MASTER_URL.");
    return { status: "error", message: genericErrorMessage };
  }

  try {
    const response = await fetch(`${baseUrl}${LEADS_PATH}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "omit",
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (response.status === 201) {
      return { status: "success" };
    }

    if (response.status === 400) {
      const errors = parseFieldErrors(await response.json());
      if (Object.keys(errors).length > 0) {
        return { status: "invalid", errors };
      }
    }

    if (response.status === 403) {
      return {
        status: "error",
        message:
          "No pudimos verificar que eres una persona. Inténtalo de nuevo.",
      };
    }

    if (response.status === 429) {
      return {
        status: "error",
        message: "Demasiados intentos. Espera un momento y vuelve a intentarlo.",
      };
    }
  } catch {
    // Sin red, CORS, timeout o respuesta que no es JSON: mensaje genérico.
  }

  return { status: "error", message: genericErrorMessage };
}
