import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productApi } from '../lib/api';
import { Product, Category } from '../types';
import ProductCard from '../components/Product/ProductCard';
import { SlidersHorizontal, ChevronDown, Search, X, Grid, List } from 'lucide-react';
import { formatPrice } from '../lib/utils';

const SORT_OPTIONS = [
  { value: 'created_at-desc', label: 'Mới nhất' },
  { value: 'price-asc', label: 'Giá: Thấp → Cao' },
  { value: 'price-desc', label: 'Giá: Cao → Thấp' },
  { value: 'sold_count-desc', label: 'Bán chạy nhất' },
];

const PRICE_RANGES = [
  { label: 'Tất cả mức giá', min: undefined, max: undefined },
  { label: 'Dưới 2 triệu', min: undefined, max: 2000000 },
  { label: '2 - 5 triệu', min: 2000000, max: 5000000 },
  { label: '5 - 10 triệu', min: 5000000, max: 10000000 },
  { label: '10 - 20 triệu', min: 10000000, max: 20000000 },
  { label: '20 - 40 triệu', min: 20000000, max: 40000000 },
  { label: 'Trên 40 triệu', min: 40000000, max: undefined },
];

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);

  const search = searchParams.get('search') || '';
  const categorySlug = searchParams.get('category_slug') || '';
  const sortValue = searchParams.get('sort') || 'created_at-desc';
  const page = parseInt(searchParams.get('page') || '1');
  const featured = searchParams.get('featured') === 'true';
  const selectedBrand = searchParams.get('brand') || '';
  const minPrice = searchParams.get('min_price') ? Number(searchParams.get('min_price')) : undefined;
  const maxPrice = searchParams.get('max_price') ? Number(searchParams.get('max_price')) : undefined;
  const [sort_by, sort_order] = sortValue.split('-');

  useEffect(() => {
    productApi.getCategories().then(r => setCategories(r.data || []));
  }, []);

  useEffect(() => {
    productApi.getBrands({ category_slug: categorySlug || undefined }).then(r => setBrands(r.data || [])).catch(() => {});
  }, [categorySlug]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const catId = categories.find(c => c.slug === categorySlug)?.id;
        const res = await productApi.list({
          page, limit: 16,
          search: search || undefined,
          category_id: catId || undefined,
          brand: selectedBrand || undefined,
          min_price: minPrice,
          max_price: maxPrice,
          sort_by, sort_order,
          featured: featured || undefined,
        });
        setProducts(res.data.items || []);
        setTotal(res.data.total || 0);
        setPages(res.data.pages || 1);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [search, categorySlug, sort_by, sort_order, page, featured, categories, selectedBrand, minPrice, maxPrice]);

  const updateParam = (key: string, value: string | undefined) => {
    const p = new URLSearchParams(searchParams);
    if (value) p.set(key, value); else p.delete(key);
    p.delete('page');
    setSearchParams(p);
  };

  const setPriceRange = (min: number | undefined, max: number | undefined) => {
    const p = new URLSearchParams(searchParams);
    if (min !== undefined) p.set('min_price', String(min)); else p.delete('min_price');
    if (max !== undefined) p.set('max_price', String(max)); else p.delete('max_price');
    p.delete('page');
    setSearchParams(p);
  };

  const clearAllFilters = () => {
    const p = new URLSearchParams();
    if (search) p.set('search', search);
    setSearchParams(p);
  };

  const hasFilters = categorySlug || selectedBrand || minPrice || maxPrice || featured;
  const currentCategory = categories.find(c => c.slug === categorySlug);

  const SidebarContent = () => (
    <div className="space-y-5">
      {/* Categories */}
      <div>
        <h3 className="font-bold text-gray-800 mb-2 text-sm uppercase tracking-wide">Danh mục</h3>
        <ul className="space-y-0.5">
          <li>
            <button
              onClick={() => updateParam('category_slug', '')}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${!categorySlug ? 'bg-[#6B8FC4] text-white font-semibold' : 'hover:bg-gray-100 text-gray-700'}`}
            >
              Tất cả sản phẩm
            </button>
          </li>
          {categories.map((cat) => (
            <li key={cat.id}>
              <button
                onClick={() => updateParam('category_slug', cat.slug)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center justify-between ${categorySlug === cat.slug ? 'bg-[#6B8FC4] text-white font-semibold' : 'hover:bg-gray-100 text-gray-700'}`}
              >
                <span>{cat.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Price ranges */}
      <div>
        <h3 className="font-bold text-gray-800 mb-2 text-sm uppercase tracking-wide">Mức giá</h3>
        <ul className="space-y-0.5">
          {PRICE_RANGES.map((range) => {
            const active = range.min === minPrice && range.max === maxPrice;
            return (
              <li key={range.label}>
                <button
                  onClick={() => setPriceRange(range.min, range.max)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${active ? 'bg-[#6B8FC4] text-white font-semibold' : 'hover:bg-gray-100 text-gray-700'}`}
                >
                  {range.label}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Brands */}
      {brands.length > 0 && (
        <div>
          <h3 className="font-bold text-gray-800 mb-2 text-sm uppercase tracking-wide">Thương hiệu</h3>
          <ul className="space-y-0.5">
            <li>
              <button
                onClick={() => updateParam('brand', '')}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${!selectedBrand ? 'bg-[#6B8FC4] text-white font-semibold' : 'hover:bg-gray-100 text-gray-700'}`}
              >
                Tất cả thương hiệu
              </button>
            </li>
            {brands.map((brand) => (
              <li key={brand}>
                <button
                  onClick={() => updateParam('brand', brand)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${selectedBrand === brand ? 'bg-[#6B8FC4] text-white font-semibold' : 'hover:bg-gray-100 text-gray-700'}`}
                >
                  {brand}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Clear filters */}
      {hasFilters && (
        <button
          onClick={clearAllFilters}
          className="w-full flex items-center justify-center gap-2 py-2 text-sm text-[#6B8FC4] border border-[#6B8FC4] rounded-lg hover:bg-blue-50 transition-colors"
        >
          <X size={14} /> Xóa bộ lọc
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-5 bg-gray-50 min-h-screen">
      {/* Breadcrumb */}
      <div className="text-sm text-gray-500 mb-4 flex items-center gap-1 flex-wrap">
        <span className="hover:text-[#6B8FC4] cursor-pointer">Trang chủ</span>
        {currentCategory && <><span>/</span><span className="text-gray-800 font-medium">{currentCategory.name}</span></>}
        {search && <><span>/</span><span className="text-gray-800">Kết quả: "{search}"</span></>}
      </div>

      {/* Active filter chips */}
      {(hasFilters || search) && (
        <div className="flex flex-wrap gap-2 mb-4">
          {currentCategory && (
            <span className="flex items-center gap-1 bg-blue-50 text-[#5478b0] text-xs px-3 py-1.5 rounded-full border border-blue-200 font-medium">
              {currentCategory.name}
              <button onClick={() => updateParam('category_slug', '')}><X size={12} /></button>
            </span>
          )}
          {selectedBrand && (
            <span className="flex items-center gap-1 bg-blue-50 text-blue-700 text-xs px-3 py-1.5 rounded-full border border-blue-200 font-medium">
              {selectedBrand}
              <button onClick={() => updateParam('brand', '')}><X size={12} /></button>
            </span>
          )}
          {(minPrice || maxPrice) && (
            <span className="flex items-center gap-1 bg-green-50 text-green-700 text-xs px-3 py-1.5 rounded-full border border-green-200 font-medium">
              {minPrice ? formatPrice(minPrice) : '0'} – {maxPrice ? formatPrice(maxPrice) : '∞'}
              <button onClick={() => setPriceRange(undefined, undefined)}><X size={12} /></button>
            </span>
          )}
        </div>
      )}

      <div className="flex gap-5">
        {/* Desktop Sidebar */}
        <aside className="hidden md:block w-56 flex-shrink-0">
          <div className="bg-white rounded-xl p-4 sticky top-24 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-4">
              <SlidersHorizontal size={16} className="text-[#6B8FC4]" />
              <h2 className="font-bold text-gray-800 text-sm">Bộ lọc tìm kiếm</h2>
            </div>
            <SidebarContent />
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Top bar */}
          <div className="bg-white rounded-xl p-3 mb-4 shadow-sm border border-gray-100 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-gray-800">
                {currentCategory?.name || (search ? `Kết quả: "${search}"` : 'Tất cả sản phẩm')}
              </h1>
              <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{total} sản phẩm</span>
            </div>

            <div className="flex items-center gap-2">
              {/* Mobile filter button */}
              <button
                onClick={() => setFilterOpen(true)}
                className="md:hidden flex items-center gap-1.5 border border-gray-300 rounded-lg px-3 py-1.5 text-sm hover:border-[#6B8FC4]"
              >
                <SlidersHorizontal size={14} /> Lọc
              </button>

              {/* Sort */}
              <div className="relative">
                <select
                  value={sortValue}
                  onChange={(e) => updateParam('sort', e.target.value)}
                  className="appearance-none bg-white border border-gray-200 rounded-lg px-3 py-1.5 pr-8 text-sm focus:outline-none focus:border-[#6B8FC4] cursor-pointer"
                >
                  {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400" />
              </div>
            </div>
          </div>

          {/* Products grid */}
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {[...Array(16)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl h-72 animate-pulse border border-gray-100" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-xl border border-gray-100">
              <Search size={48} className="mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-semibold text-gray-700 mb-2">Không tìm thấy sản phẩm</p>
              <p className="text-sm text-gray-400 mb-4">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
              <button
                onClick={clearAllFilters}
                className="bg-[#6B8FC4] text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-[#5478b0]"
              >
                Xóa bộ lọc
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <button
                disabled={page <= 1}
                onClick={() => { const p = new URLSearchParams(searchParams); p.set('page', String(page - 1)); setSearchParams(p); }}
                className="w-9 h-9 rounded-lg text-sm border border-gray-200 hover:border-[#6B8FC4] disabled:opacity-40 flex items-center justify-center"
              >
                ‹
              </button>
              {Array.from({ length: Math.min(pages, 7) }, (_, i) => {
                let p = i + 1;
                if (pages > 7) {
                  if (page <= 4) p = i + 1;
                  else if (page >= pages - 3) p = pages - 6 + i;
                  else p = page - 3 + i;
                }
                return (
                  <button
                    key={p}
                    onClick={() => { const np = new URLSearchParams(searchParams); np.set('page', String(p)); setSearchParams(np); }}
                    className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${p === page ? 'bg-[#6B8FC4] text-white' : 'bg-white border border-gray-200 hover:border-[#6B8FC4] text-gray-700'}`}
                  >
                    {p}
                  </button>
                );
              })}
              <button
                disabled={page >= pages}
                onClick={() => { const p = new URLSearchParams(searchParams); p.set('page', String(page + 1)); setSearchParams(p); }}
                className="w-9 h-9 rounded-lg text-sm border border-gray-200 hover:border-[#6B8FC4] disabled:opacity-40 flex items-center justify-center"
              >
                ›
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {filterOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setFilterOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-white overflow-y-auto p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-800">Bộ lọc</h3>
              <button onClick={() => setFilterOpen(false)}><X size={20} /></button>
            </div>
            <SidebarContent />
          </div>
        </div>
      )}
    </div>
  );
}
