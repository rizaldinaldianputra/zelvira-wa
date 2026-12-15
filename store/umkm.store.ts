import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface UmkmProduct {
  id: string;
  name: string;
  price: string;
  description: string;
  image?: string;
}

export interface UmkmState {
  promoActive: boolean;
  storeName: string;
  slogan: string;
  category: string;
  whatsapp: string;
  description: string;
  logo: string;
  themeColor: string; // e.g. cyan, emerald, purple, blue
  products: UmkmProduct[];
  setPromoActive: (active: boolean) => void;
  updateStoreDetails: (
    details: Partial<
      Omit<
        UmkmState,
        | "products"
        | "setPromoActive"
        | "updateStoreDetails"
        | "setProducts"
        | "addProduct"
        | "removeProduct"
        | "updateProduct"
      >
    >,
  ) => void;
  setProducts: (products: UmkmProduct[]) => void;
  addProduct: (product: UmkmProduct) => void;
  removeProduct: (id: string) => void;
  updateProduct: (id: string, product: Partial<UmkmProduct>) => void;
}

export const useUmkmStore = create<UmkmState>()(
  persist(
    (set) => ({
      promoActive: true, // integrated by default
      storeName: "Zelvira Coffee & Roastery",
      slogan:
        "Nikmati biji kopi arabika premium nusantara langsung di meja kerja Anda.",
      category: "Kuliner (Cafe)",
      whatsapp: "6281234567890",
      description:
        "Kami menyajikan kopi arabika pilihan dari berbagai penjuru nusantara yang dipanggang dengan penuh ketelitian oleh roaster berpengalaman.",
      logo: "☕",
      themeColor: "cyan",
      products: [
        {
          id: "1",
          name: "Gayo Arabica Single Origin",
          price: "Rp 65.000",
          description:
            "Biji kopi pilihan dari dataran tinggi Tanah Gayo, Aceh. Notes: Fruity, Chocolatey, Medium Body.",
        },
        {
          id: "2",
          name: "Toraja Kalosi Specialty",
          price: "Rp 75.000",
          description:
            "Cita rasa kopi Toraja klasik dengan aroma rempah manis yang khas dan acidity yang seimbang.",
        },
        {
          id: "3",
          name: "Mandheling Honey Process",
          price: "Rp 80.000",
          description:
            "Diproses dengan metode madu (honey process) menghasilkan kemanisan buah matang alami.",
        },
      ],
      setPromoActive: (active) => set({ promoActive: active }),
      updateStoreDetails: (details) =>
        set((state) => ({ ...state, ...details })),
      setProducts: (products) => set({ products }),
      addProduct: (product) =>
        set((state) => ({ products: [...state.products, product] })),
      removeProduct: (id) =>
        set((state) => ({
          products: state.products.filter((p) => p.id !== id),
        })),
      updateProduct: (id, updatedProduct) =>
        set((state) => ({
          products: state.products.map((p) =>
            p.id === id ? { ...p, ...updatedProduct } : p,
          ),
        })),
    }),
    {
      name: "umkm-promo-storage",
    },
  ),
);
