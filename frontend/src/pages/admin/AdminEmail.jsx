import { useEffect, useState } from 'react';
import { Save, CheckCircle2, Send, Mail } from 'lucide-react';
import { api } from '../../api.js';
import Loader from '../../components/Loader.jsx';

const EMPTY = {
  senderEmail: '',
  senderAlias: '',
  recipientEmail: '',
  tenant: '',
  clientId: '',
  secretId: '',
};

function Field({ label, children, hint }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-ink-400">{hint}</p>}
    </div>
  );
}

export default function AdminEmail() {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [msg, setMsg] = useState(null); // { type: 'ok'|'error', text }

  useEffect(() => {
    api.getEmailConfig().then((d) => setForm({ ...EMPTY, ...d })).catch(() => setForm(EMPTY));
  }, []);

  if (!form) return <Loader />;

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function save() {
    setSaving(true);
    setMsg(null);
    try {
      await api.updateEmailConfig(form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  }

  async function sendTest() {
    setTesting(true);
    setMsg(null);
    try {
      await api.updateEmailConfig(form); // guarda antes de probar
      const r = await api.sendTestEmail(form);
      setMsg({ type: 'ok', text: r.message || 'Email de prueba enviado.' });
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Configuración</p>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-ink-900">
          <Mail size={22} /> Configuración de Email
        </h1>
        <p className="text-sm text-ink-500">
          Cuando alguien escriba desde el formulario de contacto, se enviará un aviso por email
          mediante Microsoft Graph.
        </p>
      </div>

      {msg && (
        <p
          className={`mb-4 rounded-lg px-3 py-2 text-sm ${
            msg.type === 'ok' ? 'bg-emerald-50 text-emerald-700' : 'bg-genial-50 text-genial-700'
          }`}
        >
          {msg.text}
        </p>
      )}

      <div className="rounded-2xl border border-ink-100 bg-white p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Email remitente" hint="Buzón desde el que se envía (debe permitir Graph SendMail).">
            <input className="input" value={form.senderEmail} onChange={(e) => set('senderEmail', e.target.value)} placeholder="correo@dominio.com" />
          </Field>
          <Field label="Tenant ID">
            <input className="input font-mono text-sm" value={form.tenant} onChange={(e) => set('tenant', e.target.value)} />
          </Field>

          <Field label="Alias del remitente">
            <input className="input" value={form.senderAlias} onChange={(e) => set('senderAlias', e.target.value)} placeholder="Nombre que verá el destinatario" />
          </Field>
          <Field label="Client ID">
            <input className="input font-mono text-sm" value={form.clientId} onChange={(e) => set('clientId', e.target.value)} />
          </Field>

          <Field label="Email destinatario" hint="A dónde llegan los avisos del formulario de contacto.">
            <input className="input" value={form.recipientEmail} onChange={(e) => set('recipientEmail', e.target.value)} placeholder="avisos@dominio.com" />
          </Field>
          <Field label="Secret ID" hint="Se guarda de forma privada; nunca se muestra en la web pública.">
            <input className="input font-mono text-sm" type="password" value={form.secretId} onChange={(e) => set('secretId', e.target.value)} />
          </Field>
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button onClick={sendTest} disabled={testing} className="btn-dark disabled:opacity-60">
            <Send size={18} /> {testing ? 'Enviando…' : 'Enviar email de prueba'}
          </button>
          <button onClick={save} disabled={saving} className="btn-primary disabled:opacity-60">
            {saved ? <CheckCircle2 size={18} /> : <Save size={18} />}
            {saving ? 'Guardando…' : saved ? 'Guardado' : 'Guardar datos'}
          </button>
        </div>
      </div>
    </div>
  );
}
