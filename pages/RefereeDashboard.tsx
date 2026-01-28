import React, { useEffect, useState } from 'react';
import { useAuth } from '../App';
import { InternalService, ExternalService } from '../services/api';
import { Match, MatchStatus, Team } from '../types';
import { Link } from 'react-router-dom';
import { ClipboardList, CheckCircle, Clock, Lock } from 'lucide-react';

const RefereeDashboard = () => {
  const { user } = useAuth();
  const [matches, setMatches] = useState<Match[]>([]);
  const [teamsMap, setTeamsMap] = useState<Record<string, Team>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchMatches = async () => {
      // 1. Get matches assigned to this referee
      const myMatches = await InternalService.getMatchesForReferee(user.id);
      
      // 2. Fetch team details for these matches
      const newTeamsMap: Record<string, Team> = {};
      for (const m of myMatches) {
        if (!newTeamsMap[m.homeTeamId]) {
          const t = await ExternalService.getTeam(m.homeTeamId);
          if (t) newTeamsMap[t.id] = t;
        }
        if (!newTeamsMap[m.awayTeamId]) {
          const t = await ExternalService.getTeam(m.awayTeamId);
          if (t) newTeamsMap[t.id] = t;
        }
      }
      
      setMatches(myMatches);
      setTeamsMap(newTeamsMap);
      setLoading(false);
    };
    fetchMatches();
  }, [user]);

  if (loading) return <div className="p-8">Loading Referee Data...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Referee Dashboard</h1>
          <p className="text-gray-500">Welcome, {user?.name}</p>
        </div>
        <div className="bg-red-50 text-red-700 px-4 py-2 rounded-lg text-sm font-medium">
          {matches.filter(m => m.status !== MatchStatus.VALIDATED).length} Pending Actions
        </div>
      </div>

      <div className="grid gap-6">
        {matches.map(match => {
          const isCompleted = match.status === MatchStatus.VALIDATED;
          const home = teamsMap[match.homeTeamId];
          const away = teamsMap[match.awayTeamId];
          
          // Check Time Window
          const access = InternalService.canRefereeEditMatch(match);
          const canEdit = access.allowed;

          return (
            <div key={match.id} className={`bg-white rounded-xl shadow-sm border p-6 transition-all ${isCompleted ? 'border-gray-200 opacity-75' : 'border-red-100 ring-1 ring-red-50'}`}>
               <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  
                  {/* Match Info */}
                  <div className="flex-1 text-center md:text-left">
                     <div className="text-sm text-gray-500 mb-1">{new Date(match.date).toLocaleString()}</div>
                     <div className="flex items-center gap-4 justify-center md:justify-start">
                        <span className="font-bold text-gray-900 text-lg">{home?.name}</span>
                        <span className="bg-gray-100 text-gray-600 px-2 rounded text-sm font-mono">VS</span>
                        <span className="font-bold text-gray-900 text-lg">{away?.name}</span>
                     </div>
                     <div className="text-xs text-gray-400 mt-1">Match ID: {match.id}</div>
                  </div>

                  {/* Status Badge */}
                  <div>
                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium">
                        <CheckCircle size={14} /> Validated
                      </span>
                    ) : !canEdit ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gray-100 text-gray-500 text-sm font-medium" title={access.reason}>
                         <Lock size={14} /> {access.reason}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 text-sm font-medium">
                        <Clock size={14} /> Pending Report
                      </span>
                    )}
                  </div>

                  {/* Action */}
                  <div>
                    {isCompleted ? (
                       <Link to={`/match/${match.id}`} className="inline-block px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 text-sm font-medium">
                         View Summary
                       </Link>
                    ) : !canEdit ? (
                        <button disabled className="inline-flex items-center gap-2 px-6 py-2 bg-gray-100 text-gray-400 rounded-lg cursor-not-allowed text-sm font-medium">
                             Locked
                        </button>
                    ) : (
                       <Link to={`/referee/sheet/${match.id}`} className="inline-flex items-center gap-2 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 shadow-sm text-sm font-medium">
                         <ClipboardList size={16} /> Fill Match Sheet
                       </Link>
                    )}
                  </div>
               </div>
            </div>
          );
        })}

        {matches.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-200 border-dashed">
            <p className="text-gray-500">No matches assigned to you currently.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RefereeDashboard;