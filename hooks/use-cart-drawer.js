import { create } from "zustand";

/** Open/close state for the slide-over bag. */
const useCartDrawer = create((set) => ({
  isOpen: false,
  onOpen: () => set({ isOpen: true }),
  onClose: () => set({ isOpen: false }),
}));

export default useCartDrawer;
