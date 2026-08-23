import { Link } from 'react-router-dom';
import { Instagram, Facebook, Youtube, Twitter } from 'lucide-react';
import { useCategories } from '../context/CategoriesContext.jsx';
import { useSite } from '../context/SiteContext.jsx';

const SOCIAL = [
  { key: 'instagram', Icon: Instagram, label: 'Instagram' },
  { key: 'facebook', Icon: Facebook, label: 'Facebook' },
  { key: 'youtube', Icon: Youtube, label: 'YouTube' },
  { key: 'twitter', Icon: Twitter, label: 'X / Twitter' },
];

const INFO_PAGES = [
  { slug: 'informacion-general', name: 'Información General' },
  { slug: 'condiciones-generales', name: 'Condiciones generales' },
  { slug: 'derecho-de-retirada', name: 'Derecho de retirada' },
  { slug: 'politica-de-privacidad', name: 'Política de privacidad' },
];

export default function Footer() {
  const { tree } = useCategories();
  const { site } = useSite();
  return (
    <footer className="mt-20 bg-ink-950 text-ink-300">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center">
            <img src={site.logoLight || '/logo-genial-light.png'} alt={site.brandName} className="h-14 w-auto" />
          </div>
          <p className="mt-4 text-sm leading-relaxed text-ink-400">{site.footer?.description}</p>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wide text-white">Categorías</h4>
          <ul className="space-y-2 text-sm">
            {tree.map((cat) => (
              <li key={cat.id}>
                <Link to={`/categoria/${cat.slug}`} className="hover:text-white">
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wide text-white">Información</h4>
          <ul className="space-y-2 text-sm">
            {INFO_PAGES.map((p) => (
              <li key={p.slug}>
                <Link to={`/pagina/${p.slug}`} className="hover:text-white">
                  {p.name}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/contacto" className="hover:text-white">
                Contacto
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wide text-white">Contacto</h4>
          <ul className="space-y-2 text-sm text-ink-400">
            {site.contact?.email && (
              <li>
                <a href={`mailto:${site.contact.email}`} className="hover:text-white">
                  {site.contact.email}
                </a>
              </li>
            )}
            {site.contact?.phone && (
              <li>
                <a href={`tel:${site.contact.phone}`} className="hover:text-white">
                  {site.contact.phone}
                </a>
              </li>
            )}
            {site.contact?.location && <li>{site.contact.location}</li>}
          </ul>

          {SOCIAL.some((s) => site.social?.[s.key]) && (
            <div className="mt-4 flex gap-2">
              {SOCIAL.filter((s) => site.social?.[s.key]).map(({ key, Icon, label }) => (
                <a
                  key={key}
                  href={site.social[key]}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  title={label}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-ink-200 transition hover:bg-white hover:text-ink-950"
                >
                  <Icon size={17} />
                </a>
              ))}
            </div>
          )}

          <Link to="/contacto" className="btn-primary mt-4">
            Pedir información
          </Link>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-xs text-ink-500 sm:flex-row">
          <span>© {new Date().getFullYear()} {site.brandName}. Todos los derechos reservados.</span>
          <span>
            Hecho con React + MariaDB ·{' '}
            <Link to="/admin" className="hover:text-ink-300">
              Administración
            </Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
