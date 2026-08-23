import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { api } from '../../api.js';
import Modal from '../../components/Modal.jsx';
import Loader from '../../components/Loader.jsx';

const EMPTY = { name: '', parent_id: '', description: '', icon: '', position: 0, is_active: true, meta_title: '', meta_description: '' };
const ICONS = ['shield', 'sparkles', 'boot', 'skate', 'wheel', 'stick', 'helmet', 'shirt', 'bag', 'box', 'package'];

function ordered(flat) {
  const byParent = new Map();
  flat.forEach((c) => {
    const key = c.parent_id || 0;
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key).push(c);
  });
  const out = [];
  const walk = (parent, depth) => {
    (byParent.get(parent) || [])
      .sort((a, b) => a.position - b.position || a.name.localeCompare(b.name))
      .forEach((c) => {
        out.push({ ...c, depth });
        walk(c.id, depth + 1);
      });
  };
  walk(0, 0);
  return out;
}

export default function AdminCategories() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    const flat = await api.getCategoriesFlat();
    setList(ordered(flat));
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY);
    setError('');
    setModalOpen(true);
  }

  function openEdit(c) {
    setEditing(c);
    setForm({
      name: c.name,
      parent_id: c.parent_id || '',
      description: c.description || '',
      icon: c.icon || '',
      position: c.position || 0,
      is_active: !!c.is_active,
      meta_title: c.meta_title || '',
      meta_description: c.meta_description || '',
    });
    setError('');
    setModalOpen(true);
  }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    const payload = {
      ...form,
      parent_id: form.parent_id ? Number(form.parent_id) : null,
      position: Number(form.position) || 0,
    };
    try {
      if (editing) await api.updateCategory(editing.id, payload);
      else await api.createCategory(payload);
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(c) {
    if (!confirm(`¿Eliminar "${c.name}"? Se eliminarán también sus subcategorías y productos.`)) return;
    await api.deleteCategory(c.id);
    await load();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-ink-900">Categorías</h1>
          <p className="text-sm text-ink-500">{list.length} categorías</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus size={18} /> Nueva categoría
        </button>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-ink-100 bg-white">
          <table className="w-full min-w-[420px] text-sm">
            <thead className="bg-ink-50 text-left text-xs uppercase tracking-wide text-ink-500">
              <tr>
                <th className="px-4 py-3">Nombre</th>
                <th className="hidden px-4 py-3 sm:table-cell">Slug</th>
                <th className="hidden px-4 py-3 sm:table-cell">Estado</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {list.map((c) => (
                <tr key={c.id} className="hover:bg-ink-50/50">
                  <td className="px-4 py-3">
                    <span style={{ paddingLeft: c.depth * 20 }} className="font-medium text-ink-900">
                      {c.depth > 0 && <span className="text-ink-300">└ </span>}
                      {c.name}
                    </span>
                  </td>
                  <td className="hidden px-4 py-3 font-mono text-xs text-ink-400 sm:table-cell">{c.slug}</td>
                  <td className="hidden px-4 py-3 sm:table-cell">
                    {c.is_active ? (
                      <span className="badge bg-emerald-50 text-emerald-700">Activa</span>
                    ) : (
                      <span className="badge bg-ink-100 text-ink-500">Oculta</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => openEdit(c)} className="rounded-lg p-2 text-ink-500 hover:bg-ink-100 hover:text-ink-900">
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => remove(c)} className="rounded-lg p-2 text-ink-500 hover:bg-genial-50 hover:text-genial-700">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Editar categoría' : 'Nueva categoría'}>
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="label">Nombre *</label>
            <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Categoría padre</label>
              <select
                className="input"
                value={form.parent_id}
                onChange={(e) => setForm({ ...form, parent_id: e.target.value })}
              >
                <option value="">— Raíz —</option>
                {list
                  .filter((c) => !editing || c.id !== editing.id)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {' '.repeat(c.depth * 3)}
                      {c.name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="label">Icono</label>
              <select className="input" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })}>
                <option value="">(ninguno)</option>
                {ICONS.map((i) => (
                  <option key={i} value={i}>
                    {i}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Descripción</label>
            <textarea className="input min-h-[80px]" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Posición</label>
              <input type="number" className="input" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
            </div>
            <label className="mt-7 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
              Activa (visible en la tienda)
            </label>
          </div>

          <fieldset className="rounded-xl border border-ink-200 p-4">
            <legend className="px-2 text-sm font-bold text-ink-900">SEO</legend>
            <div className="space-y-4">
              <div>
                <label className="label">Meta título</label>
                <input
                  className="input"
                  placeholder={form.name || 'Título para Google'}
                  value={form.meta_title}
                  onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Meta descripción</label>
                <textarea
                  className="input min-h-[70px]"
                  placeholder={form.description || 'Resumen para los resultados de Google'}
                  value={form.meta_description}
                  onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
                />
              </div>
            </div>
          </fieldset>

          {error && <p className="rounded-lg bg-genial-50 px-3 py-2 text-sm text-genial-700">{error}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">
              Cancelar
            </button>
            <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
              {saving ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
