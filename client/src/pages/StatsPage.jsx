import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { statsAPI } from '../services/api';
import {
  BarChart3, Coins, Banknote, Globe, Calendar, Gem,
  TrendingUp, Hash, Clock
} from 'lucide-react';

const rarityLabels = {
  common: 'Común', uncommon: 'Poco común', rare: 'Rara',
  very_rare: 'Muy rara', extremely_rare: 'Ext. rara', unknown: 'Sin clasificar',
};

const rarityColors = {
  common: 'bg-vault-200',
  uncommon: 'bg-blue-300',
  rare: 'bg-purple-400',
  very_rare: 'bg-amber-400',
  extremely_rare: 'bg-red-400',
  unknown: 'bg-vault-100',
};

export default function StatsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    statsAPI.get()
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-5">
        <h1 className="font-display text-2xl font-bold text-vault-900">Estadísticas</h1>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card p-5"><div className="h-16 skeleton" /></div>
          ))}
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const maxCountryCount = Math.max(...(stats.byCountry.map(c => c.count) || [1]), 1);
  const maxCenturyCount = Math.max(...(stats.byCentury.map(c => c.count) || [1]), 1);

  const coinsCount = stats.byType.find(t => t.type === 'coin')?.count || 0;
  const banknotesCount = stats.byType.find(t => t.type === 'banknote')?.count || 0;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-vault-900">Estadísticas</h1>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard icon={Hash} label="Total ítems" value={stats.totalItems} color="text-gold-600" bg="bg-gold-50" />
        <StatCard icon={TrendingUp} label="Total piezas" value={stats.totalPieces} color="text-emerald-600" bg="bg-emerald-50" />
        <StatCard icon={Globe} label="Países" value={stats.countriesCount} color="text-blue-600" bg="bg-blue-50" />
        <StatCard
          icon={Calendar}
          label="Siglos abarcados"
          value={stats.byCentury.filter(c => c.century !== 'Desconocido').length}
          color="text-purple-600"
          bg="bg-purple-50"
        />
      </div>

      {/* Type distribution */}
      <div className="card p-5">
        <h2 className="font-display text-lg font-semibold text-vault-900 mb-4">Por tipo</h2>
        <div className="flex gap-6 items-center">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <Coins className="w-5 h-5 text-gold-600" />
              <span className="text-sm font-medium text-vault-700">Monedas</span>
              <span className="ml-auto font-semibold text-vault-900">{coinsCount}</span>
            </div>
            <div className="w-full bg-vault-100 rounded-full h-3">
              <div
                className="bg-gold-500 rounded-full h-3 transition-all duration-500"
                style={{ width: `${stats.totalItems ? (coinsCount / stats.totalItems) * 100 : 0}%` }}
              />
            </div>
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <Banknote className="w-5 h-5 text-emerald-600" />
              <span className="text-sm font-medium text-vault-700">Billetes</span>
              <span className="ml-auto font-semibold text-vault-900">{banknotesCount}</span>
            </div>
            <div className="w-full bg-vault-100 rounded-full h-3">
              <div
                className="bg-emerald-500 rounded-full h-3 transition-all duration-500"
                style={{ width: `${stats.totalItems ? (banknotesCount / stats.totalItems) * 100 : 0}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Countries */}
        <div className="card p-5">
          <h2 className="font-display text-lg font-semibold text-vault-900 mb-4 flex items-center gap-2">
            <Globe className="w-5 h-5 text-blue-600" />
            Por país
          </h2>
          {stats.byCountry.length === 0 ? (
            <p className="text-sm text-vault-400 text-center py-4">Sin datos aún</p>
          ) : (
            <div className="space-y-2.5">
              {stats.byCountry.map((c) => (
                <div key={c.country} className="flex items-center gap-3">
                  <span className="text-sm text-vault-700 w-24 truncate">{c.country}</span>
                  <div className="flex-1 bg-vault-100 rounded-full h-2.5">
                    <div
                      className="bg-blue-400 rounded-full h-2.5 transition-all duration-500"
                      style={{ width: `${(c.count / maxCountryCount) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-vault-500 w-6 text-right">{c.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Centuries */}
        <div className="card p-5">
          <h2 className="font-display text-lg font-semibold text-vault-900 mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-purple-600" />
            Por siglo
          </h2>
          {stats.byCentury.length === 0 ? (
            <p className="text-sm text-vault-400 text-center py-4">Sin datos aún</p>
          ) : (
            <div className="space-y-2.5">
              {stats.byCentury.map((c) => (
                <div key={c.century} className="flex items-center gap-3">
                  <span className="text-sm text-vault-700 w-24 truncate">
                    {c.century === 'Desconocido' ? c.century : `Siglo ${c.century}`}
                  </span>
                  <div className="flex-1 bg-vault-100 rounded-full h-2.5">
                    <div
                      className="bg-purple-400 rounded-full h-2.5 transition-all duration-500"
                      style={{ width: `${(c.count / maxCenturyCount) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-vault-500 w-6 text-right">{c.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Rarity distribution */}
      <div className="card p-5">
        <h2 className="font-display text-lg font-semibold text-vault-900 mb-4 flex items-center gap-2">
          <Gem className="w-5 h-5 text-amber-600" />
          Por rareza
        </h2>
        {stats.byRarity.length === 0 ? (
          <p className="text-sm text-vault-400 text-center py-4">Sin datos aún</p>
        ) : (
          <div className="flex gap-3 flex-wrap">
            {stats.byRarity.map((r) => (
              <div key={r.rarity} className="card p-3 flex-1 min-w-[120px] text-center">
                <div className={`w-8 h-8 rounded-full ${rarityColors[r.rarity] || 'bg-vault-100'} mx-auto mb-2`} />
                <p className="text-lg font-bold text-vault-900">{r.count}</p>
                <p className="text-xs text-vault-500">{rarityLabels[r.rarity] || r.rarity}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent items */}
      {stats.recentItems.length > 0 && (
        <div className="card p-5">
          <h2 className="font-display text-lg font-semibold text-vault-900 mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-vault-600" />
            Últimos registros
          </h2>
          <div className="space-y-2">
            {stats.recentItems.map((item) => (
              <Link
                key={item.id}
                to={`/item/${item.id}`}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-vault-50 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-vault-100 overflow-hidden shrink-0">
                  {item.image_front ? (
                    <img src={`/uploads/${item.image_front}`} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      {item.type === 'coin' ? <Coins className="w-5 h-5 text-vault-300" /> : <Banknote className="w-5 h-5 text-vault-300" />}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-vault-800 truncate">
                    {item.denomination || (item.type === 'coin' ? 'Moneda' : 'Billete')}
                  </p>
                  <p className="text-xs text-vault-400">{item.country}</p>
                </div>
                <span className="text-xs text-vault-400">
                  {new Date(item.created_at).toLocaleDateString('es-ES')}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color, bg }) {
  return (
    <div className="card p-5">
      <div className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center mb-3`}>
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      <p className="text-2xl font-bold text-vault-900">{value}</p>
      <p className="text-xs text-vault-500 mt-0.5">{label}</p>
    </div>
  );
}
