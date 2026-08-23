import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';

const CategoriesContext = createContext({ tree: [], loading: true, reload: () => {} });

export function CategoriesProvider({ children }) {
  const [tree, setTree] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const data = await api.getCategories();
      setTree(data);
    } catch (err) {
      console.error('No se pudieron cargar las categorías:', err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <CategoriesContext.Provider value={{ tree, loading, reload: load }}>
      {children}
    </CategoriesContext.Provider>
  );
}

export const useCategories = () => useContext(CategoriesContext);
