import { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Hero from '../components/Hero.jsx';
import FeatureStrip from '../components/FeatureStrip.jsx';
import SearchBar from '../components/SearchBar.jsx';
import FilterBar from '../components/FilterBar.jsx';
import ProductList from '../components/ProductList.jsx';
import { useProducts } from '../features/products/hooks/useProducts.js';
import { filterProducts } from '../features/products/filterProducts.js';

const Home = () => {
  const { products, loading, error } = useProducts({ limit: 20 });
  const [searchParams] = useSearchParams();
  const searchParamsKey = searchParams.toString();
  const [search, setSearch] = useState(() => searchParams.get('search') || '');
  const [category, setCategory] = useState(() => searchParams.get('category') || 'All');

  // Keep filters in sync with navbar/category links without remounting Home.
  useEffect(() => {
    const params = new URLSearchParams(searchParamsKey);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSearch(params.get('search') || '');
    setCategory(params.get('category') || 'All');
  }, [searchParamsKey]);
  const [sort, setSort] = useState('default');

  const filteredProducts = useMemo(
    () => filterProducts(products, { search, category, sort }),
    [products, search, category, sort]
  );

  return (
    <main className="main">
      <Hero
        onShopNow={() =>
          document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })
        }
      />
      <FeatureStrip />
      <SearchBar value={search} onChange={setSearch} />
      <FilterBar
        category={category}
        onCategoryChange={setCategory}
        sort={sort}
        onSortChange={setSort}
      />

      {loading && (
        <div className="productGrid" aria-label="Loading products">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="skeletonCard" aria-hidden="true">
              <div className="skeletonImage" />
              <div className="skeletonLine w60" />
              <div className="skeletonLine w40" />
              <div className="skeletonLine w90" />
              <div className="skeletonBtn" />
            </div>
          ))}
        </div>
      )}

      {error && <div className="status error">{error}</div>}

      {!loading && !error && (
        <div id="products">
          <ProductList products={filteredProducts} />
        </div>
      )}
    </main>
  );
};

export default Home;
