import React, { useState, useEffect } from 'react';
import { Search, Loader2 } from 'lucide-react';

const LOLApp = () => {
  const [champions, setChampions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedChamp, setSelectedChamp] = useState(null);
  const [version, setVersion] = useState('16.3.1');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const vRes = await fetch('https://ddragon.leagueoflegends.com/api/versions.json');
        const versions = await vRes.json();
        const latest = versions[0];
        setVersion(latest);

        const cRes = await fetch(`https://ddragon.leagueoflegends.com/cdn/${latest}/data/en_US/champion.json`);
        const cData = await cRes.json();
        setChampions(Object.values(cData.data));
        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch data", err);
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const fetchDetails = async (id) => {
    try {
      const res = await fetch(`https://ddragon.leagueoflegends.com/cdn/${version}/data/en_US/champion/${id}.json`);
      const data = await res.json();
      setSelectedChamp(data.data[id]);
    } catch (err) {
      console.error("Failed to fetch details", err);
    }
  };

  const filtered = champions.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-900 text-white">
        <Loader2 className="w-12 h-12 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <header className="mb-12 text-center">
          <h1 className="text-5xl font-black mb-4 bg-gradient-to-r from-blue-400 to-teal-400 bg-clip-text text-transparent italic tracking-tighter">
            LEAGUE CHAMPIONS
          </h1>
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search champions..."
              className="w-full bg-slate-800 border-none rounded-full py-3 pl-12 pr-6 focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-lg"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </header>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filtered.map(champ => (
            <button 
              key={champ.id}
              onClick={() => fetchDetails(champ.id)}
              className="group relative bg-slate-800 rounded-xl overflow-hidden hover:ring-2 hover:ring-blue-400 transition-all text-left shadow-md active:scale-95"
            >
              <img 
                src={`https://ddragon.leagueoflegends.com/cdn/${version}/img/champion/${champ.image.full}`}
                alt={champ.name}
                className="w-full aspect-square object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
              />
              <div className="p-3">
                <p className="font-bold truncate text-sm uppercase tracking-wider">{champ.name}</p>
                <p className="text-xs text-slate-400 truncate italic">{champ.title}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {selectedChamp && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto relative shadow-2xl border border-slate-700">
            <button 
              onClick={() => setSelectedChamp(null)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white text-2xl"
            >
              ✕
            </button>
            
            <div className="p-8">
              <div className="flex flex-col md:flex-row gap-8 mb-8 items-start">
                <img 
                  src={`https://ddragon.leagueoflegends.com/cdn/${version}/img/champion/${selectedChamp.image.full}`}
                  alt={selectedChamp.name}
                  className="w-32 h-32 rounded-2xl border-2 border-blue-500 shadow-lg shadow-blue-500/20"
                />
                <div>
                  <h2 className="text-4xl font-black uppercase tracking-tighter">{selectedChamp.name}</h2>
                  <p className="text-blue-400 text-xl font-medium italic mb-4">{selectedChamp.title}</p>
                  <p className="text-slate-300 leading-relaxed text-sm max-w-2xl">{selectedChamp.lore}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {selectedChamp.spells.map((spell, idx) => (
                  <div key={spell.id} className="bg-slate-900/50 p-6 rounded-2xl border border-slate-700/50 hover:border-blue-500/50 transition-colors">
                    <div className="flex items-center gap-3 mb-4">
                      <img 
                        src={`https://ddragon.leagueoflegends.com/cdn/${version}/img/spell/${spell.image.full}`}
                        alt={spell.name}
                        className="w-12 h-12 rounded-lg"
                      />
                      <span className="text-blue-500 font-black text-xl">
                        {['Q', 'W', 'E', 'R'][idx]}
                      </span>
                    </div>
                    <h3 className="font-bold text-sm mb-2 uppercase tracking-wide">{spell.name}</h3>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {spell.cooldown.map((cd, i) => (
                        <span key={i} className="px-2 py-1 bg-slate-800 rounded text-[10px] font-mono font-bold text-slate-400 border border-slate-700">
                          {cd}s
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{spell.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LOLApp;
