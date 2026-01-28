import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ExternalService, InternalService } from '../services/api';
import { Match, Team, Player, Goal, MatchStatus } from '../types';
import { useAuth } from '../App';
import { Save, Trash2, CheckCircle, AlertTriangle, ArrowLeft, Lock } from 'lucide-react';

const MatchSheet = () => {
  const { matchId } = useParams<{ matchId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  // State
  const [match, setMatch] = useState<Match | null>(null);
  const [teams, setTeams] = useState<{ home: Team | undefined; away: Team | undefined }>({ home: undefined, away: undefined });
  const [players, setPlayers] = useState<{ home: Player[]; away: Player[] }>({ home: [], away: [] });
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [selectedTeamId, setSelectedTeamId] = useState<string>('');
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>('');
  const [minute, setMinute] = useState<string>('');

  // Security
  const [pinCode, setPinCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!matchId || !user) return;
    
    const init = async () => {
      const m = await ExternalService.getMatch(matchId);
      if (!m) return;
      
      // Strict Check: Ref access only
      if (m.refereeId !== user.id) {
          alert("Unauthorized access");
          navigate('/');
          return;
      }

      // Check Time Window
      const access = InternalService.canRefereeEditMatch(m);
      if (!access.allowed) {
          alert(`Access Restricted: ${access.reason}. (Window: 60m before start until 60m after end).`);
          navigate('/referee');
          return;
      }

      setMatch(m);

      // Load Teams
      const homeT = await ExternalService.getTeam(m.homeTeamId);
      const awayT = await ExternalService.getTeam(m.awayTeamId);
      setTeams({ home: homeT, away: awayT });

      // Load Players (Fallback logic: if lineup missing, fetch full squad)
      const homeP = await ExternalService.getPlayersByTeam(m.homeTeamId);
      const awayP = await ExternalService.getPlayersByTeam(m.awayTeamId);
      setPlayers({ home: homeP, away: awayP });

      // Load existing goals
      const existingGoals = await InternalService.getGoalsByMatch(matchId);
      setGoals(existingGoals);
    };

    init();
  }, [matchId, user]);

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!match || !user || !selectedTeamId || !selectedPlayerId || !minute) return;

    setIsSubmitting(true);
    try {
      const newGoal = await InternalService.addGoal(match.id, selectedTeamId, selectedPlayerId, parseInt(minute), user.id);
      setGoals([...goals, newGoal]);
      // Reset form partially
      setSelectedPlayerId('');
      setMinute('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    if(!user) return;
    if(window.confirm('Are you sure you want to remove this goal?')) {
        await InternalService.deleteGoal(goalId, user.id);
        setGoals(goals.filter(g => g.id !== goalId));
    }
  };

  const handleValidateMatch = async () => {
     if(!match || !user) return;
     setErrorMsg('');
     
     if (!pinCode) {
        setErrorMsg('Security PIN is required.');
        return;
     }

     const confirmMsg = `
       VALIDATION CHECK
       ----------------
       Home: ${match.homeTeamId === teams.home?.id ? goals.filter(g => g.teamId === match.homeTeamId).length : 0} goals
       Away: ${match.awayTeamId === teams.away?.id ? goals.filter(g => g.teamId === match.awayTeamId).length : 0} goals
       
       Once validated, you cannot edit this sheet. Confirm?
     `;
     
     if (window.confirm(confirmMsg)) {
        try {
            await InternalService.validateMatch(match.id, user.id, pinCode);
            navigate('/referee');
        } catch (e: any) {
            setErrorMsg(e.message || "Validation failed.");
        }
     }
  };

  if (!match || !teams.home || !teams.away) return <div>Loading...</div>;

  const currentHomeScore = goals.filter(g => g.teamId === match.homeTeamId).length;
  const currentAwayScore = goals.filter(g => g.teamId === match.awayTeamId).length;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button onClick={() => navigate('/referee')} className="flex items-center text-gray-500 hover:text-black mb-4 transition-colors font-medium">
        <ArrowLeft size={16} className="mr-2"/> Cancel & Return
      </button>

      {/* Header */}
      <div className="bg-[#1D1D1B] text-white p-6 rounded-xl shadow-lg border-t-4 border-[#FCD116] mb-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-xl font-bold uppercase tracking-wide">Digital Match Sheet</h1>
          <div className="text-xs bg-gray-800 px-3 py-1 rounded text-gray-300 font-mono">ID: {match.id}</div>
        </div>
        
        <div className="flex items-center justify-between px-4 py-4 bg-white/5 rounded-lg border border-white/10">
           <div className="text-center w-1/3">
             <div className="font-bold text-lg">{teams.home.name}</div>
             <div className="text-4xl font-black text-[#E30613] mt-2">{currentHomeScore}</div>
           </div>
           <div className="text-gray-500 font-black text-xl">VS</div>
           <div className="text-center w-1/3">
             <div className="font-bold text-lg">{teams.away.name}</div>
             <div className="text-4xl font-black text-[#E30613] mt-2">{currentAwayScore}</div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* ENCODING FORM */}
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 h-fit">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-[#1D1D1B]">
            <Save size={18} className="text-[#E30613]"/> Add Event
          </h2>
          
          <form onSubmit={handleAddGoal} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Scoring Team</label>
              <div className="grid grid-cols-2 gap-2">
                <button 
                  type="button"
                  onClick={() => { setSelectedTeamId(match.homeTeamId); setSelectedPlayerId(''); }}
                  className={`p-3 text-sm font-bold rounded-lg border transition-all ${selectedTeamId === match.homeTeamId ? 'bg-[#1D1D1B] text-[#FCD116] border-[#1D1D1B]' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
                >
                  {teams.home.name}
                </button>
                <button 
                  type="button"
                  onClick={() => { setSelectedTeamId(match.awayTeamId); setSelectedPlayerId(''); }}
                  className={`p-3 text-sm font-bold rounded-lg border transition-all ${selectedTeamId === match.awayTeamId ? 'bg-[#1D1D1B] text-[#FCD116] border-[#1D1D1B]' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
                >
                  {teams.away.name}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Player</label>
              <select 
                required
                className="w-full border-gray-300 rounded-lg shadow-sm focus:border-[#E30613] focus:ring-[#E30613] p-3 border font-medium"
                value={selectedPlayerId}
                onChange={(e) => setSelectedPlayerId(e.target.value)}
                disabled={!selectedTeamId}
              >
                <option value="">Select Scorer...</option>
                {selectedTeamId === match.homeTeamId && players.home.map(p => (
                  <option key={p.id} value={p.id}>#{p.number} - {p.fullName}</option>
                ))}
                {selectedTeamId === match.awayTeamId && players.away.map(p => (
                  <option key={p.id} value={p.id}>#{p.number} - {p.fullName}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Minute</label>
              <input 
                type="number" 
                min="1" 
                max="120"
                required
                className="w-full border-gray-300 rounded-lg shadow-sm focus:border-[#E30613] focus:ring-[#E30613] p-3 border font-medium"
                placeholder="e.g. 45"
                value={minute}
                onChange={(e) => setMinute(e.target.value)}
              />
            </div>

            <button 
              type="submit" 
              disabled={isSubmitting || !selectedTeamId}
              className="w-full bg-[#E30613] text-white py-3 rounded-lg font-bold hover:bg-red-700 transition-all disabled:opacity-50 hover:scale-[1.02]"
            >
              RECORD GOAL
            </button>
          </form>
        </div>

        {/* GOALS LIST & SECURITY */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
             <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 text-xs font-bold uppercase text-gray-500 tracking-wider">
               Match Log ({goals.length})
             </div>
             <div className="divide-y divide-gray-100 max-h-[400px] overflow-y-auto">
               {goals.map(goal => {
                 const isHome = goal.teamId === match.homeTeamId;
                 const list = isHome ? players.home : players.away;
                 const player = list.find(p => p.id === goal.playerId);
                 
                 return (
                   <div key={goal.id} className="p-4 flex items-center justify-between hover:bg-red-50 transition-colors group">
                      <div className="flex items-center gap-4">
                         <div className="w-10 h-10 rounded bg-[#1D1D1B] flex items-center justify-center font-bold text-[#FCD116] shadow-sm">
                           {goal.minute}'
                         </div>
                         <div>
                           <div className="font-bold text-gray-900 text-sm">{player?.fullName}</div>
                           <div className="text-xs text-gray-500 font-medium">{isHome ? teams.home.name : teams.away.name}</div>
                         </div>
                      </div>
                      <button 
                        onClick={() => handleDeleteGoal(goal.id)}
                        className="text-gray-300 hover:text-[#E30613] p-2 transition-colors"
                        title="Delete Goal"
                      >
                        <Trash2 size={18} />
                      </button>
                   </div>
                 );
               })}
               
               {goals.length === 0 && (
                 <div className="p-8 text-center text-gray-400 text-sm italic">No events recorded yet.</div>
               )}
             </div>
          </div>

          {/* SECURITY VALIDATION */}
          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 text-white shadow-xl">
             <h3 className="font-bold text-[#FCD116] flex items-center gap-2 mb-2">
               <Lock size={18}/> Digital Signature
             </h3>
             <p className="text-sm text-gray-400 mb-4 leading-relaxed">
               To prevent fraud, enter the unique <strong>Match PIN</strong> provided for this fixture.
             </p>
             
             <div className="mb-4">
                <input 
                    type="password" 
                    placeholder="Enter 4-digit PIN" 
                    className="w-full bg-gray-900 border border-gray-600 rounded p-3 text-white text-center tracking-widest font-bold focus:border-[#E30613] outline-none"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    maxLength={4}
                />
             </div>
             
             {errorMsg && (
                 <div className="mb-3 bg-red-900/50 text-red-300 text-xs p-2 rounded text-center font-bold">
                     {errorMsg}
                 </div>
             )}
             <div className="text-center text-xs text-gray-500 mb-2">Demo PIN: 1234</div>

             <button 
               onClick={handleValidateMatch}
               className="w-full bg-[#E30613] hover:bg-red-700 text-white py-4 rounded-lg font-bold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all uppercase tracking-wide"
             >
               <CheckCircle size={20} className="text-white" /> Sign & Lock Report
             </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default MatchSheet;