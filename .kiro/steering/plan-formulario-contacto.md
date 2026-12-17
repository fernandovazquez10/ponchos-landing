# Plan: formulario de contacto seguro

Conecta el formulario de la landing con el CRM (Django) y lo protege de bots con
Cloudflare Turnstile. La landing sigue siendo un sitio estático.

| Parte | Alcance |
|---|---|
| Landing | Se implementa en este repo |
| Django (`ponchos-crm`) | Ya implementado en su repo; aquí queda el contrato y el diseño original |
| Cloudflare | Configuración manual en el panel |

## 1. Flujo

1. Turnstile entrega un token temporal al navegador.
2. La landing envía los datos y el token a `POST /api/v1/request_from_landing/`.
3. Django valida los campos y le pregunta a Cloudflare si el token es válido.
4. Solo si lo es, crea el `Lead`.

La verificación del paso 3 es la que protege. Sin ella, un bot puede llamar directo
al endpoint aunque el formulario muestre el widget.

## 2. Contrato del endpoint

`POST /api/v1/request_from_landing/` con `Content-Type: application/json`, sin cookies ni sesión.

### Petición

| Campo | Obligatorio | Máximo | Notas |
|---|---|---|---|
| `name` | Sí | 100 | |
| `email` | Sí | 254 | Formato de correo |
| `phone` | Sí | 16 | En E.164: `+`, lada del país y número, sin espacios |
| `company` | No | 150 | Cadena vacía si no se llena |
| `message` | Sí | 2000 | |
| `contact_ref` | Sí | – | Campo trampa; siempre vacío si es una persona |
| `turnstile_token` | Sí | 2048 | Dura 5 minutos y sirve una sola vez |

```json
{
  "name": "Ana López",
  "email": "ana@empresa.com",
  "phone": "+525512345678",
  "company": "Empresa SA",
  "message": "Necesito un punto de venta.",
  "contact_ref": "",
  "turnstile_token": "0.abc..."
}
```

### Respuestas

| Código | Cuándo | Cuerpo |
|---|---|---|
| `201` | Lead recibido, duplicado o trampa llena | `{"detail": "Mensaje recibido."}` |
| `400` | Campos inválidos | `{"errors": {"email": ["Correo inválido."]}}` |
| `403` | Token inválido, vencido o repetido | `{"detail": "Verificación fallida."}` |
| `429` | Demasiadas peticiones | Lo puede generar Cloudflare, sin JSON |
| `503` | No se pudo consultar a Turnstile | `{"detail": "Intenta más tarde."}` |

- Las claves de `errors` son los nombres de la petición (`name`, `message`), no los
  del modelo (`first_name`, `description`). La landing muestra el primer mensaje de
  cada campo.
- Los duplicados responden `201` para no revelar quién ya está en el CRM.

## 3. Landing

| Archivo | Cambio |
|---|---|
| `src/lib/leads.ts` | Nuevo. Tipos del contrato, longitudes máximas y envío con límite de 15 s |
| `src/components/ui/TurnstileWidget.tsx` | Nuevo. Carga el script y entrega el token |
| `src/components/home/ContactForm.tsx` | Teléfono obligatorio, campo trampa, widget y estados de envío |
| `src/lib/phone.ts` | Nuevo. Validación y conversión a E.164 con `libphonenumber-js` |
| `src/components/ui/PhoneInput.tsx` | Nuevo. Teléfono con selector de país (México por defecto) |
| `src/components/ui/CountrySelect.tsx` | Nuevo. Selector con bandera y buscador por nombre o lada |
| `public/flags/` | Nuevo. Banderas SVG de `country-flag-icons` (licencia MIT) |

Comportamiento:

- El teléfono se valida según el país elegido. Si se escribe con `+`, el selector
  cambia solo al país del número.
- Sin token no se envía. Después de cada intento se pide un token nuevo.
- El botón se deshabilita mientras envía. Si falla, se conservan los datos escritos.
- `403`, `429` y los demás errores muestran un mensaje en español.
- Con éxito, el formulario se reemplaza por un agradecimiento.

### Variables

| Variable | Desarrollo | Producción |
|---|---|---|
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | `1x00000000000000000000AA` (prueba) | Site key real |
| `NEXT_PUBLIC_MASTER_URL` | `http://localhost:8000` | `https://crm.ponchos.tech` |

- Son públicas y se incrustan **al construir**: si cambian, hay que volver a desplegar.
- En local van en `.env.development.local`, que `next build` no lee. Así la clave de
  prueba no termina en producción.

## 4. Django (diseño original)

El endpoint ya existe en `ponchos-crm`; si algo difiere, manda ese código.

### Configuración

- Variables en `.env`: `TURNSTILE_SECRET_KEY`, `TURNSTILE_HOSTNAMES`
  (`www.ponchos.tech`) y `CORS_ALLOWED_ORIGINS` (`https://www.ponchos.tech`).
- `django-cors-headers` para responder la petición previa `OPTIONS` que hace el
  navegador. Limitarlo a `/api/v1/request_from_landing/` y a orígenes exactos, nunca `*`. Su middleware
  va antes de `WhiteNoiseMiddleware`.
- CORS no frena bots: solo controla qué sitios pueden llamar desde un navegador.

### Orden de la vista

Vista nueva en `main/api.py`, con `csrf_exempt` como las existentes:

1. Rechazar cuerpos demasiado grandes o que no sean un objeto JSON (`400`).
2. Si `contact_ref` trae texto, responder `201` sin guardar nada.
3. Validar los campos con un `forms.Form` y los máximos del contrato. Varias columnas
   de `Lead` no tienen `max_length`, así que el límite debe ponerse aquí.
4. Verificar el token. Va después de los campos para no gastar una llamada externa en
   datos inválidos.
5. Crear el `Lead` con `full_clean()` antes de `save()`; `save()` solo no ejecuta
   `Lead.clean()`.

### Verificación del token

`POST https://challenges.cloudflare.com/turnstile/v0/siteverify` con `secret`,
`response` y, opcional, `remoteip`. Usar un límite de unos 5 segundos. Aceptar solo si:

- `success` es `true`.
- `hostname` está en `TURNSTILE_HOSTNAMES`.
- `action` es `contact`, el valor que envía la landing.

Si Cloudflare no responde o devuelve `internal-error`, contestar `503` y no crear el
lead. Las claves de prueba devuelven
`hostname` `example.com` y ningún `action`. Por eso en local se usa
`TURNSTILE_HOSTNAMES=example.com` y `TURNSTILE_ACTION=` vacía; en producción, los dominios
reales y `contact`.

### Correspondencia con `Lead`

| Contrato | `Lead` |
|---|---|
| `name` | `first_name` |
| `email` | `email` |
| `phone` | `phone`; ya llega en E.164, pero se revalida con el campo de `main/widgets.py` |
| `company` | `company_name` |
| `message` | `description` |
| – | `lead_source` = "Sitio web", asignada por Django |

- La fuente "Sitio web" debe existir; conviene crearla con una migración de datos.
- `Lead.clean()` rechaza la combinación repetida de nombre, teléfono y correo.
  **Decisión pendiente:** qué hacer con el mensaje nuevo de un lead existente.
  Recomendado: guardarlo como `Request` ligada a ese lead, para no perderlo.

### Pruebas mínimas

- Petición válida crea un lead con la fuente y el teléfono correctos.
- Token inválido, `hostname` ajeno o `action` distinta: `403` y ningún lead.
- Turnstile caído: `503` y ningún lead.
- Campo trampa lleno y duplicado: `201` y ningún lead nuevo.
- Origen no permitido: respuesta sin cabeceras CORS.

La llamada a Cloudflare se simula en las pruebas.

## 5. Cloudflare

Los nombres del panel pueden variar un poco.

### Turnstile

1. En el panel, abrir **Turnstile** → **Add widget**.
2. Nombre: `ponchos-landing-contacto`.
3. Hostnames: `www.ponchos.tech`, y `ponchos.tech` si también sirve el sitio. No
   agregar `localhost`; en local se usan las claves de prueba.
4. Modo: **Managed**, que solo pide interacción cuando hay sospecha.
5. Crear y copiar las dos claves:
   - **Site key** → variable de la landing.
   - **Secret key** → `.env` de Django. Nunca en la landing ni en git.

### Despliegue de la landing (Workers, archivos estáticos)

`wrangler.jsonc` indica que solo se publica `out/`. Sin ese archivo, Cloudflare intenta
adaptar el proyecto como app de Next con servidor (OpenNext) y el despliegue falla.

1. Proyecto de Workers conectado al repositorio. Build: `npm run build`. Deploy:
   `npx wrangler deploy`.
2. Definir las dos variables `NEXT_PUBLIC_*` como variables **de build**, no de ejecución.
3. Conectar los dominios `www.ponchos.tech` y `ponchos.tech` como Custom Domain.
4. La dirección `workers.dev` es otro dominio: ahí el formulario no funciona con la clave
   real ni con el CORS de producción.

### Límite de peticiones

Solo aplica si el dominio del CRM pasa por Cloudflare (proxy activo o Tunnel).

1. En el dominio del CRM, abrir las reglas de seguridad → **Rate limiting rules**.
2. Condición: ruta igual a `/api/v1/request_from_landing/`.
3. Límite inicial: 5 peticiones cada 10 segundos por IP. Acción: bloquear.

El plan gratuito permite una sola regla, con ventana y bloqueo de 10 segundos. Frena
ráfagas, no envíos lentos; si hiciera falta, agregar un límite por hora en Django. Para
que nadie evite la regla, el servidor no debe aceptar tráfico directo desde internet.

## 6. Orden de trabajo

1. Landing con claves de prueba.
2. Endpoint en Django según el contrato, con sus pruebas.
3. Prueba local de los dos juntos.
4. Widget real, variables, despliegue de Django y después de la landing.
5. Regla de límite de peticiones.

### Verificación en producción

- [ ] Un envío real crea el lead con fuente "Sitio web".
- [ ] Un `POST` con `curl` y token inventado responde `403`.
- [ ] Repetir un token ya usado responde `403`.
- [ ] Una ráfaga desde la misma IP recibe `429`.
- [ ] La secret key no aparece en los archivos de `out/`.

## Pendientes

- Confirmar el dominio público del CRM.
- Decidir el manejo de duplicados.
- Publicar un aviso de privacidad y enlazarlo en el formulario, porque pide datos
  personales.

## Referencias

- [Validación en servidor](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
- [Claves de prueba](https://developers.cloudflare.com/turnstile/troubleshooting/testing/)
- [Límites de peticiones](https://developers.cloudflare.com/waf/rate-limiting-rules/)
- [Archivos estáticos en Workers](https://developers.cloudflare.com/workers/static-assets/)
