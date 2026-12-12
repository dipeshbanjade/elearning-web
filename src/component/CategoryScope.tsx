import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import superAdminRoute from "../admin/superadmin/superAdminRoute";

interface Category {
  id: number;
  name: string;
}

interface CategoryScopeContextValue {
  categories: Category[];
  categoryId: string;
  setCategoryId: (id: string) => void;
  refreshCategories: () => Promise<void>;
}

const STORAGE_KEY = "admin_category_scope";

const CategoryScopeContext = createContext<CategoryScopeContextValue | null>(
  null,
);

export function CategoryScopeProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryIdState] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) ?? "";
    } catch {
      return "";
    }
  });

  const setCategoryId = useCallback((id: string) => {
    setCategoryIdState(id);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // ignore storage errors (private mode, etc.)
    }
  }, []);

  const refreshCategories = useCallback(async () => {
    try {
      const res = await superAdminRoute.getAllCategories(1, 1000);
      setCategories(res?.data ?? []);
    } catch (error) {
      console.error(error);
    }
  }, []);

  useEffect(() => {
    refreshCategories();
  }, [refreshCategories]);

  return (
    <CategoryScopeContext.Provider
      value={{ categories, categoryId, setCategoryId, refreshCategories }}
    >
      {children}
    </CategoryScopeContext.Provider>
  );
}

export function useCategoryScope() {
  const context = useContext(CategoryScopeContext);
  if (!context) {
    throw new Error(
      "useCategoryScope must be used inside CategoryScopeProvider",
    );
  }
  return context;
}

// For components (e.g. NoticeManager) that render both inside the
// superadmin layout (scoped) and the teacher layout (no provider, no
// scope switcher) — returns null instead of throwing when there's no
// provider above it.
export function useCategoryScopeOptional() {
  return useContext(CategoryScopeContext);
}
