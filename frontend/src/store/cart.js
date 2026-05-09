import { create } from 'zustand';

const useCartStore = create((set) => ({
  count: 0,
  setCount: (n) => set({ count: n }),
  increment: (by = 1) => set((s) => ({ count: s.count + by }))
}));

export default useCartStore;
