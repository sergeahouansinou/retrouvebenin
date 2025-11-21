
import React from 'react';
import { Item, ItemType } from '../types';
import { MapPin, Calendar, Tag, Eye, Gift } from 'lucide-react';

interface ItemCardProps {
  item: Item;
  onClick: (item: Item) => void;
}

export const ItemCard: React.FC<ItemCardProps> = ({ item, onClick }) => {
  const isLost = item.type === ItemType.LOST;
  const mainImage = item.images && item.images.length > 0 ? item.images[0] : null;

  return (
    <div 
      className="group bg-white rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col h-full border border-gray-100"
      onClick={() => onClick(item)}
    >
      <div className="relative h-52 w-full bg-gray-100 overflow-hidden">
        {mainImage ? (
          <img 
            src={mainImage} 
            alt={item.title} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-300 bg-slate-50">
            <Tag className="w-12 h-12 opacity-20" />
          </div>
        )}
        
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-black/50 to-transparent opacity-60"></div>

        <div className={`absolute top-3 right-3 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider text-white shadow-sm backdrop-blur-md ${isLost ? 'bg-rose-500/90' : 'bg-emerald-500/90'}`}>
          {isLost ? 'Perdu' : 'Trouvé'}
        </div>

        {item.reward && isLost && (
           <div className="absolute top-3 left-3 px-3 py-1 rounded-lg text-xs font-bold flex items-center bg-amber-400/90 text-amber-900 shadow-sm backdrop-blur-md">
             <Gift className="w-3 h-3 mr-1" />
             Récompense: {item.reward}
           </div>
        )}
        
        <div className="absolute bottom-3 left-3 right-3 text-white">
            <div className="flex items-center text-xs opacity-90 mb-1">
                <Calendar className="w-3 h-3 mr-1" />
                {item.date}
            </div>
            <h3 className="text-lg font-bold leading-tight line-clamp-1 text-white shadow-black drop-shadow-md">
                {item.title}
            </h3>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-grow relative">
        <div className="flex items-center mb-3">
          <span className="text-[10px] uppercase font-semibold px-2 py-1 bg-slate-100 text-slate-600 rounded-md tracking-wide">
            {item.category}
          </span>
        </div>

        <p className="text-sm text-gray-500 line-clamp-3 mb-4 flex-grow font-light leading-relaxed">
          {item.description}
        </p>

        <div className="mt-auto border-t border-gray-50 pt-3 flex items-center justify-between text-sm">
          <div className="flex items-center truncate max-w-[65%] text-gray-500">
            <MapPin className="w-4 h-4 mr-1.5 text-emerald-500 flex-shrink-0" />
            <span className="truncate font-medium text-xs">{item.location}</span>
          </div>
          <div className="flex items-center text-emerald-600 font-semibold text-xs group-hover:translate-x-1 transition-transform">
            Voir détails
            <Eye className="w-3 h-3 ml-1" />
          </div>
        </div>
      </div>
    </div>
  );
};
