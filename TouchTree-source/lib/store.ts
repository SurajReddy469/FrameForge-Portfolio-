'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { defaults, type Filters } from './discovery';
export const useDiscovery = create<{
  filters: Filters;
  apply: (v: Partial<Filters>) => void;
  reset: () => void;
}>((set) => ({
  filters: { ...defaults },
  apply: (v) => set((s) => ({ filters: { ...s.filters, ...v } })),
  reset: () => set({ filters: { ...defaults } }),
}));
export const useJournal = create<{
  saved: string[];
  notes: Record<string, string>;
  name: string;
  newsletter: string;
  toggle: (slug: string) => void;
  setNote: (slug: string, note: string) => void;
  clearSaved: () => void;
  rename: (name: string) => void;
  subscribe: (email: string) => void;
}>()(
  persist(
    (set) => ({
      saved: [],
      notes: {},
      name: '',
      newsletter: '',
      toggle: (slug) =>
        set((s) => ({
          saved: s.saved.includes(slug) ? s.saved.filter((x) => x !== slug) : [...s.saved, slug],
        })),
      setNote: (slug, note) =>
        set((s) => ({
          notes: { ...s.notes, [slug]: note },
        })),
      clearSaved: () => set({ saved: [] }),
      rename: (name) => set({ name }),
      subscribe: (newsletter) => set({ newsletter }),
    }),
    { name: 'touchtree-journal-v1', skipHydration: true },
  ),
);
