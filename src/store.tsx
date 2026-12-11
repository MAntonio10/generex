import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

export type QR = { id: string; name: string; text: string; color: string; created: number };

const KEY = 'pliego.qrs'; // nombre anterior de la app; se mantiene para no perder colecciones ya guardadas

export const SORTS = [
  { key: 'new', label: 'Recientes', fn: (a: QR, b: QR) => b.created - a.created },
  { key: 'old', label: 'Antiguos', fn: (a: QR, b: QR) => a.created - b.created },
  { key: 'az', label: 'A a Z', fn: (a: QR, b: QR) => a.name.localeCompare(b.name, 'es') },
  { key: 'za', label: 'Z a A', fn: (a: QR, b: QR) => b.name.localeCompare(a.name, 'es') },
] as const;

// búsqueda sin distinguir mayúsculas ni tildes: "menu" encuentra "Menú"
const norm = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
export const matches = (it: QR, q: string) => {
  const hay = norm(`${it.name} ${it.text}`);
  return norm(q).split(/\s+/).filter(Boolean).every(w => hay.includes(w)); // cada palabra, en cualquier orden
};

if (__DEV__) {
  const s = [{ name: 'b', created: 1, text: '' }, { name: 'Á', created: 2, text: 'https://x.co' }] as QR[];
  console.assert([...s].sort(SORTS[0].fn)[0].created === 2 && [...s].sort(SORTS[2].fn)[0].name === 'Á', 'orden roto');
  console.assert(matches(s[1], 'x.co a') && matches(s[1], ' X.CO ') && matches(s[0], '') && !matches(s[0], 'b z'), 'búsqueda rota');
}

type Store = {
  items: QR[];
  add: (it: Omit<QR, 'id' | 'created'>) => Promise<QR>;
  remove: (id: string) => Promise<void>;
};

const Ctx = createContext<Store | null>(null);
export const useItems = () => use(Ctx)!;

export function ItemsProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<QR[] | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then(v => (v ? JSON.parse(v) : []))
      .catch(() => [])
      .then(setItems);
  }, []);

  // no se pinta nada hasta cargar: guardar antes borraría la colección existente
  if (!items) return null;

  const commit = async (next: QR[]) => {
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
    setItems(next);
  };

  const store: Store = {
    items,
    add: async it => {
      const qr = { ...it, id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, created: Date.now() };
      await commit([...items, qr]);
      return qr;
    },
    remove: id => commit(items.filter(x => x.id !== id)),
  };

  return <Ctx value={store}>{children}</Ctx>;
}
