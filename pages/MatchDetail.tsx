import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ExternalService, InternalService } from '../services/api';
import { Match, Team, Goal, Player, MatchStatus } from '../types';
import { ArrowLeft, Clock, User as UserIcon, Heart, Share2 } from 'lucide-react';

const MatchDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [match, setMatch] = useState<Match | null>(null);
  const [teams, setTeams] = useState<{ home: Team | undefined; away: Team | undefined }>({ home: undefined, away: undefined });
  const [goals, setGoals] = useState<Goal[]>([]);
  const [players, setPlayers] = useState<Record<string, Player>>({});
  const [loading, setLoading] = useState(true);

  // Favorite toggle refresh
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    if (!id) return;

    const loadData = async () => {
      setLoading(true);
      const m = await ExternalService.getMatch(id);
      if (m) {
        setMatch(m);
        const [home, away, matchGoals] = await Promise.all([
          ExternalService.getTeam(m.homeTeamId),
          ExternalService.getTeam(m.awayTeamId),
          InternalService.getGoalsByMatch(m.id)
        ]);
        
        setTeams({ home, away });
        setGoals(matchGoals.sort((a, b) => a.minute - b.minute));

        // Get players details incl favorites
        const playerIds = new Set(matchGoals.map(g => g.playerId));
        const playerMap: Record<string, Player> = {};
        
        const homePlayers = await ExternalService.getPlayersByTeam(m.homeTeamId);
        const awayPlayers = await ExternalService.getPlayersByTeam(m.awayTeamId);
        
        [...homePlayers, ...awayPlayers].forEach(p => {
          if (playerIds.has(p.id)) playerMap[p.id] = p;
        });
        setPlayers(playerMap);
      }
      setLoading(false);
    };
    loadData();
  }, [id, refreshTrigger]);

  const toggleFav = async (playerId: string) => {
    await InternalService.toggleFavorite(playerId);
    setRefreshTrigger(prev => prev + 1);
  };

  if (loading) return <div className="p-12 text-center text-gray-500">Loading Match Data...</div>;
  if (!match || !teams.home || !teams.away) return <div className="p-12 text-center">Match not found</div>;

  const isLiveOrFinished = match.status !== MatchStatus.SCHEDULED;

  return (
    <div className="bg-gray-100 min-h-screen pb-12">
      {/* HEADER BACKGROUND */}
      <div className="h-48 bg-[#1D1D1B] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#1D1D1B]/90"></div>
        <img src="https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=2000" className="w-full h-full object-cover opacity-20" />
      </div>

      <div className="max-w-5xl mx-auto px-4 -mt-32 relative z-10">
        <Link to="/" className="inline-flex items-center text-white/80 hover:text-[#FCD116] mb-6 transition-colors font-bold text-sm uppercase tracking-wide">
          <ArrowLeft size={16} className="mr-2" /> Back to Competitions
        </Link>

        {/* SCOREBOARD */}
        <div className="bg-white rounded-2xl shadow-2xl border-t-4 border-[#E30613] overflow-hidden mb-8">
          <div className="bg-gray-50 px-6 py-3 border-b border-gray-100 flex justify-between items-center">
             <span className="text-sm text-gray-500 font-bold uppercase tracking-wider">{new Date(match.date).toLocaleDateString()} • {teams.home?.name} Arena</span>
             <span className={`text-xs font-black px-3 py-1 rounded uppercase ${match.status === MatchStatus.VALIDATED ? 'bg-black text-[#FCD116]' : 'bg-[#E30613] text-white'}`}>
               {match.status}
             </span>
          </div>
          
          <div className="p-8 md:p-12">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
              {/* Home Team */}
              <div className="flex flex-col items-center gap-4 flex-1">
                <div className="w-24 h-24 p-2 bg-white rounded-full shadow-lg flex items-center justify-center">
                    <img src={teams.home?.logoUrl} alt={teams.home?.name} className="w-16 h-16 object-contain" />
                </div>
                <h2 className="text-2xl font-black text-center text-[#1D1D1B] uppercase">{teams.home?.name}</h2>
              </div>

              {/* Score */}
              <div className="text-center px-4">
                 <div className="flex items-center justify-center gap-4">
                   <span className="text-6xl md:text-8xl font-black text-[#1D1D1B]">{isLiveOrFinished ? match.homeScore : '-'}</span>
                   <span className="text-4xl text-gray-300 font-light">:</span>
                   <span className="text-6xl md:text-8xl font-black text-[#1D1D1B]">{isLiveOrFinished ? match.awayScore : '-'}</span>
                 </div>
                 <div className="mt-4 inline-block bg-gray-100 rounded-full px-4 py-1 text-sm font-bold text-gray-500">
                   {isLiveOrFinished ? 'Full Time' : 'Kick Off: ' + new Date(match.date).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                 </div>
              </div>

              {/* Away Team */}
              <div className="flex flex-col items-center gap-4 flex-1">
                <div className="w-24 h-24 p-2 bg-white rounded-full shadow-lg flex items-center justify-center">
                    <img src={teams.away?.logoUrl} alt={teams.away?.name} className="w-16 h-16 object-contain" />
                </div>
                <h2 className="text-2xl font-black text-center text-[#1D1D1B] uppercase">{teams.away?.name}</h2>
              </div>
            </div>
          </div>
        </div>

        {/* TIMELINE */}
        {isLiveOrFinished && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black text-[#1D1D1B] uppercase italic">Match Timeline</h3>
                <button className="text-gray-400 hover:text-[#E30613]"><Share2 size={20}/></button>
              </div>
              
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden relative">
                 {/* Center Line */}
                 <div className="absolute left-8 md:left-1/2 top-4 bottom-4 w-0.5 bg-gray-100"></div>

                 <div className="py-4">
                   {goals.length === 0 ? (
                     <div className="p-8 text-center text-gray-400 italic">No goals recorded yet.</div>
                   ) : (
                     goals.map((goal) => {
                       const isHome = goal.teamId === match.homeTeamId;
                       const player = players[goal.playerId];
                       
                       return (
                         <div key={goal.id} className="relative flex md:items-center mb-6 last:mb-0 group">
                           {/* Minute Marker (Mobile Left / Desktop Center) */}
                           <div className="absolute left-8 md:left-1/2 transform -translate-x-1/2 w-8 h-8 rounded-full bg-[#1D1D1B] border-2 border-white shadow flex items-center justify-center text-[#FCD116] font-bold text-xs z-10">
                             {goal.minute}'
                           </div>

                           {/* Content */}
                           <div className="w-full flex flex-col md:flex-row">
                              
                              {/* Left Side (Home on Desktop) */}
                              <div className={`pl-20 md:pl-0 md:pr-12 md:text-right flex-1 ${isHome ? 'order-1' : 'order-1 md:order-3 md:text-left md:pl-12 md:pr-0'}`}>
                                 {((isHome && window.innerWidth >= 768) || (!isHome && window.innerWidth < 768) || (isHome && window.innerWidth < 768)) && (
                                    <div className={`flex flex-col md:flex-row items-center md:justify-end gap-2 ${!isHome ? 'md:flex-row-reverse md:justify-end' : ''}`}>
                                       {/* Favorite Button */}
                                       <button 
                                        onClick={() => player && toggleFav(player.id)}
                                        className="p-1 hover:scale-110 transition-transform"
                                       >
                                         <Heart 
                                          size={16} 
                                          className={player?.isFavorite ? "fill-[#E30613] text-[#E30613]" : "text-gray-300 hover:text-[#E30613]"} 
                                         />
                                       </button>
                                       
                                       <div className={!isHome ? "md:text-left" : ""}>
                                          <div className="font-bold text-[#1D1D1B] text-lg leading-none">{player?.name}</div>
                                          <div className="text-xs text-gray-500 mt-1 uppercase tracking-wide">Goal</div>
                                       </div>
                                       
                                       {/* Goal Icon */}
                                       <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-lg">⚽</div>
                                    </div>
                                 )}
                              </div>

                              {/* Spacer for structure */}
                              <div className="hidden md:block w-0 order-2"></div>
                              
                              {/* Right Side (Away on Desktop - empty if Home scored) */}
                              <div className={`flex-1 ${!isHome ? 'order-1' : 'order-3'}`}></div>
                           </div>
                         </div>
                       );
                     })
                   )}
                 </div>
              </div>
            </div>

            <div className="md:col-span-1">
               {/* Stats Card */}
               <div className="bg-[#1D1D1B] rounded-xl p-6 text-white shadow-lg sticky top-24">
                  <h4 className="font-bold text-[#FCD116] uppercase tracking-wider mb-4 text-sm">Match Info</h4>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center border-b border-gray-800 pb-2">
                       <span className="text-gray-400 text-sm">Competition</span>
                       <span className="font-bold text-right">U16 Provincial A</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-gray-800 pb-2">
                       <span className="text-gray-400 text-sm">Date</span>
                       <span className="font-bold text-right">{new Date(match.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-gray-800 pb-2">
                       <span className="text-gray-400 text-sm">Referee</span>
                       <span className="font-bold text-right">Official Ref</span>
                    </div>
                  </div>
                  <div className="mt-6 pt-6 border-t border-gray-700">
                    <div className="text-center text-gray-500 text-xs uppercase">Official Data provided by RBFA</div>
                  </div>
               </div>
            </div>
          </div>
        )}
        
        {!isLiveOrFinished && (
           <div className="bg-white p-8 rounded-xl text-center shadow-sm border border-gray-100">
             <Clock size={48} className="mx-auto text-[#E30613] mb-4 opacity-50" />
             <h3 className="text-xl font-bold text-gray-900">Waiting for Kick Off</h3>
             <p className="text-gray-500 mt-2">Goals will appear here live once the match starts.</p>
           </div>
        )}
      </div>
    </div>
  );
};

export default MatchDetail;