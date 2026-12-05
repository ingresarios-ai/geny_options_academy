import React, { useEffect } from 'react';
import './thankyou.css';
import { WHATSAPP_OFFICIAL_BASE } from './WhatsAppSupportBubble';

const WHATSAPP_GROUP_URL = 'https://chat.whatsapp.com/Ek2wmDAmBN67EwkuU4p6uE';
const SURVEY_FORM_URL = 'https://forms.gle/qRRFjvZPmDtdfcUJA';

const WHATSAPP_SUPPORT_URL =
  `${WHATSAPP_OFFICIAL_BASE}?text=` +
  encodeURIComponent(
    'Hola equipo de Ingresarios, acabo de comprar el Seminario de Opciones y necesito soporte con mi acceso.'
  );

export const ThankYouPage: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="ty-root">
      <div className="ty-ambient-glow" aria-hidden="true" />

      <main className="ty-main">
        <div className="ty-wrap">
          {/* Encabezado de Confirmación */}
          <section className="ty-hero">
            <div className="ty-logo-wrap">
              <img
                src="https://assets.cdn.filesafe.space/jTugwykceKyJlATOSvkb/media/6878eca14216d02dcb7e8fc7.png"
                alt="Ingresarios"
                width={176}
                height={40}
              />
            </div>

            <div className="ty-status-pill">
              <span className="ty-status-dot" aria-hidden="true" />
              <span>Compra exitosa · Pago confirmado</span>
            </div>

            <div className="ty-check-icon-wrap" aria-hidden="true">
              <svg
                className="ty-check-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>

            <h1 className="ty-title">
              ¡Felicitaciones por dar el paso y bienvenido al <em>Seminario de Opciones</em>!
            </h1>
            <p className="ty-lead">
              Tu pago fue confirmado y tu lugar está asegurado. Antes de empezar, completa estos 3 pasos. Toman pocos minutos y hacen la diferencia en tu experiencia.
            </p>
          </section>

          <hr className="ty-divider" />

          {/* Lista secuencial de los 3 pasos */}
          <ol className="ty-steps-stack">
            {/* PASO 1 · EL MÁS IMPORTANTE */}
            <li className="ty-step-item ty-step-item--primary">
              <div className="ty-step-head">
                <span className="ty-step-tag ty-step-tag--urgent">
                  <span className="ty-status-dot" aria-hidden="true" />
                  <span>Paso 1 · El más importante</span>
                </span>
                <h2 className="ty-step-heading">Únete al grupo de WhatsApp</h2>
              </div>

              <p className="ty-step-text">
                Por ahí compartimos el material y el link de la transmisión en vivo de todos los martes a las <strong>7:00 p. m. (hora Colombia)</strong>. Es obligatorio estar en la comunidad para no perderte nada.
              </p>

              <div className="ty-step-action">
                <a
                  href={WHATSAPP_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ty-btn ty-btn--whatsapp"
                  id="btn-unirme-grupo-whatsapp"
                >
                  <svg className="ty-btn-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm5.84 14.12c-.24.68-1.42 1.3-1.97 1.38-.51.08-1.18.12-3.41-.81-2.85-1.18-4.69-4.08-4.83-4.27-.14-.19-1.16-1.54-1.16-2.94 0-1.4.73-2.09.99-2.37.26-.28.57-.35.76-.35.19 0 .38 0 .55.01.18.01.42-.07.65.49.24.57.81 1.98.88 2.12.07.14.12.31.02.5-.09.19-.14.31-.28.47-.14.17-.3.37-.43.5-.14.14-.29.3-.12.59.16.28.73 1.2 1.57 1.95 1.08.96 1.99 1.26 2.27 1.4.28.14.45.12.62-.07.17-.19.73-.85.92-1.14.19-.28.38-.24.64-.14.26.09 1.66.78 1.94.92.28.14.47.21.54.33.07.12.07.7-.17 1.38z" />
                  </svg>
                  <span>Unirme al grupo de WhatsApp</span>
                  <span className="ty-btn-arrow" aria-hidden="true">→</span>
                </a>
              </div>
            </li>

            {/* PASO 2 */}
            <li className="ty-step-item">
              <div className="ty-step-head">
                <span className="ty-step-tag">Paso 2</span>
                <h2 className="ty-step-heading">Llena la encuesta</h2>
              </div>

              <p className="ty-step-text">
                Con tus respuestas conocemos en qué punto estás y personalizamos tu experiencia. Toma solo unos minutos.
              </p>

              <div className="ty-step-action">
                <a
                  href={SURVEY_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ty-btn ty-btn--gold"
                  id="btn-responder-encuesta"
                >
                  <svg
                    className="ty-btn-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M9 11l3 3L22 4" />
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                  </svg>
                  <span>Responder la encuesta</span>
                  <span className="ty-btn-arrow" aria-hidden="true">→</span>
                </a>
              </div>
            </li>

            {/* PASO 3 */}
            <li className="ty-step-item">
              <div className="ty-step-head">
                <span className="ty-step-tag">Paso 3</span>
                <h2 className="ty-step-heading">Revisa tu correo</h2>
              </div>

              <p className="ty-step-text">
                Te enviamos a tu correo de compra dos mensajes: tus <strong>credenciales de acceso al curso</strong> y un <strong>correo de bienvenida</strong>. Deberían llegar en los próximos 2 a 5 minutos.
              </p>

              <div className="ty-email-alert-tip">
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>
                  <strong>Tip importante:</strong> si no los ves en tu bandeja principal, revisa la pestaña <strong>Promociones</strong> y las carpetas <strong>Spam</strong> o <strong>Correo no deseado</strong>.
                </span>
              </div>
            </li>
          </ol>

          <hr className="ty-divider" />

          {/* SOPORTE */}
          <section className="ty-support-card" aria-labelledby="ty-support-heading">
            <div className="ty-support-content">
              <span className="ty-support-kicker">Soporte</span>
              <h2 className="ty-support-title" id="ty-support-heading">
                ¿No recibiste el correo o tienes problemas con tu acceso?
              </h2>
              <p className="ty-support-desc">
                Escríbenos y verificamos tu pago para entregarte tu acceso. Atención de lunes a domingo.
              </p>

              <a
                href={WHATSAPP_SUPPORT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="ty-btn ty-btn--outline"
                id="btn-whatsapp-soporte"
              >
                <svg className="ty-btn-icon ty-btn-icon--wa" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm5.84 14.12c-.24.68-1.42 1.3-1.97 1.38-.51.08-1.18.12-3.41-.81-2.85-1.18-4.69-4.08-4.83-4.27-.14-.19-1.16-1.54-1.16-2.94 0-1.4.73-2.09.99-2.37.26-.28.57-.35.76-.35.19 0 .38 0 .55.01.18.01.42-.07.65.49.24.57.81 1.98.88 2.12.07.14.12.31.02.5-.09.19-.14.31-.28.47-.14.17-.3.37-.43.5-.14.14-.29.3-.12.59.16.28.73 1.2 1.57 1.95 1.08.96 1.99 1.26 2.27 1.4.28.14.45.12.62-.07.17-.19.73-.85.92-1.14.19-.28.38-.24.64-.14.26.09 1.66.78 1.94.92.28.14.47.21.54.33.07.12.07.7-.17 1.38z" />
                </svg>
                <span>Hablar con soporte</span>
                <span className="ty-btn-arrow" aria-hidden="true">→</span>
              </a>

              <p className="ty-support-subtext">
                También puedes escribir a{' '}
                <a href="mailto:soporte@ingresarios.com">soporte@ingresarios.com</a>
              </p>
            </div>
          </section>

          <hr className="ty-divider" />

          {/* CIERRE */}
          <div className="ty-closing">
            <p>Nos vemos en la transmisión del martes.</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="ty-footer">
        <div className="ty-wrap ty-footer-inner">
          <div className="ty-footer-links">
            <a href="https://site.ingresarios.net/politicas-privacidad" target="_blank" rel="noopener noreferrer">
              Políticas de Privacidad
            </a>
            <span>·</span>
            <a href="https://site.ingresarios.net/terminos-de-uso-de-informacion" target="_blank" rel="noopener noreferrer">
              Términos y Condiciones
            </a>
            <span>·</span>
            <a href="https://site.ingresarios.net/politicas-tratamiento-de-datos-personales" target="_blank" rel="noopener noreferrer">
              Tratamiento de Datos
            </a>
            <span>·</span>
            <a href="https://www.ingresarios.com/descargo-testimonial" target="_blank" rel="noopener noreferrer">
              Descargo Testimonial
            </a>
          </div>
          <div className="ty-footer-copy">
            Ingresarios © {new Date().getFullYear()} · Todos los derechos reservados.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ThankYouPage;
