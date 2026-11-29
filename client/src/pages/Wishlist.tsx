import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useSeo } from '../lib/seo';
import { ButtonLink, Container, EmptyState, Skeleton } from '../components/ui';
import { ProductGrid } from '../components/product/ProductCard';

export default function Wishlist() {
  const { user, ready } = useAuth();
  const { items, loading } = useWishlist();
  useSeo({ title: 'Your wishlist — Qirevane', description: 'Your saved Qirevane skincare, haircare and bodycare products.', noindex: true });

  return (
    <Container className="py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-moss">Saved for later</p>
          <h1 className="font-serif text-4xl font-light text-forest sm:text-5xl">Your wishlist</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-mist">Keep the products you love in one place, ready whenever you need them.</p>
        </div>
        {user && items.length > 0 && <p className="text-sm text-mist">{items.length} saved {items.length === 1 ? 'product' : 'products'}</p>}
      </div>

      {!ready || loading ? (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4" aria-label="Loading wishlist">
          {Array.from({ length: 4 }, (_, i) => <div key={i}><Skeleton className="aspect-[6/7] rounded-2xl" /><Skeleton className="mt-4 h-4 w-2/3" /><Skeleton className="mt-2 h-4 w-1/3" /></div>)}
        </div>
      ) : !user ? (
        <div className="mt-8"><EmptyState icon="heart" title="Sign in to view your wishlist" body="Your saved products are linked to your account, so you can find them again when you return." action={<ButtonLink to="/login?next=%2Fwishlist">Sign in</ButtonLink>} /></div>
      ) : items.length === 0 ? (
        <div className="mt-8"><EmptyState icon="heart" title="Your wishlist is waiting" body="Tap the heart on any product to save it here for later." action={<ButtonLink to="/shop">Explore products</ButtonLink>} /></div>
      ) : (
        <div className="mt-8">
          <ProductGrid products={items} />
          <div className="mt-10 text-center"><Link to="/shop" className="text-sm font-semibold text-forest underline underline-offset-4">Continue shopping</Link></div>
        </div>
      )}
    </Container>
  );
}
