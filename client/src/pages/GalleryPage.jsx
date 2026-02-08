import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collectionAPI } from '../services/api';
import ItemCard from '../components/ItemCard';
import { Search, Filter, PlusCircle, Coins, X } from 'lucide-react';

const typeOptions = [
  { value: '', label: 'Todos' },
  { value: 'coin', label: 'Monedas' },
  { value: 'banknote', label: 'Billetes' },
];

const rarityOptions = [
  { value: '', label: 'Todas' },
  { value: 'common', label: 'Común' },
  { value: 'uncommon', label: 'Poco común' },
  { value: 'rare', label: 'Rara' },
  { value: 'very_rare', label: 'Muy rara' },
  { value: 'extremely_rare', label: 'Extremadamente rara' },
];

export default function GalleryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ type: '', country: '', rarity: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [countries, setCountries] = useState([]);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const activeFilters = { ...filters };
      if (search) activeFilters.search = search;
      Object.keys(activeFilters).forEach(k => { if (!activeFilters[k]) delete activeFilters[k]; });
      const data = await collectionAPI.list(activeFilters);
      setItems(data.items);

      // Extract unique countries
      const uniqueCountries = [...new Set(data.items.map(i => i.country).filter(Boolean))].sort();
      setCountries(uniqueCountries);
    } catch (err) {
      console.error('Error fetching collection:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchItems();
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const clearFilters = () => {
    setFilters({ type: '', country: '', rarity: '' });
    setSearch('');
  };

  const hasActiveFilters = filters.type || filters.country || filters.rarity || search;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-vault-900">Mi Colección</h1>
          <p className="text-sm text-vault-500">
            {items.length} {items.length === 1 ? 'pieza' : 'piezas'} registradas
          </p>
        </div>
        <Link to="/add" className="btn-primary flex items-center gap-2">
          <PlusCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Agregar</span>
        </Link>
      </div>

      {/* Search + Filter bar */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-vault-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por país, denominación, comentarios..."
            className="input-field pl-10"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`btn-secondary flex items-center gap-2 ${showFilters ? 'bg-gold-100 text-gold-800' : ''}`}
        >
          <Filter className="w-4 h-4" />
          <span className="hidden sm:inline">Filtros</span>
        </button>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="card p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-vault-600 mb-1">Tipo</label>
              <select
                value={filters.type}
                onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                className="input-field text-sm"
              >
                {typeOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-vault-600 mb-1">País</label>
              <select
                value={filters.country}
                onChange={(e) => setFilters({ ...filters, country: e.target.value })}
                className="input-field text-sm"
              >
                <option value="">Todos</option>
                {countries.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-vault-600 mb-1">Rareza</label>
              <select
                value={filters.rarity}
                onChange={(e) => setFilters({ ...filters, rarity: e.target.value })}
                className="input-field text-sm"
              >
                {rarityOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>
          {hasActiveFilters && (
            <button onClick={clearFilters} className="mt-3 text-sm text-gold-700 hover:underline flex items-center gap-1">
              <X className="w-3 h-3" /> Limpiar filtros
            </button>
          )}
        </div>
      )}

      {/* Gallery grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card">
              <div className="aspect-square skeleton" />
              <div className="p-3 space-y-2">
                <div className="h-4 skeleton w-3/4" />
                <div className="h-3 skeleton w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16">
          <Coins className="w-16 h-16 text-vault-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-vault-700 mb-2">
            {hasActiveFilters ? 'No se encontraron resultados' : 'Tu colección está vacía'}
          </h3>
          <p className="text-vault-500 text-sm mb-6">
            {hasActiveFilters
              ? 'Intenta con otros filtros o términos de búsqueda'
              : 'Comienza agregando tu primera moneda o billete'}
          </p>
          {!hasActiveFilters && (
            <Link to="/add" className="btn-primary inline-flex items-center gap-2">
              <PlusCircle className="w-4 h-4" />
              Agregar primera pieza
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map(item => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
