import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { InternalService } from '../services/api';
import { PlayerStats } from '../types';
import { ArrowLeft, Award, Trophy, Activity, Heart, Shirt } from 'lucide-react';

const PlayerProfile = () => {
  const { id } = useParams<{ id: string }>();
  const [player, setPlayer] = useState<PlayerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    if (!id) return;
    const fetchPlayer = async () => {
      setLoading(true);
      const stats = await InternalService.getPlayerStats(id);
      setPlayer(stats);
      setLoading(false);
    };
    fetchPlayer();
  }, [id, refresh]);

  const toggleFav = async () => {
    if (!id) return;
    await InternalService.toggleFavorite(id);
    setRefresh(prev => prev + 1);
  };

  if (loading) return (
    <div className="flex items-center justify-center h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-[#E30613]"></div>
    </div>
  );

  if (!player) return <div className="p-8 text-center text-gray-500">Player not found.</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to="/" className="inline-flex items-center text-gray-500 hover:text-[#E30613] mb-6 font-bold text-sm">
        <ArrowLeft size={16} className="mr-2" /> Back to Search
      </Link>

      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden relative">
        {/* Background header */}
        <div className="h-32 bg-[#1D1D1B] relative">
            <div className="absolute inset-0 bg-gradient-to-r from-[#1D1D1B] to-[#2a2a2a]"></div>
            <div className="absolute top-4 right-4 text-[#FCD116] opacity-10">
                <Trophy size={100} />
            </div>
        </div>

        <div className="px-8 pb-8">
           <div className="relative -mt-16 flex flex-col md:flex-row items-end md:items-center justify-between gap-6 mb-8">
              <div className="flex items-end gap-6">
                 <div className="w-32 h-32 rounded-full border-4 border-white shadow-lg bg-gray-200 overflow-hidden z-10">
                    <img src={`https://ui-avatars.com/api/?name=${player.name}&background=E30613&color=fff&size=256`} alt={player.name} className="w-full h-full object-cover" />
                 </div>
                 <div className="pb-2">
                    <h1 className="text-3xl font-black text-[#1D1D1B] leading-none">{player.fullName}</h1>
                    <div className="flex items-center gap-2 mt-2 text-gray-500 font-medium">
                        <Shirt size={16} />
                        <span>{player.teamName}</span>
                        <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                        <span className="bg-gray-100 px-2 py-0.5 rounded text-xs uppercase font-bold text-gray-600">{player.category}</span>
                    </div>
                 </div>
              </div>
              
              <div className="flex items-center gap-3">
                 <div className="flex flex-col items-center mr-4">
                    <span className="text-4xl font-black text-[#E30613]">{player.number}</span>
                    <span className="text-[10px] uppercase font-bold text-gray-400">Number</span>
                 </div>
                 <button 
                    onClick={toggleFav}
                    className={`p-3 rounded-full border-2 transition-all ${player.isFavorite ? 'border-[#E30613] bg-[#E30613] text-white shadow-lg shadow-red-200' : 'border-gray-200 text-gray-400 hover:border-[#E30613] hover:text-[#E30613]'}`}
                 >
                    <Heart size={24} className={player.isFavorite ? 'fill-white' : ''} />
                 </button>
              </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Stat Card 1 */}
              <div className="bg-gray-50 rounded-xl p-6 border border-gray-100 hover:border-[#FCD116] transition-colors group">
                 <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Matches</span>
                    <Activity size={20} className="text-gray-300 group-hover:text-[#FCD116]" />
                 </div>
                 <div className="text-4xl font-black text-[#1D1D1B]">{player.matchesPlayed}</div>
                 <div className="text-xs text-green-600 font-bold mt-1">Active this season</div>
              </div>

              {/* Stat Card 2 */}
              <div className="bg-[#1D1D1B] rounded-xl p-6 border border-gray-800 shadow-lg relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-16 h-16 bg-[#E30613] rounded-bl-full opacity-20"></div>
                 <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Goals</span>
                    <Award size={20} className="text-[#E30613]" />
                 </div>
                 <div className="text-5xl font-black text-white">{player.totalGoals}</div>
                 <div className="text-xs text-[#FCD116] font-bold mt-1">{player.goalsPerMatch} goals / match</div>
              </div>

              {/* Stat Card 3 */}
              <div className="bg-gray-50 rounded-xl p-6 border border-gray-100 hover:border-[#FCD116] transition-colors">
                 <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Status</span>
                 </div>
                 <div className="text-xl font-bold text-[#1D1D1B]">Regular Starter</div>
                 <div className="w-full bg-gray-200 h-2 rounded-full mt-4 overflow-hidden">
                    <div className="bg-green-500 h-full w-[85%]"></div>
                 </div>
              </div>
           </div>

           {/* Visualization */}
           <div className="mt-8 pt-8 border-t border-gray-100">
              <h3 className="font-bold text-[#1D1D1B] uppercase mb-4">Season Heatmap</h3>
              <div className="grid grid-cols-10 gap-1 h-12">
                 {Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} className={`rounded ${i < player.matchesPlayed ? 'bg-[#E30613] opacity-80' : 'bg-gray-100'}`} title="Match Data"></div>
                 ))}
              </div>
              <p className="text-xs text-gray-400 mt-2 text-center">Participation in last 10 games</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default PlayerProfile;