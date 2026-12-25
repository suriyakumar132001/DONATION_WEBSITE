import { useEffect, useState, useCallback, createContext, useContext } from 'react';
import { Routes, Route } from 'react-router-dom';
import { api } from './api.js';
import Home from './components/Home.jsx';
import Privacy from './components/Privacy.jsx';
import Admin from './admin/Admin.jsx';

const SiteCtx = createContext(null);
export const useSite = () => useContext(SiteCtx);

export default function App() {
  const [site, setSite] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(() => api('/public/site').then(setSite).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);

  return (
    <SiteCtx.Provider value={{ site, reload: load, error }}>
      <Routes>
        <Route path="/admin/*" element={<Admin />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </SiteCtx.Provider>
  );
}
