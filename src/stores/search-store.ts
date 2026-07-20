import { create } from 'zustand';

// Client-only UI state: holds no server data, so a global store is safe here.
type SearchStore = {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
};

export const useSearchStore = create<SearchStore>((set) => ({
  searchTerm: '',
  setSearchTerm: (term: string) => set(() => ({
    searchTerm: term,
  })),
}));
