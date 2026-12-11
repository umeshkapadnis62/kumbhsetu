import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Navigation, Phone, Clock, Search, Filter } from 'lucide-react';
import api from '../../services/api';
import { LocationFacility } from '../../types';

// Fix Leaflet default icon issues in Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Helper component to smoothly center map
const ChangeView: React.FC<{ center: [number, number]; zoom: number }> = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
};

const CATEGORY_COLORS: Record<string, string> = {
  GHAT: 'bg-orange-500 text-white',
  POLICE: 'bg-blue-600 text-white',
  HOSPITAL: 'bg-red-600 text-white',
  FIRST_AID: 'bg-rose-500 text-white',
  LOST_FOUND: 'bg-purple-600 text-white',
  HELP_DESK: 'bg-amber-600 text-white',
  WATER_POINT: 'bg-cyan-600 text-white',
  TOILET: 'bg-emerald-600 text-white',
  PARKING: 'bg-slate-700 text-white',
  TRANSPORT: 'bg-indigo-600 text-white',
};

export const FacilityMap: React.FC<{ height?: string }> = ({ height = '500px' }) => {
  const [facilities, setFacilities] = useState<LocationFacility[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedFacility, setSelectedFacility] = useState<LocationFacility | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([19.9975, 73.7898]); // Nashik Ram Kund
  const [mapZoom, setMapZoom] = useState<number>(14);

  useEffect(() => {
    const fetchFacilities = async () => {
      try {
        const res = await api.get('/locations');
        if (res.data?.success && res.data.data) {
          setFacilities(res.data.data);
          if (res.data.data.length > 0) {
            setSelectedFacility(res.data.data[0]);
          }
        }
      } catch (err) {
        console.error('Failed to load map facilities', err);
      }
    };
    fetchFacilities();
  }, []);

  const filtered = facilities.filter((f) => {
    const matchesCat = selectedCategory === 'ALL' || f.category === selectedCategory;
    const matchesSearch =
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.address.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleSelectFacility = (fac: LocationFacility) => {
    setSelectedFacility(fac);
    setMapCenter([fac.latitude, fac.longitude]);
    setMapZoom(16);
  };

  const handleCenterNashik = () => {
    setMapCenter([19.9975, 73.7898]);
    setMapZoom(14);
  };

  const handleCenterTrimbakeshwar = () => {
    setMapCenter([19.9324, 73.5307]);
    setMapZoom(15);
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden flex flex-col md:flex-row">
      {/* Sidebar List */}
      <div className="w-full md:w-80 lg:w-96 p-4 border-b md:border-b-0 md:border-r border-slate-200 flex flex-col h-[340px] md:h-auto max-h-[600px] shrink-0 bg-slate-50">
        {/* Search */}
        <div className="relative mb-3">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Ghat, Police, Hospital..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none bg-white"
          />
        </div>

        {/* Region Quick Toggles */}
        <div className="flex gap-1.5 mb-3">
          <button
            type="button"
            onClick={handleCenterNashik}
            className="flex-1 py-1 px-2 bg-orange-100 hover:bg-orange-200 text-orange-900 rounded-lg text-[11px] font-bold transition-all text-center"
          >
            Nashik (Ram Kund)
          </button>
          <button
            type="button"
            onClick={handleCenterTrimbakeshwar}
            className="flex-1 py-1 px-2 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-lg text-[11px] font-bold transition-all text-center"
          >
            Trimbakeshwar
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex gap-1 overflow-x-auto pb-2 scrollbar-none mb-2">
          {['ALL', 'GHAT', 'POLICE', 'HOSPITAL', 'FIRST_AID', 'LOST_FOUND', 'WATER_POINT'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase shrink-0 transition-all ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Facility Items */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {filtered.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-400">No facilities matching criteria.</div>
          ) : (
            filtered.map((fac) => (
              <div
                key={fac.id}
                onClick={() => handleSelectFacility(fac)}
                className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                  selectedFacility?.id === fac.id
                    ? 'border-orange-500 bg-orange-50/70 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-1 mb-1">
                  <h5 className="font-bold text-xs text-slate-900 line-clamp-1">{fac.name}</h5>
                  <span
                    className={`text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded ${
                      CATEGORY_COLORS[fac.category] || 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {fac.category.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 line-clamp-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                  {fac.address}
                </p>
                {fac.phone && (
                  <p className="text-[10px] text-orange-700 font-semibold mt-1 flex items-center gap-1">
                    <Phone className="w-2.5 h-2.5" /> {fac.phone}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Map View */}
      <div className="flex-1 relative" style={{ height }}>
        <MapContainer
          center={mapCenter}
          zoom={mapZoom}
          scrollWheelZoom={false}
          className="w-full h-full z-10"
        >
          <ChangeView center={mapCenter} zoom={mapZoom} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {filtered.map((fac) => (
            <Marker
              key={fac.id}
              position={[fac.latitude, fac.longitude]}
              eventHandlers={{
                click: () => setSelectedFacility(fac),
              }}
            >
              <Popup>
                <div className="text-xs space-y-1 p-1">
                  <strong className="block text-slate-900 font-bold">{fac.name}</strong>
                  <span className="text-[10px] text-slate-500 block">{fac.address}</span>
                  {fac.phone && (
                    <span className="block text-orange-600 font-bold text-[10px]">📞 {fac.phone}</span>
                  )}
                  {fac.notes && <p className="text-[10px] text-slate-600 italic mt-1">{fac.notes}</p>}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Floating Active Details Card on bottom right of map */}
        {selectedFacility && (
          <div className="absolute bottom-4 right-4 z-20 max-w-xs bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-xl border border-slate-200 text-xs animate-fadeIn">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[9px] uppercase font-bold text-orange-600 tracking-wider">
                  {selectedFacility.category.replace('_', ' ')}
                </span>
                <h4 className="font-extrabold text-slate-900 text-sm leading-tight mt-0.5">
                  {selectedFacility.name}
                </h4>
              </div>
              <button
                onClick={() => setSelectedFacility(null)}
                className="text-slate-400 hover:text-slate-600 text-base leading-none font-bold"
              >
                &times;
              </button>
            </div>
            <p className="text-slate-600 text-[11px] mt-1">{selectedFacility.address}</p>
            {selectedFacility.notes && (
              <p className="text-[10px] text-slate-500 mt-1 italic line-clamp-2">{selectedFacility.notes}</p>
            )}
            <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between">
              {selectedFacility.phone && (
                <a
                  href={`tel:${selectedFacility.phone}`}
                  className="inline-flex items-center gap-1 font-bold text-orange-600 hover:text-orange-700 text-[11px]"
                >
                  <Phone className="w-3 h-3" /> Call {selectedFacility.phone}
                </a>
              )}
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${selectedFacility.latitude},${selectedFacility.longitude}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-bold text-slate-800 hover:text-orange-600 text-[11px]"
              >
                <Navigation className="w-3 h-3" /> Get Directions
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
