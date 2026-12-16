"use client";

import { useState } from "react";

import { LuMessageCircle, LuX, LuSend } from "react-icons/lu";

/**
 * Widget de chat flotante (FAB) anclado en la esquina inferior derecha. Abre un
 * panel de conversación que, por ahora, es solo una maqueta visual: todavía no
 * envía mensajes ni se conecta a ningún backend. Sirve como base para integrar
 * el chatbot más adelante.
 */
export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);

  function toggleChat() {
    setIsOpen((previous) => !previous);
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4">
      {isOpen ? (
        <section
          aria-label="Chat de Ponchos Tech"
          className="flex h-[28rem] w-[22rem] max-w-[calc(100vw-3rem)] flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl"
        >
          <header className="flex items-center justify-between bg-brand-blue px-5 py-4 text-white">
            <div className="flex flex-col">
              <span className="font-body text-sm font-semibold">
                Ponchos Tech
              </span>
              <span className="font-body text-xs text-white/80">
                Normalmente respondemos en minutos
              </span>
            </div>
            <button
              type="button"
              onClick={toggleChat}
              aria-label="Cerrar chat"
              className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-white"
            >
              <LuX className="h-5 w-5" aria-hidden />
            </button>
          </header>

          <div className="flex flex-1 flex-col gap-3 overflow-y-auto bg-brand-blue-soft/40 p-4">
            <div className="max-w-[80%] rounded-2xl rounded-tl-sm bg-white px-4 py-3 font-body text-sm text-dark-navy shadow-sm">
              ¡Hola! 👋 ¿En qué podemos ayudarte hoy?
            </div>
          </div>

          <form
            className="flex items-center gap-2 border-t border-neutral-200 bg-white p-3"
            onSubmit={(event) => event.preventDefault()}
          >
            <input
              type="text"
              placeholder="Escribe tu mensaje…"
              disabled
              aria-label="Escribe tu mensaje"
              className="flex-1 rounded-full border border-neutral-200 bg-neutral-100 px-4 py-2 font-body text-sm text-dark-navy placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-brand-blue/30 disabled:cursor-not-allowed"
            />
            <button
              type="submit"
              disabled
              aria-label="Enviar mensaje"
              className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-brand-blue text-white transition-colors hover:bg-brand-blue-dark focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LuSend className="h-4 w-4" aria-hidden />
            </button>
          </form>
        </section>
      ) : null}

      <button
        type="button"
        onClick={toggleChat}
        aria-label={isOpen ? "Cerrar chat" : "Abrir chat"}
        aria-expanded={isOpen}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-blue text-white shadow-lg transition-colors hover:bg-brand-blue-dark focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2"
      >
        {isOpen ? (
          <LuX className="h-6 w-6" aria-hidden />
        ) : (
          <LuMessageCircle className="h-6 w-6" aria-hidden />
        )}
      </button>
    </div>
  );
}
