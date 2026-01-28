import { 
  MOCK_COMPETITIONS, MOCK_MATCHES, MOCK_TEAMS, MOCK_PLAYERS, MOCK_USERS, INITIAL_GOALS, INITIAL_LOGS 
} from './mockData';
import { Match, Goal, User, MatchStatus, AuditLog, UserRole, Competition, TopScorerStats, Player, PlayerStats } from '../types';

// Simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// --- INTERNAL STATE ---
let goalsStore = [...INITIAL_GOALS];
let matchesStore = [...MOCK_MATCHES];
let logsStore = [...INITIAL_LOGS];
// Simple mock for favorites persistence
let favoritesStore: string[] = []; 

try {
  const stored = localStorage.getItem('rbfa_favorites');
  if (stored) favoritesStore = JSON.parse(stored);
} catch (e) {
  console.error("Local storage error", e);
}

// --- EXTERNAL DATA SERVICE ---
export const ExternalService = {
  getCompetitions: async () => {
    await delay(100);
    return MOCK_COMPETITIONS;
  },
  
  getMatchesByCompetition: async (compId: string) => {
    await delay(100);
    return matchesStore.filter(m => m.competitionId === compId);
  },

  getMatch: async (matchId: string) => {
    await delay(50);
    return matchesStore.find(m => m.id === matchId);
  },

  getTeam: async (teamId: string) => {
    return MOCK_TEAMS.find(t => t.id === teamId);
  },

  getPlayersByTeam: async (teamId: string) => {
    await delay(50);
    // Enrich with favorite status
    return MOCK_PLAYERS.filter(p => p.teamId === teamId).map(p => ({
      ...p,
      isFavorite: favoritesStore.includes(p.id)
    }));
  },

  // NEW: Search function
  searchPlayers: async (query: string): Promise<Player[]> => {
    await delay(200);
    if (!query || query.length < 2) return [];
    
    const lowerQuery = query.toLowerCase();
    return MOCK_PLAYERS.filter(p => 
      p.fullName.toLowerCase().includes(lowerQuery) || 
      p.name.toLowerCase().includes(lowerQuery)
    ).slice(0, 10); // Limit results
  }
};

// --- INTERNAL DATA SERVICE ---
export const InternalService = {
  login: async (username: string, password?: string): Promise<User | null> => {
    await delay(800);
    // Secure login check
    const user = MOCK_USERS.find(u => u.username === username);
    
    if (user && user.password === password) {
      return user;
    }
    return null;
  },

  // HELPER: Check Time Window for Referee
  // Rules: 60 mins before match start -> 60 mins after match end (approx 3h total window from start)
  canRefereeEditMatch: (match: Match): { allowed: boolean; reason?: string } => {
     if (match.status === MatchStatus.VALIDATED) {
         return { allowed: false, reason: "Match already validated" };
     }

     const matchStart = new Date(match.date).getTime();
     const now = Date.now();
     const ONE_HOUR = 60 * 60 * 1000;
     const MATCH_DURATION_BUFFER = 2 * ONE_HOUR; // Approx match length

     const windowStart = matchStart - ONE_HOUR;
     const windowEnd = matchStart + MATCH_DURATION_BUFFER + ONE_HOUR; // End of match + 60m buffer

     if (now < windowStart) {
         const minutesUntil = Math.ceil((windowStart - now) / 60000);
         return { allowed: false, reason: `Opens in ${minutesUntil} min` };
     }

     if (now > windowEnd) {
         return { allowed: false, reason: "Time window expired" };
     }

     return { allowed: true };
  },

  getGoalsByMatch: async (matchId: string) => {
    await delay(50);
    return goalsStore.filter(g => g.matchId === matchId);
  },

  addGoal: async (matchId: string, teamId: string, playerId: string, minute: number, userId: string) => {
    await delay(200);
    const newGoal: Goal = {
      id: Math.random().toString(36).substr(2, 9),
      matchId,
      teamId,
      playerId,
      minute,
      timestamp: Date.now(),
      encodedBy: userId
    };
    
    // Update match score cache
    const matchIndex = matchesStore.findIndex(m => m.id === matchId);
    if (matchIndex >= 0) {
       const match = matchesStore[matchIndex];
       if (match.homeTeamId === teamId) match.homeScore++;
       else match.awayScore++;
    }

    goalsStore.push(newGoal);
    return newGoal;
  },

  deleteGoal: async (goalId: string, userId: string) => {
     await delay(200);
     const goal = goalsStore.find(g => g.id === goalId);
     if (!goal) return;

     const matchIndex = matchesStore.findIndex(m => m.id === goal.matchId);
     if (matchIndex >= 0) {
        const match = matchesStore[matchIndex];
        if (match.homeTeamId === goal.teamId) match.homeScore = Math.max(0, match.homeScore - 1);
        else match.awayScore = Math.max(0, match.awayScore - 1);
     }

     goalsStore = goalsStore.filter(g => g.id !== goalId);
  },

  validateMatch: async (matchId: string, userId: string, pin: string) => {
    await delay(400);
    const index = matchesStore.findIndex(m => m.id === matchId);
    if (index >= 0) {
      const match = matchesStore[index];
      
      // SECURITY CHECK
      if (match.refereeId !== userId) {
        throw new Error("Unauthorized: You are not the assigned referee.");
      }
      
      const access = InternalService.canRefereeEditMatch(match);
      if (!access.allowed) {
          throw new Error(`Access Denied: ${access.reason}`);
      }

      if (match.pinCode && match.pinCode !== pin) {
        throw new Error("Invalid Security PIN.");
      }

      matchesStore[index] = { ...matchesStore[index], status: MatchStatus.VALIDATED };
      logsStore.push({
        id: Math.random().toString(36),
        action: 'MATCH_VALIDATED',
        details: `Match ${matchId} validated by ${userId}`,
        userId,
        timestamp: new Date().toISOString()
      });
    }
  },

  getMatchesForReferee: async (refereeId: string) => {
    await delay(300);
    return matchesStore.filter(m => m.refereeId === refereeId);
  },

  // --- NEW FEATURES ---

  toggleFavorite: async (playerId: string) => {
    if (favoritesStore.includes(playerId)) {
      favoritesStore = favoritesStore.filter(id => id !== playerId);
    } else {
      favoritesStore.push(playerId);
    }
    localStorage.setItem('rbfa_favorites', JSON.stringify(favoritesStore));
    return favoritesStore.includes(playerId);
  },

  getPlayerStats: async (playerId: string): Promise<PlayerStats | null> => {
     const player = MOCK_PLAYERS.find(p => p.id === playerId);
     if (!player) return null;

     const team = MOCK_TEAMS.find(t => t.id === player.teamId);
     const playerGoals = goalsStore.filter(g => g.playerId === playerId).length;

     // Calculate matches played (simplified logic: matches where status is VALIDATED and date is in past)
     const teamMatches = matchesStore.filter(m => 
        (m.homeTeamId === player.teamId || m.awayTeamId === player.teamId) && 
        m.status === MatchStatus.VALIDATED
     ).length;

     return {
        ...player,
        totalGoals: playerGoals,
        matchesPlayed: teamMatches,
        goalsPerMatch: teamMatches > 0 ? parseFloat((playerGoals / teamMatches).toFixed(2)) : 0,
        teamName: team?.name || 'Unknown',
        teamLogo: team?.logoUrl || '',
        category: 'U19', // Mock category
        isFavorite: favoritesStore.includes(playerId)
     };
  },

  getTopScorerByCompetition: async (competitionId: string): Promise<TopScorerStats | null> => {
    // 1. Get all matches in this comp
    const compMatches = matchesStore.filter(m => m.competitionId === competitionId && m.status === MatchStatus.VALIDATED).map(m => m.id);
    
    if (compMatches.length === 0) return null;

    // 2. Count goals per player
    const goalCounts: Record<string, number> = {};
    goalsStore.forEach(g => {
      if (compMatches.includes(g.matchId)) {
        goalCounts[g.playerId] = (goalCounts[g.playerId] || 0) + 1;
      }
    });

    // 3. Find Max
    let maxGoals = 0;
    let topPlayerId = null;
    
    Object.entries(goalCounts).forEach(([pid, count]) => {
      if (count > maxGoals) {
        maxGoals = count;
        topPlayerId = pid;
      }
    });

    if (!topPlayerId) return null;

    const player = MOCK_PLAYERS.find(p => p.id === topPlayerId);
    if (!player) return null;
    const team = MOCK_TEAMS.find(t => t.id === player.teamId);
    
    return {
      player,
      team: team!,
      goals: maxGoals
    };
  }
};