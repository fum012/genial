import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';
import { SITE_DEFAULTS, mergeSite } from '../siteContent.js';

const SiteContext = createContext({ site: SITE_DEFAULTS, reload: () => {} });

export function SiteProvider({ children }) {
  const [site, setSite] = useState(SITE_DEFAULTS);

  async function load() {
    try {
      const data = await api.getSettings('site');
      setSite(mergeSite(data));
    } catch {
      setSite(SITE_DEFAULTS);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return <SiteContext.Provider value={{ site, reload: load }}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);
