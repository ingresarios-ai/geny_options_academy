import React from 'react';
import './whatsappBubble.css';

export const WHATSAPP_OFFICIAL_PHONE = '573206949729';
export const WHATSAPP_OFFICIAL_BASE = `https://wa.me/${WHATSAPP_OFFICIAL_PHONE}`;

const DEFAULT_SUPPORT_MSG =
  'Hola equipo de Ingresarios, estoy viendo la página del Seminario de Opciones Financieras y tengo una consulta.';

export interface WhatsAppSupportBubbleProps {
  liftForSticky?: boolean;
  message?: string;
}

export const WhatsAppSupportBubble: React.FC<WhatsAppSupportBubbleProps> = ({
  liftForSticky = false,
  message = DEFAULT_SUPPORT_MSG,
}) => {
  const href = `${WHATSAPP_OFFICIAL_BASE}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      id="btn-whatsapp-burbuja"
      className={`wa-bubble${liftForSticky ? ' is-lifted' : ''}`}
      aria-label="Hablar con soporte oficial de Ingresarios por WhatsApp"
    >
      <span className="wa-bubble-label" aria-hidden="true">
        ¿Tienes dudas? Escríbenos
      </span>
      <span className="wa-bubble-icon" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm5.84 14.12c-.24.68-1.42 1.3-1.97 1.38-.51.08-1.18.12-3.41-.81-2.85-1.18-4.69-4.08-4.83-4.27-.14-.19-1.16-1.54-1.16-2.94 0-1.4.73-2.09.99-2.37.26-.28.57-.35.76-.35.19 0 .38 0 .55.01.18.01.42-.07.65.49.24.57.81 1.98.88 2.12.07.14.12.31.02.5-.09.19-.14.31-.28.47-.14.17-.3.37-.43.5-.14.14-.29.3-.12.59.16.28.73 1.2 1.57 1.95 1.08.96 1.99 1.26 2.27 1.4.28.14.45.12.62-.07.17-.19.73-.85.92-1.14.19-.28.38-.24.64-.14.26.09 1.66.78 1.94.92.28.14.47.21.54.33.07.12.07.7-.17 1.38z" />
        </svg>
      </span>
    </a>
  );
};

export default WhatsAppSupportBubble;
