import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";

export interface SearchResultItem {
  id: string;
  type: "subject" | "chapter" | "question";
  label: string;
  subtitle: string;
  action: () => void;
}

interface SearchContextValue {
  items: SearchResultItem[];
  setSearchItems: (items: SearchResultItem[]) => void;
}

const SearchContext = createContext<SearchContextValue>({
  items: [],
  setSearchItems: () => {},
});

export function SearchProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<SearchResultItem[]>([]);
  const setSearchItems = useCallback((next: SearchResultItem[]) => {
    setItems(next);
  }, []);

  return (
    <SearchContext.Provider value={{ items, setSearchItems }}>
      {children}
    </SearchContext.Provider>
  );
}

export function useSearchItems() {
  return useContext(SearchContext);
}
