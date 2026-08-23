import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Mail, MapPin, Phone, Send, CheckCircle2 } from 'lucide-react';
import { api } from '../api.js';
import { setSeo } from '../seo.js';
import { useSite } from '../context/SiteContext.jsx';

export default function ContactPage() {
  const { site } = useSite();
  const [params] = useSearchParams();
  useEffect(() => {
    setSeo({
      title: 'Contacto | Genial Solutions',
      description: 'Contacta con Genial Solutions para consultas sobre material de hockey patines y patinaje artístico, presupuestos para clubes y botas a medida.',
    });
  }, []);
  const producto = params.get('producto');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: producto ? `Consulta sobre: ${producto}` : '',
    message: producto ? `Hola, me gustaría recibir información sobre "${producto}".` : '',
  });
  const [status, setStatus] = useState({ sending: false, sent: false, error: '' });

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    setStatus({ sending: true, sent: false, error: '' });
    try {
      await api.sendContact(form);
      setStatus({ sending: false, sent: true, error: '' });
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setStatus({ sending: false, sent: false, error: err.message });
    }
  }

  return (
    <div className="container-x py-12">
      <div className="grid gap-12 lg:grid-cols-2">
        <div>
          <h1 className="font-display text-4xl font-black text-ink-900">Contacto</h1>
          <p className="mt-3 max-w-md text-ink-600">
            ¿Tienes dudas sobre un producto, quieres configurar tu bota a medida o necesitas un
            presupuesto para tu club? Escríbenos y te responderemos lo antes posible.
          </p>

          <div className="mt-8 space-y-5">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-genial-50 text-genial-600">
                <Mail size={20} />
              </span>
              <div>
                <h3 className="text-sm font-bold text-ink-900">Email</h3>
                <a href={`mailto:${site.contact?.email}`} className="text-sm text-ink-500 hover:text-genial-700">
                  {site.contact?.email}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-genial-50 text-genial-600">
                <Phone size={20} />
              </span>
              <div>
                <h3 className="text-sm font-bold text-ink-900">Teléfono</h3>
                {site.contact?.phone ? (
                  <a href={`tel:${site.contact.phone}`} className="text-sm text-ink-500 hover:text-genial-700">
                    {site.contact.phone}
                  </a>
                ) : (
                  <p className="text-sm text-ink-500">Atención al cliente en horario comercial</p>
                )}
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-genial-50 text-genial-600">
                <MapPin size={20} />
              </span>
              <div>
                <h3 className="text-sm font-bold text-ink-900">Ubicación</h3>
                <p className="text-sm text-ink-500">{site.contact?.location}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-ink-100 bg-white p-7 shadow-card">
          {status.sent ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <CheckCircle2 className="text-emerald-500" size={56} />
              <h2 className="mt-4 text-xl font-bold text-ink-900">¡Mensaje enviado!</h2>
              <p className="mt-2 text-sm text-ink-500">
                Gracias por contactar con Genial Solutions. Te responderemos pronto.
              </p>
              <button
                onClick={() => setStatus({ sending: false, sent: false, error: '' })}
                className="btn-outline mt-6"
              >
                Enviar otro mensaje
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Nombre *</label>
                  <input
                    className="input"
                    required
                    value={form.name}
                    onChange={(e) => update('name', e.target.value)}
                  />
                </div>
                <div>
                  <label className="label">Email *</label>
                  <input
                    type="email"
                    className="input"
                    required
                    value={form.email}
                    onChange={(e) => update('email', e.target.value)}
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Teléfono</label>
                  <input
                    className="input"
                    value={form.phone}
                    onChange={(e) => update('phone', e.target.value)}
                  />
                </div>
                <div>
                  <label className="label">Asunto</label>
                  <input
                    className="input"
                    value={form.subject}
                    onChange={(e) => update('subject', e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="label">Mensaje *</label>
                <textarea
                  className="input min-h-[140px] resize-y"
                  required
                  value={form.message}
                  onChange={(e) => update('message', e.target.value)}
                />
              </div>
              {status.error && (
                <p className="rounded-lg bg-genial-50 px-3 py-2 text-sm text-genial-700">
                  {status.error}
                </p>
              )}
              <button type="submit" disabled={status.sending} className="btn-primary w-full disabled:opacity-60">
                <Send size={18} />
                {status.sending ? 'Enviando…' : 'Enviar mensaje'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
