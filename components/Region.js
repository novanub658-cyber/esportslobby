import { createContext, useContext, useEffect, useState } from 'react';

const Ctx = createContext({ region: 'india', setRegion: () => {}, ready: false });
export const useRegion = () => useContext(Ctx);
export const byRegion = (list, region) => list.filter((p) => p.region === region);

// Remembers the visitor's India / Global choice (default: India).
export function RegionProvider({ children }) {
  const [region, setR] = useState('india');
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const v = localStorage.getItem('region');
      if (v === 'india' || v === 'global') setR(v);
    } catch (e) {}
    setReady(true);
  }, []);
  const setRegion = (v) => {
    setR(v);
    try { localStorage.setItem('region', v); } catch (e) {}
  };
  return <Ctx.Provider value={{ region, setRegion, ready }}>{children}</Ctx.Provider>;
}
