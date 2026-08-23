import { useEffect, useRef, useState } from 'react';
import { Plus, Pencil, Trash2, Search, Upload, X, Link2 } from 'lucide-react';
import { api, formatPrice } from '../../api.js';

// slug a partir de un texto (para sugerir el slug SEO en el cliente)
const toSlug = (s) =>
  String(s)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
import Modal from '../../components/Modal.jsx';
import Loader from '../../components/Loader.jsx';

const EMPTY = {
  name: '',
  brand: '',
  category_id: '',
  price: '',
  old_price: '',
  stock: 10,
  short_desc: '',
  description: '',
  images: [],
  video_url: '',
  slug: '',
  meta_title: '',
  meta_description: '',
  meta_keywords: '',
  is_featured: false,
  is_active: true,
};

// Aplana el árbol de categorías para el <select>, con sangría por nivel.
function flattenForSelect(flat) {
  const byParent = new Map();
  flat.forEach((c) => {
    const key = c.parent_id || 0;
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key).push(c);
  });
  const out = [];
  const walk = (parent, depth) => {
    (byParent.get(parent) || [])
      .sort((a, b) => a.position - b.position)
      .forEach((c) => {
        out.push({ ...c, depth });
        walk(c.id, depth + 1);
      });
  };
  walk(0, 0);
  return out;
}

export default function AdminProducts() {
  const [products, setProducts] = useState({ items: [], total: 0, pages: 1, page: 1 });
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const fileInputRef = useRef(null);
  const videoInputRef = useRef(null);

  async function load() {
    setLoading(true);
    const [prods, cats] = await Promise.all([
      api.getProducts({ search: search || undefined, page, limit: 20 }),
      api.getCategoriesFlat(),
    ]);
    setProducts(prods);
    setCategories(flattenForSelect(cats));
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY);
    setError('');
    setModalOpen(true);
  }

  function openEdit(p) {
    setEditing(p);
    setForm({
      name: p.name || '',
      brand: p.brand || '',
      category_id: p.category_id || '',
      price: p.price ?? '',
      old_price: p.old_price ?? '',
      stock: p.stock ?? 0,
      short_desc: p.short_desc || '',
      description: p.description || '',
      images: Array.isArray(p.images) ? p.images : [],
      video_url: p.video_url || '',
      slug: p.slug || '',
      meta_title: p.meta_title || '',
      meta_description: p.meta_description || '',
      meta_keywords: p.meta_keywords || '',
      is_featured: !!p.is_featured,
      is_active: !!p.is_active,
    });
    setError('');
    setModalOpen(true);
  }

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleUpload(files) {
    if (!files || !files.length) return;
    setUploading(true);
    setError('');
    try {
      const urls = await api.uploadImages(files);
      setForm((f) => ({ ...f, images: [...f.images, ...urls] }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function addUrl() {
    const u = urlInput.trim();
    if (!u) return;
    setForm((f) => ({ ...f, images: [...f.images, u] }));
    setUrlInput('');
  }

  function removeImage(idx) {
    setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== idx) }));
  }

  function moveImageFirst(idx) {
    setForm((f) => {
      const imgs = [...f.images];
      const [it] = imgs.splice(idx, 1);
      imgs.unshift(it);
      return { ...f, images: imgs };
    });
  }

  async function handleVideoUpload(files) {
    if (!files?.length) return;
    setUploadingVideo(true);
    setError('');
    try {
      const urls = await api.uploadImages(files);
      update('video_url', urls[0]);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingVideo(false);
      if (videoInputRef.current) videoInputRef.current.value = '';
    }
  }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    const payload = {
      ...form,
      category_id: Number(form.category_id),
      images: form.images.filter(Boolean),
    };
    try {
      if (editing) {
        await api.updateProduct(editing.id, payload);
      } else {
        await api.createProduct(payload);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(p) {
    if (!confirm(`¿Eliminar "${p.name}"? Esta acción no se puede deshacer.`)) return;
    await api.deleteProduct(p.id);
    await load();
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-ink-900">Productos</h1>
          <p className="text-sm text-ink-500">{products.total} productos en el catálogo</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus size={18} /> Nuevo producto
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          load();
        }}
        className="mb-4 max-w-sm"
      >
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={18} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar producto…"
            className="input pl-10"
          />
        </div>
      </form>

      {loading ? (
        <Loader />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-ink-100 bg-white">
          <table className="w-full min-w-[480px] text-sm">
            <thead className="bg-ink-50 text-left text-xs uppercase tracking-wide text-ink-500">
              <tr>
                <th className="px-4 py-3">Producto</th>
                <th className="hidden px-4 py-3 md:table-cell">Categoría</th>
                <th className="px-4 py-3">Precio</th>
                <th className="hidden px-4 py-3 sm:table-cell">Stock</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {products.items.map((p) => (
                <tr key={p.id} className="hover:bg-ink-50/50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-ink-900">{p.name}</div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-ink-400">
                      {p.brand && <span>{p.brand}</span>}
                      <span className="md:hidden">· {p.category_name}</span>
                      {p.is_featured && <span className="text-genial-600">★ destacado</span>}
                      {!p.is_active && <span className="text-amber-600">oculto</span>}
                    </div>
                  </td>
                  <td className="hidden px-4 py-3 text-ink-500 md:table-cell">{p.category_name}</td>
                  <td className="px-4 py-3 font-medium">{formatPrice(p.price)}</td>
                  <td className="hidden px-4 py-3 text-ink-500 sm:table-cell">{p.stock}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => openEdit(p)}
                        className="rounded-lg p-2 text-ink-500 hover:bg-ink-100 hover:text-ink-900"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => remove(p)}
                        className="rounded-lg p-2 text-ink-500 hover:bg-genial-50 hover:text-genial-700"
                      >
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

      {products.pages > 1 && (
        <div className="mt-6 flex justify-center gap-2">
          {Array.from({ length: products.pages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              onClick={() => setPage(n)}
              className={`h-9 w-9 rounded-lg text-sm font-semibold ${
                n === products.page ? 'bg-genial-600 text-white' : 'bg-white text-ink-600 hover:bg-ink-100'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar producto' : 'Nuevo producto'}
      >
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="label">Nombre *</label>
            <input className="input" required value={form.name} onChange={(e) => update('name', e.target.value)} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Categoría *</label>
              <select
                className="input"
                required
                value={form.category_id}
                onChange={(e) => update('category_id', e.target.value)}
              >
                <option value="">Selecciona…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {' '.repeat(c.depth * 3)}
                    {c.depth > 0 ? '└ ' : ''}
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Marca</label>
              <input className="input" value={form.brand} onChange={(e) => update('brand', e.target.value)} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">Precio (€)</label>
              <input type="number" step="0.01" className="input" value={form.price} onChange={(e) => update('price', e.target.value)} />
            </div>
            <div>
              <label className="label">Precio anterior</label>
              <input type="number" step="0.01" className="input" value={form.old_price} onChange={(e) => update('old_price', e.target.value)} />
            </div>
            <div>
              <label className="label">Stock</label>
              <input type="number" className="input" value={form.stock} onChange={(e) => update('stock', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label">Descripción corta</label>
            <input className="input" value={form.short_desc} onChange={(e) => update('short_desc', e.target.value)} />
          </div>
          <div>
            <label className="label">Descripción</label>
            <textarea className="input min-h-[100px]" value={form.description} onChange={(e) => update('description', e.target.value)} />
          </div>
          <div>
            <label className="label">Imágenes</label>
            {form.images.length > 0 && (
              <div className="mb-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
                {form.images.map((img, i) => (
                  <div
                    key={i}
                    className="group relative aspect-square overflow-hidden rounded-lg border border-ink-200 bg-ink-50"
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                    {i === 0 ? (
                      <span className="absolute left-1 top-1 rounded bg-ink-900/80 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        Principal
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => moveImageFirst(i)}
                        title="Hacer principal"
                        className="absolute left-1 top-1 rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold text-ink-700 opacity-0 transition group-hover:opacity-100"
                      >
                        Principal
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      title="Quitar"
                      className="absolute right-1 top-1 rounded bg-white/90 p-1 text-ink-600 opacity-0 transition hover:text-genial-700 group-hover:opacity-100"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handleUpload(e.target.files)}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="btn-outline py-2 text-sm disabled:opacity-60"
              >
                <Upload size={16} /> {uploading ? 'Subiendo…' : 'Subir imagen'}
              </button>
              <div className="flex flex-1 items-center gap-2">
                <div className="relative flex-1">
                  <Link2 className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-400" size={15} />
                  <input
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addUrl())}
                    placeholder="…o pega una URL de imagen"
                    className="input py-2 pl-8 text-sm"
                  />
                </div>
                <button type="button" onClick={addUrl} className="btn-outline py-2 text-sm">
                  Añadir
                </button>
              </div>
            </div>
            <p className="mt-1.5 text-xs text-ink-400">
              JPG, PNG, WEBP o GIF. Puedes añadir varias; la primera es la principal.
            </p>
          </div>

          {/* Vídeo */}
          <div>
            <label className="label">Vídeo (opcional)</label>
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => handleVideoUpload(e.target.files)}
              />
              <button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                disabled={uploadingVideo}
                className="btn-outline py-2 text-sm disabled:opacity-60"
              >
                <Upload size={16} /> {uploadingVideo ? 'Subiendo…' : 'Subir vídeo'}
              </button>
              <input
                className="input flex-1 py-2 text-sm"
                placeholder="o URL de YouTube / Vimeo / MP4"
                value={form.video_url}
                onChange={(e) => update('video_url', e.target.value)}
              />
              {form.video_url && (
                <button
                  type="button"
                  onClick={() => update('video_url', '')}
                  className="rounded-lg p-2 text-ink-400 hover:bg-genial-50 hover:text-genial-700"
                  title="Quitar vídeo"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <p className="mt-1.5 text-xs text-ink-400">
              Aparecerá como una pestaña más en la galería de la ficha (YouTube, Vimeo o MP4).
            </p>
          </div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.is_featured} onChange={(e) => update('is_featured', e.target.checked)} />
              Destacado
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.is_active} onChange={(e) => update('is_active', e.target.checked)} />
              Visible en la tienda
            </label>
          </div>

          {/* ---------- SEO ---------- */}
          <fieldset className="rounded-xl border border-ink-200 p-4">
            <legend className="px-2 text-sm font-bold text-ink-900">SEO</legend>
            <div className="space-y-4">
              <div>
                <label className="label">URL / Slug</label>
                <div className="flex items-center rounded-lg border border-ink-200 bg-white focus-within:border-genial-500 focus-within:ring-1 focus-within:ring-genial-500">
                  <span className="select-none px-3 text-sm text-ink-400">/producto/</span>
                  <input
                    className="w-full rounded-r-lg px-1 py-2.5 text-sm focus:outline-none"
                    placeholder={toSlug(form.name) || 'mi-producto'}
                    value={form.slug}
                    onChange={(e) => update('slug', toSlug(e.target.value))}
                  />
                </div>
                <p className="mt-1 text-xs text-ink-400">
                  Si lo dejas vacío se genera a partir del nombre. Se garantiza que sea único.
                </p>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <label className="label mb-0">Meta título</label>
                  <span className={`text-xs ${form.meta_title.length > 60 ? 'text-genial-600' : 'text-ink-400'}`}>
                    {form.meta_title.length}/60
                  </span>
                </div>
                <input
                  className="input mt-1"
                  placeholder={form.name || 'Título para Google y pestaña del navegador'}
                  value={form.meta_title}
                  onChange={(e) => update('meta_title', e.target.value)}
                />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <label className="label mb-0">Meta descripción</label>
                  <span className={`text-xs ${form.meta_description.length > 160 ? 'text-genial-600' : 'text-ink-400'}`}>
                    {form.meta_description.length}/160
                  </span>
                </div>
                <textarea
                  className="input mt-1 min-h-[70px]"
                  placeholder={form.short_desc || 'Resumen que aparece en los resultados de Google'}
                  value={form.meta_description}
                  onChange={(e) => update('meta_description', e.target.value)}
                />
              </div>
              <div>
                <label className="label">Palabras clave</label>
                <input
                  className="input"
                  placeholder="hockey patines, botas genial, ruedas…"
                  value={form.meta_keywords}
                  onChange={(e) => update('meta_keywords', e.target.value)}
                />
              </div>
              {/* Vista previa estilo Google */}
              {(form.meta_title || form.name) && (
                <div className="rounded-lg bg-ink-50 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Vista previa en Google</p>
                  <p className="mt-1.5 truncate text-sm text-[#1a0dab]">
                    {form.meta_title || form.name}
                  </p>
                  <p className="truncate text-xs text-[#006621]">
                    genialsolutions.net › producto › {form.slug || toSlug(form.name)}
                  </p>
                  <p className="line-clamp-2 text-xs text-ink-600">
                    {form.meta_description || form.short_desc || 'Descripción del producto…'}
                  </p>
                </div>
              )}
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
