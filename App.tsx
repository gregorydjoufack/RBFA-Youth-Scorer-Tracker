import React, { useState, useEffect, createContext, useContext, useRef } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation, Link, useNavigate } from 'react-router-dom';
import { User, UserRole, Player } from './types';
import { InternalService, ExternalService } from './services/api';
import { Shield, LayoutDashboard, Calendar, LogOut, Menu, X, Trophy, Search, User as UserIcon } from 'lucide-react';

// Pages
import PublicHome from './pages/PublicHome';
import MatchDetail from './pages/MatchDetail';
import RefereeDashboard from './pages/RefereeDashboard';
import MatchSheet from './pages/MatchSheet';
import PlayerProfile from './pages/PlayerProfile';
import Login from './pages/Login';

// Context
interface AuthContextType {
  user: User | null;
  login: (username: string, password?: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>(null!);

export const useAuth = () => useContext(AuthContext);

// --- COMPONENTS ---

const PlayerSearch = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Player[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchResults = async () => {
      if (query.length < 2) {
        setResults([]);
        return;
      }
      const res = await ExternalService.searchPlayers(query);
      setResults(res);
      setIsOpen(true);
    };

    const timeoutId = setTimeout(fetchResults, 300);
    return () => clearTimeout(timeoutId);
  }, [query]);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  const handleSelect = (playerId: string) => {
    setIsOpen(false);
    setQuery('');
    navigate(`/player/${playerId}`);
  };

  return (
    <div className="relative max-w-md w-full mx-4 hidden md:block" ref={wrapperRef}>
       <div className="relative">
         <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
           <Search size={16} className="text-gray-400" />
         </div>
         <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border-none rounded-full leading-5 bg-[#2A2A28] text-gray-200 placeholder-gray-500 focus:outline-none focus:bg-white focus:text-gray-900 focus:ring-2 focus:ring-[#FCD116] transition-all duration-300 sm:text-sm"
            placeholder="Find a player..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.length >= 2 && setIsOpen(true)}
         />
       </div>
       
       {isOpen && results.length > 0 && (
         <div className="absolute mt-2 w-full bg-white rounded-lg shadow-xl py-1 z-50 overflow-hidden border border-gray-100">
            {results.map(player => (
               <button 
                  key={player.id} 
                  onClick={() => handleSelect(player.id)}
                  className="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center gap-3 transition-colors border-b border-gray-50 last:border-0"
               >
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600">
                    {player.number}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-gray-900">{player.fullName}</div>
                    <div className="text-xs text-gray-500">{player.teamId.replace('team_', 'Team ')}</div>
                  </div>
               </button>
            ))}
         </div>
       )}
    </div>
  );
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path ? "text-[#FCD116] font-bold border-b-2 border-[#FCD116]" : "text-white hover:text-[#FCD116] transition-colors";

  return (
    <nav className="bg-[#1D1D1B] border-b-4 border-[#E30613] sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center gap-3 group">
              {/* Logo simulation */}
              <div className="relative w-10 h-10 flex items-center justify-center">
                <div className="absolute inset-0 bg-[#E30613] rounded-lg rotate-3 group-hover:rotate-6 transition-transform"></div>
                <div className="absolute inset-0 bg-[#FCD116] rounded-lg -rotate-3 group-hover:-rotate-6 transition-transform opacity-80"></div>
                <div className="relative z-10 font-black text-[#1D1D1B] text-lg">BE</div>
              </div>
              <span className="font-bold text-white tracking-tight text-lg hidden lg:block">
                Youth<span className="text-[#E30613]">Tracker</span>
              </span>
            </Link>
          </div>

          <div className="flex-1 flex justify-center">
             <PlayerSearch />
          </div>
          
          {/* Desktop Menu */}
          <div className="hidden sm:flex sm:items-center sm:space-x-8">
            <Link to="/" className={isActive('/')}>COMPETITIONS</Link>
            {user && user.role === UserRole.REFEREE && (
              <Link to="/referee" className={isActive('/referee')}>REFEREE ZONE</Link>
            )}
            
            {user ? (
              <div className="flex items-center gap-4 ml-4 pl-4 border-l border-gray-700">
                <span className="text-sm text-gray-300 font-medium hidden lg:block">{user.name}</span>
                <span className="text-[10px] bg-gray-700 px-2 py-0.5 rounded text-white uppercase">{user.role}</span>
                <button onClick={logout} className="flex items-center gap-1 text-sm text-[#E30613] hover:text-white transition-colors uppercase font-bold tracking-wider">
                  <LogOut size={16} /> Logout
                </button>
              </div>
            ) : (
              <Link to="/login" className="px-5 py-2 bg-[#E30613] text-white text-sm font-bold uppercase tracking-wider rounded hover:bg-red-700 transition-all hover:scale-105 shadow-lg shadow-red-900/20">
                Official Login
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center sm:hidden">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-white hover:text-[#FCD116] p-2">
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="sm:hidden bg-[#1D1D1B] border-t border-gray-800">
          <div className="pt-2 pb-3 space-y-1 px-4">
             <Link to="/" onClick={() => setIsMenuOpen(false)} className="block py-3 text-base font-bold text-white border-b border-gray-800">COMPETITIONS</Link>
             {user && user.role === UserRole.REFEREE && (
               <Link to="/referee" onClick={() => setIsMenuOpen(false)} className="block py-3 text-base font-bold text-white border-b border-gray-800">REFEREE ZONE</Link>
             )}
             {user ? (
               <button onClick={() => { logout(); setIsMenuOpen(false); }} className="block w-full text-left py-3 text-base font-bold text-[#E30613]">
                 LOGOUT
               </button>
             ) : (
               <Link to="/login" onClick={() => setIsMenuOpen(false)} className="block py-3 text-base font-bold text-[#FCD116]">OFFICIAL LOGIN</Link>
             )}
          </div>
        </div>
      )}
    </nav>
  );
};

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: UserRole[] }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
};

// --- APP ---

const App = () => {
  const [user, setUser] = useState<User | null>(null);

  const login = async (username: string, password?: string) => {
    const foundUser = await InternalService.login(username, password);
    if (foundUser) {
      setUser(foundUser);
    } else {
       throw new Error("Invalid credentials");
    }
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <HashRouter>
        <div className="min-h-screen bg-[#F5F5F5] flex flex-col font-sans">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<PublicHome />} />
              <Route path="/match/:id" element={<MatchDetail />} />
              <Route path="/player/:id" element={<PlayerProfile />} />
              <Route path="/login" element={<Login />} />

              {/* Referee Routes */}
              <Route path="/referee" element={
                <ProtectedRoute allowedRoles={[UserRole.REFEREE]}>
                  <RefereeDashboard />
                </ProtectedRoute>
              } />
              <Route path="/referee/sheet/:matchId" element={
                <ProtectedRoute allowedRoles={[UserRole.REFEREE]}>
                  <MatchSheet />
                </ProtectedRoute>
              } />

              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
          
          <footer className="bg-[#1D1D1B] border-t-4 border-[#FCD116] mt-auto py-12">
             <div className="max-w-7xl mx-auto px-4 text-center">
               <div className="flex justify-center items-center gap-4 mb-6">
                 <div className="h-1 w-12 bg-[#E30613]"></div>
                 <h2 className="text-white font-bold text-xl tracking-widest uppercase">RBFA Youth Data</h2>
                 <div className="h-1 w-12 bg-[#E30613]"></div>
               </div>
               <p className="text-gray-500 text-sm">© 2024 Unofficial Demonstrator.</p>
             </div>
          </footer>
        </div>
      </HashRouter>
    </AuthContext.Provider>
  );
};

export default App;