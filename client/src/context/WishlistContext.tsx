import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { wishlistApi } from '../api/store';
import type { Product } from '../api/types';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface WishlistCtx {
  items: Product[];
  count: number;
  loading: boolean;
  isSaved: (productId: number) => boolean;
  toggle: (product: Product) => Promise<boolean>;
  remove: (productId: number) => Promise<boolean>;
  refresh: () => Promise<void>;
}

const Ctx = createContext<WishlistCtx>(null as unknown as WishlistCtx);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!ready) return;
    if (!user) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const result = await wishlistApi.get();
      setItems(result.items);
    } catch (e) {
      setItems([]);
      // Keep initial auth checks quiet; the page will show an empty/sign-in state as appropriate.
      if ((e as { status?: number }).status !== 401) toast((e as Error).message || 'Could not load your wishlist.', 'error');
    } finally {
      setLoading(false);
    }
  }, [ready, user?.id, toast]);

  useEffect(() => { void refresh(); }, [refresh]);

  const isSaved = useCallback((productId: number) => items.some((p) => p.id === productId), [items]);

  const remove = useCallback(async (productId: number) => {
    if (!user) { toast('Sign in to manage your wishlist.', 'info'); return false; }
    try {
      await wishlistApi.remove(productId);
      setItems((current) => current.filter((p) => p.id !== productId));
      toast('Removed from your wishlist.', 'success');
      return true;
    } catch (e) {
      toast((e as Error).message || 'Could not update your wishlist.', 'error');
      return false;
    }
  }, [user, toast]);

  const toggle = useCallback(async (product: Product) => {
    if (!user) { toast('Sign in to save products to your wishlist.', 'info'); return false; }
    if (items.some((p) => p.id === product.id)) return remove(product.id);
    try {
      await wishlistApi.add(product.id);
      setItems((current) => current.some((p) => p.id === product.id) ? current : [product, ...current]);
      toast('Added to your wishlist.', 'success');
      return true;
    } catch (e) {
      toast((e as Error).message || 'Could not update your wishlist.', 'error');
      return false;
    }
  }, [user, items, remove, toast]);

  return <Ctx.Provider value={{ items, count: items.length, loading, isSaved, toggle, remove, refresh }}>{children}</Ctx.Provider>;
}

export const useWishlist = () => useContext(Ctx);
