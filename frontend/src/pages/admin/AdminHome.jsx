import { useEffect, useState } from 'react';
import { Plus, Trash2, Save, CheckCircle2 } from 'lucide-react';
import { api } from '../../api.js';
import { FEATURE_ICONS, FEATURE_ICON_NAMES, HOME_DEFAULTS } from '../../homeContent.jsx';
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

export default function AdminHome() {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getSettings('home')
      .then((d) => setForm({ ...HOME_DEFAULTS, ...d, hero: { ...HOME_DEFAULTS.hero, ...(d.hero || {}) }, cta: { ...HOME_DEFAULTS.cta, ...(d.cta || {}) } }))
      .catch(() => setForm(HOME_DEFAULTS));
  }, []);

  if (!form) return <Loader />;

  const setHero = (k, v) => setForm((f) => ({ ...f, hero: { ...f.hero, [k]: v } }));
  const setCta = (k, v) => setForm((f) => ({ ...f, cta: { ...f.cta, [k]: v } }));
  const setFeature = (i, k, v) =>
    setForm((f) => ({ ...f, features: f.features.map((x, j) => (j === i ? { ...x, [k]: v } : x)) }));
  const addFeature = () =>
    setForm((f) => ({ ...f, features: [...(f.features || []), { icon: 'Star', title: '', text: '' }] }));
  const removeFeature = (i) =>
    setForm((f) => ({ ...f, features: f.features.filter((_, j) => j !== i) }));

  async function save() {
    setSaving(true);
    setError('');
    try {
      await api.updateSettings('home', form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Configuración · Web</p>
          <h1 className="text-2xl font-extrabold text-ink-900">Página de inicio</h1>
          <p className="text-sm text-ink-500">Edita los textos y bloques de la home (lo que no son productos).</p>
        </div>
        <button onClick={save} disabled={saving} className="btn-primary disabled:opacity-60">
          {saved ? <CheckCircle2 size={18} /> : <Save size={18} />}
          {saving ? 'Guardando…' : saved ? 'Guardado' : 'Guardar cambios'}
        </button>
      </div>

      {error && <p className="mb-4 rounded-lg bg-genial-50 px-3 py-2 text-sm text-genial-700">{error}</p>}

      <div className="space-y-6">
        {/* HERO */}
        <Card title="Cabecera (Hero)">
          <Field label="Etiqueta superior">
            <input className="input" value={form.hero.badge} onChange={(e) => setHero('badge', e.target.value)} />
          </Field>
          <Field label="Título" hint="Pon *asteriscos* alrededor de las palabras que quieras en cursiva.">
            <textarea className="input min-h-[70px]" value={form.hero.title} onChange={(e) => setHero('title', e.target.value)} />
          </Field>
          <Field label="Subtítulo">
            <textarea className="input min-h-[80px]" value={form.hero.subtitle} onChange={(e) => setHero('subtitle', e.target.value)} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Botón principal · texto">
              <input className="input" value={form.hero.primaryText} onChange={(e) => setHero('primaryText', e.target.value)} />
            </Field>
            <Field label="Botón principal · enlace">
              <input className="input" value={form.hero.primaryLink} onChange={(e) => setHero('primaryLink', e.target.value)} />
            </Field>
            <Field label="Botón secundario · texto">
              <input className="input" value={form.hero.secondaryText} onChange={(e) => setHero('secondaryText', e.target.value)} />
            </Field>
            <Field label="Botón secundario · enlace">
              <input className="input" value={form.hero.secondaryLink} onChange={(e) => setHero('secondaryLink', e.target.value)} />
            </Field>
          </div>
        </Card>

        {/* VENTAJAS */}
        <Card title="Ventajas (la fila de iconos)">
          <div className="space-y-3">
            {form.features.map((f, i) => {
              const Icon = FEATURE_ICONS[f.icon] || FEATURE_ICONS.Star;
              return (
                <div key={i} className="flex flex-wrap items-start gap-3 rounded-xl border border-ink-100 p-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-genial-50 text-genial-600">
                    <Icon size={18} />
                  </span>
                  <select
                    className="input w-32 shrink-0"
                    value={f.icon}
                    onChange={(e) => setFeature(i, 'icon', e.target.value)}
                  >
                    {FEATURE_ICON_NAMES.map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                  <input
                    className="input flex-1"
                    placeholder="Título"
                    value={f.title}
                    onChange={(e) => setFeature(i, 'title', e.target.value)}
                  />
                  <input
                    className="input flex-1 basis-full sm:basis-0"
                    placeholder="Texto"
                    value={f.text}
                    onChange={(e) => setFeature(i, 'text', e.target.value)}
                  />
                  <button onClick={() => removeFeature(i)} className="rounded-lg p-2 text-ink-400 hover:bg-genial-50 hover:text-genial-700">
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>
          <button onClick={addFeature} className="btn-outline">
            <Plus size={16} /> Añadir ventaja
          </button>
        </Card>

        {/* TÍTULOS DE SECCIÓN */}
        <Card title="Títulos de secciones">
          <Field label="Título “Explora por categoría”">
            <input className="input" value={form.categoriesTitle} onChange={(e) => setForm({ ...form, categoriesTitle: e.target.value })} />
          </Field>
          <Field label="Subtítulo de categorías">
            <input className="input" value={form.categoriesSubtitle} onChange={(e) => setForm({ ...form, categoriesSubtitle: e.target.value })} />
          </Field>
          <Field label="Título “Destacados”">
            <input className="input" value={form.featuredTitle} onChange={(e) => setForm({ ...form, featuredTitle: e.target.value })} />
          </Field>
        </Card>

        {/* CTA */}
        <Card title="Bloque final (llamada a la acción)">
          <Field label="Título">
            <input className="input" value={form.cta.title} onChange={(e) => setCta('title', e.target.value)} />
          </Field>
          <Field label="Texto">
            <textarea className="input min-h-[70px]" value={form.cta.text} onChange={(e) => setCta('text', e.target.value)} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Botón · texto">
              <input className="input" value={form.cta.buttonText} onChange={(e) => setCta('buttonText', e.target.value)} />
            </Field>
            <Field label="Botón · enlace">
              <input className="input" value={form.cta.buttonLink} onChange={(e) => setCta('buttonLink', e.target.value)} />
            </Field>
          </div>
        </Card>

        <div className="flex justify-end">
          <button onClick={save} disabled={saving} className="btn-primary disabled:opacity-60">
            {saved ? <CheckCircle2 size={18} /> : <Save size={18} />}
            {saving ? 'Guardando…' : saved ? 'Guardado' : 'Guardar cambios'}
          </button>
        </div>
      </div>
    </div>
  );
}
