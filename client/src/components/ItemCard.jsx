import { Link } from 'react-router-dom';
import { Coins, Banknote, MapPin, Calendar, Gem } from 'lucide-react';

const rarityLabels = {
  common: 'Común',
  uncommon: 'Poco común',
  rare: 'Rara',
  very_rare: 'Muy rara',
  extremely_rare: 'Extremadamente rara',
  unknown: 'Sin clasificar',
};

const rarityColors = {
  common: 'bg-vault-100 text-vault-600',
  uncommon: 'bg-blue-100 text-blue-700',
  rare: 'bg-purple-100 text-purple-700',
  very_rare: 'bg-amber-100 text-amber-700',
  extremely_rare: 'bg-red-100 text-red-700',
  unknown: 'bg-vault-100 text-vault-500',
};

export default function ItemCard({ item }) {
  const year = item.year_exact
    || (item.year_range_start && item.year_range_end
      ? `${item.year_range_start}–${item.year_range_end}`
      : item.year_range_start || null);

  const imageUrl = item.image_front
    ? `/uploads/${item.image_front}`
    : null;

  return (
    <Link to={`/item/${item.id}`} className="card group">
      {/* Image */}
      <div className="aspect-square bg-vault-100 relative overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={`${item.type === 'coin' ? 'Moneda' : 'Billete'} ${item.country || ''}`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            {item.type === 'coin' ? (
              <Coins className="w-16 h-16 text-vault-300" />
            ) : (
              <Banknote className="w-16 h-16 text-vault-300" />
            )}
          </div>
        )}

        {/* Type badge */}
        <div className="absolute top-2 left-2">
          <span className="badge bg-white/90 backdrop-blur text-vault-700 shadow-sm">
            {item.type === 'coin' ? (
              <><Coins className="w-3 h-3 mr-1" /> Moneda</>
            ) : (
              <><Banknote className="w-3 h-3 mr-1" /> Billete</>
            )}
          </span>
        </div>

        {/* Quantity badge */}
        {item.quantity > 1 && (
          <div className="absolute top-2 right-2">
            <span className="badge bg-gold-500 text-white shadow-sm">
              x{item.quantity}
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-medium text-vault-900 text-sm leading-tight line-clamp-1">
            {item.denomination || (item.type === 'coin' ? 'Moneda' : 'Billete')}
          </h3>
        </div>

        <div className="flex items-center gap-3 text-xs text-vault-500">
          {item.country && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {item.country}
            </span>
          )}
          {year && (
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {year}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className={`badge text-[10px] ${rarityColors[item.rarity] || rarityColors.unknown}`}>
            <Gem className="w-2.5 h-2.5 mr-0.5" />
            {rarityLabels[item.rarity] || 'Sin clasificar'}
          </span>
          {item.rarity_confidence === 'estimated' && (
            <span className="text-[10px] text-vault-400 italic">estimada</span>
          )}
        </div>
      </div>
    </Link>
  );
}
