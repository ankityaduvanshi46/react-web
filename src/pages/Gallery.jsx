import React, { useState, useEffect } from 'react';
import { Sparkles, Play, Image as ImageIcon, X } from 'lucide-react';
import { useModal } from '../context/ModalContext';

export const Gallery = () => {
  const [media, setMedia] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [lightboxItem, setLightboxItem] = useState(null);
  const { showToast } = useModal();

  useEffect(() => {
    fetchMedia();
  }, []);

  const fetchMedia = async () => {
    try {
      const res = await fetch('/api/gallery');
      if (res.ok) {
        const data = await res.json();
        setMedia(data.media || []);
      }
    } catch (err) {
      showToast('Failed to load gallery items', 'error');
    } finally {
      setLoading(false);
    }
  };

  const categories = ['All', 'Resort', 'Pool', 'Rooms', 'Lawns', 'Events'];

  const filteredMedia = filter === 'All'
    ? media
    : media.filter((item) => item.category?.toLowerCase() === filter.toLowerCase());

  return (
    <div className="min-h-screen bg-resort-50 pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-resort-100 border border-resort-200 text-xs font-bold uppercase tracking-widest text-resort-800 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-resort-600" />
            Visual Showcase
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-stone-900 mb-4">
            Resort Gallery & Media
          </h1>
          <p className="text-stone-600 text-base sm:text-lg">
            Explore our pristine 30-acre retreat, marble gorge surroundings, lavish lawns, and crystal-clear swimming pool.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                filter === cat
                  ? 'bg-resort-600 text-white shadow-md'
                  : 'bg-white text-stone-700 hover:bg-resort-100/80 border border-stone-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-20 text-stone-500 font-medium">
            Loading gallery media...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMedia.map((item) => (
              <div
                key={item.id}
                onClick={() => setLightboxItem(item)}
                className="group relative h-72 sm:h-80 rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all cursor-pointer bg-stone-900 border border-stone-100"
              >
                <img
                  src={item.url}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 brightness-95 group-hover:brightness-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-stone-900 text-[10px] font-bold uppercase tracking-wider">
                    {item.category}
                  </span>
                </div>

                {item.type === 'video' && (
                  <div className="absolute top-4 right-4 w-9 h-9 rounded-full bg-rose-600/90 text-white flex items-center justify-center shadow-lg">
                    <Play className="w-4 h-4 fill-white" />
                  </div>
                )}

                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="text-white font-serif font-bold text-lg mb-1 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-stone-300 text-xs flex items-center gap-1">
                    {item.type === 'video' ? 'Click to watch video clip' : 'Click to expand image'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {lightboxItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/90 backdrop-blur-md animate-fadeIn">
            <div className="relative max-w-4xl w-full bg-stone-900 rounded-3xl overflow-hidden shadow-2xl border border-stone-800 p-2 sm:p-4">
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-stone-950/80 text-white hover:bg-stone-800 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="flex flex-col items-center">
                {lightboxItem.type === 'video' ? (
                  <div className="w-full aspect-video rounded-2xl overflow-hidden bg-black">
                    <video
                      src={lightboxItem.url}
                      controls
                      autoPlay
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <img
                    src={lightboxItem.url}
                    alt={lightboxItem.title}
                    className="max-h-[75vh] w-auto object-contain rounded-2xl"
                  />
                )}
                <div className="w-full pt-4 px-2 text-left">
                  <span className="text-xs uppercase font-bold text-resort-400">
                    {lightboxItem.category}
                  </span>
                  <h3 className="text-xl font-serif font-bold text-white mt-1">
                    {lightboxItem.title}
                  </h3>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
