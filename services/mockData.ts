import { Competition, Match, MatchStatus, Player, Team, Goal, User, UserRole, AuditLog } from '../types';

// --- GENERATOR UTILS ---

const CATEGORIES = ['U14', 'U15', 'U16', 'U17', 'U19'];
const LEVELS = ['Elite 1', 'Elite 2', 'Interprovincial', 'Provincial', 'Regional'];
const REGIONS = ['National', 'Antwerp', 'Brabant', 'Limburg', 'East Flanders', 'West Flanders', 'Hainaut', 'Liège', 'Luxembourg', 'Namur'];

// Helper to generate IDs
const uid = () => Math.random().toString(36).substr(2, 9);

// 1. Generate Competitions
export const MOCK_COMPETITIONS: Competition[] = [];

CATEGORIES.forEach(cat => {
  LEVELS.forEach(lvl => {
    // Elite is usually National
    if (lvl.includes('Elite')) {
      MOCK_COMPETITIONS.push({
        id: `comp_${cat}_${lvl.replace(' ', '')}_Nat`,
        name: `${cat} ${lvl} National`,
        category: cat,
        level: lvl,
        region: 'National'
      });
    } else {
      // Provincial/Regional exists in every region
      REGIONS.filter(r => r !== 'National').forEach(reg => {
        MOCK_COMPETITIONS.push({
          id: `comp_${cat}_${lvl}_${reg}`,
          name: `${cat} ${lvl} ${reg}`,
          category: cat,
          level: lvl,
          region: reg
        });
      });
    }
  });
});

// 2. Mock Teams (A mix of pro and amateur clubs)
const CLUB_NAMES = [
  'RSC Anderlecht', 'Club Brugge', 'Standard Liège', 'KRC Genk', 'KAA Gent', 
  'Antwerp FC', 'Charleroi', 'Union SG', 'KV Mechelen', 'OH Leuven',
  'Cercle Brugge', 'Westerlo', 'Kortrijk', 'RWDM', 'Eupen', 'STVV'
];

export const MOCK_TEAMS: Team[] = CLUB_NAMES.map((name, index) => ({
  id: `team_${index}`,
  name: name,
  clubId: (index + 1).toString(),
  logoUrl: `https://ui-avatars.com/api/?name=${name.replace(' ', '+')}&background=random&color=fff&size=128` 
}));

// 3. Mock Players (Generate 15 players per team)
export const MOCK_PLAYERS: Player[] = [];
MOCK_TEAMS.forEach(team => {
  for (let i = 1; i <= 15; i++) {
    MOCK_PLAYERS.push({
      id: `p_${team.id}_${i}`,
      teamId: team.id,
      name: `J. Doe ${i}`,
      fullName: `John Doe ${i} (${team.name})`,
      number: i
    });
  }
});

// 4. Mock Matches & Goals
export const MOCK_MATCHES: Match[] = [];
export const INITIAL_GOALS: Goal[] = [];

// Generate some active matches for the first few competitions to populate the dashboard
MOCK_COMPETITIONS.slice(0, 20).forEach((comp, idx) => {
  // Create 2 matches per competition
  const homeTeam = MOCK_TEAMS[idx % MOCK_TEAMS.length];
  const awayTeam = MOCK_TEAMS[(idx + 1) % MOCK_TEAMS.length];
  
  const matchId = `match_${comp.id}_1`;
  const isFinished = Math.random() > 0.3;
  
  const homeScore = isFinished ? Math.floor(Math.random() * 4) : 0;
  const awayScore = isFinished ? Math.floor(Math.random() * 3) : 0;

  MOCK_MATCHES.push({
    id: matchId,
    competitionId: comp.id,
    homeTeamId: homeTeam.id,
    awayTeamId: awayTeam.id,
    homeScore: homeScore,
    awayScore: awayScore,
    date: new Date(Date.now() - (Math.random() * 100000000)).toISOString(),
    status: isFinished ? MatchStatus.VALIDATED : MatchStatus.SCHEDULED,
    refereeId: 'ref1',
    pinCode: '1234'
  });

  // Generate goals if finished
  if (isFinished) {
    // Home goals
    for(let i=0; i<homeScore; i++) {
       const player = MOCK_PLAYERS.find(p => p.teamId === homeTeam.id && p.number === (Math.floor(Math.random() * 11) + 1));
       if (player) {
         INITIAL_GOALS.push({
           id: uid(), matchId, teamId: homeTeam.id, playerId: player.id,
           minute: Math.floor(Math.random() * 90) + 1, timestamp: Date.now(), encodedBy: 'ref1'
         });
       }
    }
    // Away goals
    for(let i=0; i<awayScore; i++) {
       const player = MOCK_PLAYERS.find(p => p.teamId === awayTeam.id && p.number === (Math.floor(Math.random() * 11) + 1));
       if (player) {
         INITIAL_GOALS.push({
           id: uid(), matchId, teamId: awayTeam.id, playerId: player.id,
           minute: Math.floor(Math.random() * 90) + 1, timestamp: Date.now(), encodedBy: 'ref1'
         });
       }
    }
  }
});

// ADD A LIVE MATCH FOR THE REFEREE (To test the time window)
// Match starting 10 minutes ago
const liveMatchId = 'match_live_test';
MOCK_MATCHES.push({
    id: liveMatchId,
    competitionId: MOCK_COMPETITIONS[0].id,
    homeTeamId: MOCK_TEAMS[0].id,
    awayTeamId: MOCK_TEAMS[1].id,
    homeScore: 0,
    awayScore: 0,
    date: new Date(Date.now() - 10 * 60000).toISOString(), // 10 mins ago
    status: MatchStatus.LIVE,
    refereeId: 'ref1',
    pinCode: '1234'
});

// ADD A FUTURE MATCH (To test lock)
// Match in 3 hours
const futureMatchId = 'match_future_test';
MOCK_MATCHES.push({
    id: futureMatchId,
    competitionId: MOCK_COMPETITIONS[0].id,
    homeTeamId: MOCK_TEAMS[2].id,
    awayTeamId: MOCK_TEAMS[3].id,
    homeScore: 0,
    awayScore: 0,
    date: new Date(Date.now() + 180 * 60000).toISOString(), // 3 hours from now
    status: MatchStatus.SCHEDULED,
    refereeId: 'ref1',
    pinCode: '1234'
});


export const MOCK_USERS: User[] = [
  { id: 'ref1', username: 'referee', password: 'pass123', name: 'Michel D. (Ref)', role: UserRole.REFEREE },
  { id: 'fan1', username: 'fan', password: 'goal', name: 'Super Fan', role: UserRole.FAN },
  { id: 'admin1', username: 'admin', password: 'admin', name: 'System Admin', role: UserRole.ADMIN },
];

export const INITIAL_LOGS: AuditLog[] = [
  { id: 'l1', action: 'INIT', details: 'System Initialized', userId: 'system', timestamp: new Date().toISOString() }
];