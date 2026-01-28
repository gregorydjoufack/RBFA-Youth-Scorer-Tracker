import React, { useEffect, useState, useMemo } from 'react';
import { ExternalService, InternalService } from '../services/api';
import { Competition, Match, Team, TopScorerStats } from '../types';
import { Link } from 'react-router-dom';
import { Calendar, ChevronRight, Trophy, Filter, MapPin, Medal, Star } from 'lucide-react';

const PublicHome = () => {
  // Data
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [allMatches, setAllMatches] = useState<Match[]>([]);
  const [teamsMap, setTeamsMap] = useState<Record<string, Team>>({});
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [ageFilter, setAgeFilter] = useState('U19');
  const [regionFilter, setRegionFilter] = useState('National');
  const [levelFilter, setLevelFilter] = useState('All');

  // Dynamic Stats
  const [topScorer, setTopScorer] = useState<TopScorerStats | null>(null);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      const comps = await ExternalService.getCompetitions();
      setCompetitions(comps);

      // Load initial matches for dashboard (limit to valid ones)
      const matches: Match[] = [];
      const teams: Record<string, Team> = {};

      // Just grab the first few comps matches to populate
      for (const c of comps.slice(0, 10)) {
         const m = await ExternalService.getMatchesByCompetition(c.id);
         matches.push(...m);
         
         // Fetch teams
         for(const match of m) {
            if(!teams[match.homeTeamId]) {
              const t = await ExternalService.getTeam(match.homeTeamId);
              if(t) teams[t.id] = t;
            }
            if(!teams[match.awayTeamId]) {
              const t = await ExternalService.getTeam(match.awayTeamId);
              if(t) teams[t.id] = t;
            }
         }
      }
      setAllMatches(matches);
      setTeamsMap(teams);
      setLoading(false);
    };
    init();
  }, []);

  // Compute derived state for filters
  const availableAges = useMemo(() => Array.from(new Set(competitions.map(c => c.category))).sort(), [competitions]);
  const availableRegions = useMemo(() => Array.from(new Set(competitions.map(c => c.region))).sort(), [competitions]);
  const availableLevels = useMemo(() => ['All', ...Array.from(new Set(competitions.map(c => c.level))).sort()], [competitions]);

  const filteredCompetitions = useMemo(() => {
    return competitions.filter(c => 
      c.category === ageFilter && 
      (regionFilter === 'All' || c.region === regionFilter) &&
      (levelFilter === 'All' || c.level === levelFilter)
    );
  }, [competitions, ageFilter, regionFilter, levelFilter]);

  const filteredMatches = useMemo(() => {
    const compIds = filteredCompetitions.map(c => c.id);
    return allMatches.filter(m => compIds.includes(m.competitionId)).slice(0, 5);
  }, [allMatches, filteredCompetitions]);

  // Update Top Scorer when filters change
  useEffect(() => {
    const fetchTopScorer = async () => {
       if (filteredCompetitions.length > 0) {
         // Just take the first valid competition for the highlight
         const stats = await InternalService.getTopScorerByCompetition(filteredCompetitions[0].id);
         setTopScorer(stats);
       } else {
         setTopScorer(null);
       }
    };
    fetchTopScorer();
  }, [filteredCompetitions]);

  if (loading) return (
    <div className="flex items-center justify-center h-screen bg-[#1D1D1B]">
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-[#E30613]"></div>
    </div>
  );

  return (
    <div className="pb-12 bg-gray-100 min-h-screen">
      
      {/* HERO SECTION with Background Image */}
      <div className="relative h-[400px] w-full overflow-hidden bg-[#1D1D1B]">
        <img 
          src="https://images.unsplash.com/photo-1517466787929-bc90951d0974?q=80&w=2000&auto=format&fit=crop" 
          className="absolute inset-0 w-full h-full object-cover opacity-50 animate-pulse-slow"
          alt="Football Field"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1D1D1B] via-transparent to-black/60"></div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 h-full flex flex-col justify-center">
          <div className="animate-slide-up">
            <span className="bg-[#FCD116] text-[#1D1D1B] px-3 py-1 rounded font-bold text-sm uppercase tracking-wider mb-2 inline-block">
              Season 2024-2025
            </span>
            <h1 className="text-4xl md:text-6xl font-black text-white mb-4 uppercase italic">
              Rise of the <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E30613] to-[#FCD116]">Next Gen</span>
            </h1>
            <p className="text-gray-300 max-w-2xl text-lg mb-8 font-light">
              Official statistics, live scores, and top performers for all Belgian youth divisions. From U14 to U19.
            </p>
          </div>
        </div>
      </div>

      {/* FILTERS BAR */}
      <div className="bg-white shadow-xl -mt-8 relative z-20 max-w-7xl mx-auto rounded-xl mx-4 sm:mx-auto p-4 md:p-6 border-b-4 border-[#E30613]">
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Age Category</label>
            <select value={ageFilter} onChange={(e) => setAgeFilter(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 font-bold text-[#1D1D1B] focus:ring-2 focus:ring-[#E30613] outline-none transition-all">
              {availableAges.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div className="flex-1 w-full">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Region</label>
            <select value={regionFilter} onChange={(e) => setRegionFilter(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 font-bold text-[#1D1D1B] focus:ring-2 focus:ring-[#E30613] outline-none transition-all">
               {availableRegions.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="flex-1 w-full">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Level</label>
            <select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 font-bold text-[#1D1D1B] focus:ring-2 focus:ring-[#E30613] outline-none transition-all">
               {availableLevels.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <button className="w-full md:w-auto bg-[#1D1D1B] text-white p-3 rounded-lg font-bold uppercase hover:bg-gray-800 transition-colors flex items-center justify-center gap-2">
            <Filter size={18} /> Update
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 mt-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: Competitions */}
        <div className="lg:col-span-1 space-y-6 animate-fade-in">
          <h2 className="text-2xl font-black text-[#1D1D1B] flex items-center gap-2 uppercase italic">
            <MapPin className="text-[#E30613]" /> 
            Series
          </h2>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="max-h-[500px] overflow-y-auto divide-y divide-gray-100 scrollbar-hide">
              {filteredCompetitions.length === 0 ? (
                <div className="p-8 text-center text-gray-400">No competitions found for filters.</div>
              ) : (
                filteredCompetitions.map((comp) => (
                  <div key={comp.id} className="p-4 hover:bg-red-50 transition-colors cursor-pointer group flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-black text-white bg-[#1D1D1B] px-1.5 py-0.5 rounded">{comp.category}</span>
                        <span className="text-[10px] font-bold text-[#E30613] bg-red-100 px-1.5 py-0.5 rounded uppercase">{comp.level}</span>
                      </div>
                      <h3 className="text-sm font-bold text-gray-900 group-hover:text-[#E30613] transition-colors">{comp.name}</h3>
                    </div>
                    <ChevronRight className="text-gray-300 group-hover:text-[#E30613] transform group-hover:translate-x-1 transition-all" size={18} />
                  </div>
                ))
              )}
            </div>
          </div>

          {/* TOP SCORER WIDGET */}
          {topScorer && (
            <div className="bg-gradient-to-br from-[#1D1D1B] to-gray-900 rounded-xl p-6 text-white shadow-xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-10">
                 <Trophy size={120} />
               </div>
               <div className="relative z-10">
                 <div className="flex items-center gap-2 mb-4">
                   <Medal className="text-[#FCD116]" />
                   <h3 className="font-bold text-[#FCD116] uppercase tracking-wider text-sm">Golden Boot Leader</h3>
                 </div>
                 
                 <div className="flex items-center gap-4">
                   <div className="w-16 h-16 rounded-full bg-white p-1 flex-shrink-0">
                      <img src={`https://ui-avatars.com/api/?name=${topScorer.player.name}&background=E30613&color=fff`} alt="" className="w-full h-full rounded-full" />
                   </div>
                   <div>
                     <div className="text-2xl font-black leading-none">{topScorer.player.name}</div>
                     <div className="text-gray-400 text-sm mt-1">{topScorer.team.name}</div>
                   </div>
                 </div>

                 <div className="mt-6 flex items-end gap-2">
                   <span className="text-5xl font-black text-white">{topScorer.goals}</span>
                   <span className="text-[#E30613] font-bold text-lg mb-1">GOALS</span>
                 </div>
                 <div className="mt-2 text-xs text-gray-500 uppercase">{filteredCompetitions[0].name}</div>
               </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Matches */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-[#1D1D1B] flex items-center gap-2 uppercase italic">
              <Calendar className="text-[#E30613]" /> 
              Upcoming & Results
            </h2>
            <span className="text-xs font-bold bg-[#E30613] text-white px-2 py-1 rounded">
               Showing {filteredMatches.length} Matches
            </span>
          </div>
          
          <div className="space-y-4">
            {filteredMatches.map((match, idx) => {
              const homeTeam = teamsMap[match.homeTeamId];
              const awayTeam = teamsMap[match.awayTeamId];
              
              if (!homeTeam || !awayTeam) return null;

              return (
                <Link 
                  to={`/match/${match.id}`} 
                  key={match.id} 
                  className="block bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg hover:border-[#FCD116] transition-all transform hover:-translate-y-1 duration-300"
                  style={{ animationDelay: `${idx * 100}ms` }}
                >
                  <div className="flex flex-col sm:flex-row">
                    {/* Status Strip */}
                    <div className={`sm:w-24 flex sm:flex-col items-center justify-center p-2 gap-2 text-center ${match.status === 'VALIDATED' ? 'bg-gray-100' : 'bg-[#E30613] text-white'}`}>
                      <span className="text-xs font-bold uppercase">{match.status === 'VALIDATED' ? 'FT' : new Date(match.date).getHours() + ':00'}</span>
                      <span className="text-[10px] opacity-80 uppercase font-medium">{new Date(match.date).toLocaleDateString(undefined, {month:'short', day:'numeric'})}</span>
                    </div>

                    <div className="flex-1 p-6 flex items-center justify-between">
                       {/* Home */}
                       <div className="flex items-center gap-4 flex-1">
                          <img src={homeTeam.logoUrl} alt={homeTeam.name} className="w-10 h-10 object-contain" />
                          <span className="font-bold text-[#1D1D1B] text-lg leading-tight">{homeTeam.name}</span>
                       </div>

                       {/* Score */}
                       <div className="px-6 text-center">
                          <div className="bg-[#1D1D1B] text-white px-4 py-2 rounded-lg font-black text-xl tracking-widest">
                            {match.status === 'SCHEDULED' ? 'VS' : `${match.homeScore}-${match.awayScore}`}
                          </div>
                       </div>

                       {/* Away */}
                       <div className="flex items-center gap-4 flex-1 justify-end text-right">
                          <span className="font-bold text-[#1D1D1B] text-lg leading-tight">{awayTeam.name}</span>
                          <img src={awayTeam.logoUrl} alt={awayTeam.name} className="w-10 h-10 object-contain" />
                       </div>
                    </div>
                  </div>
                </Link>
              );
            })}
            
            {filteredMatches.length === 0 && (
               <div className="bg-white p-12 rounded-xl text-center border border-dashed border-gray-300">
                  <div className="text-gray-400 mb-2">No matches found for this selection.</div>
                  <button onClick={() => { setLevelFilter('All'); setRegionFilter('All'); }} className="text-[#E30613] font-bold underline">Clear Filters</button>
               </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublicHome;