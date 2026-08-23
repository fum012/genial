import { useEffect, useRef, useState } from 'react';
import { Save, CheckCircle2, Upload } from 'lucide-react';
import { api } from '../../api.js';
import { SITE_DEFAULTS, mergeSite } from '../../siteContent.js';
import { useSite } from '../../context/SiteContext.jsx';
import Loader from '../../components/Loader.jsx';

function Field({ label, hint, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-ink-400">{hint}</p>}
    </div>
  );
}

function Card({ title, children }) {
  return (
    <section className="rounded-2xl border border-ink-100 bg-white p-6">
      <h2 className="mb-4 text-lg font-bold text-ink-900">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

// Subcomponente: logo con preview + subir archivo + URL.
function LogoField({ label, value, dark, onChange }) {
  const ref = useRef(null);
  const [uploading, setUploading] = useState(false);
  async function upload(files) {
    if (!files?.length) return;
    setUploading(true);
    try {
      const urls = await api.uploadImages(files);
      onChange(urls[0]);
    } finally {
      setUploading(false);
      if (ref.current) ref.current.value = '';
    }
  }
  return (
    <Field label={label}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <div
          className={`flex h-16 w-full shrink-0 items-center justify-center rounded-lg border border-ink-200 p-2 sm:w-40 ${
            dark ? 'bg-ink-950' : 'bg-white'
          }`}
        >
          {value ? <img src={value} alt="" className="max-h-full max-w-full object-contain" /> : <span className="text-xs text-ink-400">(sin logo)</span>}
        </div>
        <div className="w-full flex-1 space-y-2">
          <input
            ref={ref}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => upload(e.target.files)}
          />
          <button type="button" onClick={() => ref.current?.click()} disabled={uploading} className="btn-outline py-2 text-sm disabled:opacity-60">
            <Upload size={15} /> {uploading ? 'Subiendo…' : 'Subir imagen'}
          </button>
          <input className="input py-2 text-xs" placeholder="o URL del logo" value={value} onChange={(e) => onChange(e.target.value)} />
        </div>
      </div>
    </Field>
  );
}

export default function AdminSite() {
  const { reload } = useSite();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getSettings('site').then((d) => setForm(mergeSite(d))).catch(() => setForm(SITE_DEFAULTS));
  }, []);

  if (!form) return <Loader />;

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setContact = (k, v) => setForm((f) => ({ ...f, contact: { ...f.contact, [k]: v } }));
  const setFooter = (k, v) => setForm((f) => ({ ...f, footer: { ...f.footer, [k]: v } }));
  const setSocial = (k, v) => setForm((f) => ({ ...f, social: { ...f.social, [k]: v } }));

  async function save() {
    setSaving(true);
    setError('');
    try {
      await api.updateSettings('site', form);
      await reload();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const SaveBtn = (
    <button onClick={save} disabled={saving} className="btn-primary disabled:opacity-60">
      {saved ? <CheckCircle2 size={18} /> : <Save size={18} />}
      {saving ? 'Guardando…' : saved ? 'Guardado' : 'Guardar cambios'}
    </button>
  );

  return (
    <div className="max-w-3xl">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Configuración · Web</p>
          <h1 className="text-2xl font-extrabold text-ink-900">General (logo y contacto)</h1>
          <p className="text-sm text-ink-500">Logo, datos de contacto y pie de página de toda la web.</p>
        </div>
        {SaveBtn}
      </div>

      {error && <p className="mb-4 rounded-lg bg-genial-50 px-3 py-2 text-sm text-genial-700">{error}</p>}

      <div className="space-y-6">
        <Card title="Logo y marca">
          <Field label="Nombre de la marca">
            <input className="input" value={form.brandName} onChange={(e) => set('brandName', e.target.value)} />
          </Field>
          <LogoField label="Logo (fondos claros · cabecera)" value={form.logoDark} onChange={(v) => set('logoDark', v)} />
          <LogoField label="Logo (fondos oscuros · footer)" value={form.logoLight} dark onChange={(v) => set('logoLight', v)} />
          <Field label="Alto del logo en la cabecera (px)">
            <input type="number" className="input w-32" value={form.logoHeight} onChange={(e) => set('logoHeight', Number(e.target.value) || 80)} />
          </Field>
          <Field label="Texto de la barra superior">
            <input className="input" value={form.topbar} onChange={(e) => set('topbar', e.target.value)} />
          </Field>
        </Card>

        <Card title="Contacto">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Email">
              <input className="input" value={form.contact.email} onChange={(e) => setContact('email', e.target.value)} />
            </Field>
            <Field label="Teléfono">
              <input className="input" value={form.contact.phone} onChange={(e) => setContact('phone', e.target.value)} />
            </Field>
            <Field label="WhatsApp" hint="Con prefijo internacional, p. ej. 34600111222.">
              <input className="input" value={form.contact.whatsapp} onChange={(e) => setContact('whatsapp', e.target.value)} />
            </Field>
            <Field label="Ubicación">
              <input className="input" value={form.contact.location} onChange={(e) => setContact('location', e.target.value)} />
            </Field>
          </div>
        </Card>

        <Card title="Redes sociales">
          <p className="-mt-2 text-xs text-ink-400">Pega la URL completa. Las que dejes vacías no aparecen en el footer.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Instagram">
              <input className="input" placeholder="https://instagram.com/…" value={form.social?.instagram || ''} onChange={(e) => setSocial('instagram', e.target.value)} />
            </Field>
            <Field label="Facebook">
              <input className="input" placeholder="https://facebook.com/…" value={form.social?.facebook || ''} onChange={(e) => setSocial('facebook', e.target.value)} />
            </Field>
            <Field label="YouTube">
              <input className="input" placeholder="https://youtube.com/…" value={form.social?.youtube || ''} onChange={(e) => setSocial('youtube', e.target.value)} />
            </Field>
            <Field label="X / Twitter">
              <input className="input" placeholder="https://x.com/…" value={form.social?.twitter || ''} onChange={(e) => setSocial('twitter', e.target.value)} />
            </Field>
          </div>
        </Card>

        <Card title="Pie de página">
          <Field label="Descripción del footer">
            <textarea className="input min-h-[90px]" value={form.footer.description} onChange={(e) => setFooter('description', e.target.value)} />
          </Field>
        </Card>

        <div className="flex justify-end">{SaveBtn}</div>
      </div>
    </div>
  );
}
