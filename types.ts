export enum UserRole {
  PUBLIC = 'PUBLIC',
  REFEREE = 'REFEREE',
  ADMIN = 'ADMIN',
  FAN = 'FAN'
}

export enum MatchStatus {
  SCHEDULED = 'SCHEDULED',
  LIVE = 'LIVE',
  FINISHED = 'FINISHED',
  VALIDATED = 'VALIDATED'
}

export interface User {
  id: string;
  username: string;
  password?: string; // Added for auth simulation
  role: UserRole;
  name: string;
}

export interface Player {
  id: string;
  teamId: string;
  name: string; // "Initial. Lastname"
  fullName: string;
  number: number;
  isFavorite?: boolean; // New field for UI state
}

export interface PlayerStats extends Player {
  totalGoals: number;
  matchesPlayed: number;
  goalsPerMatch: number;
  teamName: string;
  teamLogo: string;
  category: string;
}

export interface Team {
  id: string;
  name: string;
  logoUrl: string;
  clubId: string;
}

export interface Goal {
  id: string;
  matchId: string;
  playerId: string;
  teamId: string;
  minute: number;
  timestamp: number;
  encodedBy: string;
}

export interface Match {
  id: string;
  competitionId: string;
  homeTeamId: string;
  awayTeamId: string;
  homeScore: number;
  awayScore: number;
  date: string;
  status: MatchStatus;
  refereeId?: string;
  pinCode?: string; // Security PIN for the match
}

export interface Competition {
  id: string;
  name: string;
  category: string; // U14, U15...
  level: string; // Elite, Provincial, Regional
  region: string; // National, Brabant, Liège...
}

export interface AuditLog {
  id: string;
  action: string;
  details: string;
  userId: string;
  timestamp: string;
}

export interface TopScorerStats {
  player: Player;
  team: Team;
  goals: number;
}