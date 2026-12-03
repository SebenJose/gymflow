import { create } from 'zustand';

export type BreadcrumbItem = {
  label: string;
  // Sem href: é a página atual (último nível).
  href?: string | undefined;
};

type BreadcrumbState = {
  // A trilha vale só para a rota que a definiu: ao navegar, uma trilha velha nunca aparece.
  pathname: string | undefined;
  items: readonly BreadcrumbItem[];
  setTrail: (pathname: string, items: readonly BreadcrumbItem[]) => void;
  clearTrail: (pathname: string) => void;
};

// Níveis abaixo do item do menu (ex.: "Meus treinos › Treino A"), definidos pela página que
// conhece os dados. O shell lê daqui para a topbar e o cabeçalho mobile.
export const useBreadcrumbStore = create<BreadcrumbState>()((set) => ({
  pathname: undefined,
  items: [],
  setTrail: (pathname, items) => set({ pathname, items }),
  clearTrail: (pathname) =>
    set((state) => (state.pathname === pathname ? { pathname: undefined, items: [] } : state)),
}));
