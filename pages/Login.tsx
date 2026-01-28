import React, { useState } from 'react';
import { useAuth } from '../App';
import { useNavigate } from 'react-router-dom';
import { Shield, UserCircle, Lock, Users } from 'lucide-react';

const Login = () => {
  const [activeTab, setActiveTab] = useState<'referee' | 'fan'>('referee');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await login(username, password);
      // Determine redirect based on context (handled in App or here)
      if (activeTab === 'referee') {
        navigate('/referee');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError('Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Preset demo credentials
  const fillDemo = () => {
    if (activeTab === 'referee') {
      setUsername('referee');
      setPassword('pass123');
    } else {
      setUsername('fan');
      setPassword('goal');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-1/2 bg-[#1D1D1B] skew-y-3 transform -translate-y-12 z-0"></div>
      
      <div className="relative z-10 w-full max-w-md">
        {/* Tab Switcher */}
        <div className="flex bg-white/10 backdrop-blur-md rounded-t-2xl p-1 gap-1">
          <button 
            onClick={() => { setActiveTab('referee'); setError(''); setUsername(''); setPassword(''); }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'referee' ? 'bg-[#E30613] text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
          >
            <Shield size={18} /> Referee Portal
          </button>
          <button 
            onClick={() => { setActiveTab('fan'); setError(''); setUsername(''); setPassword(''); }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'fan' ? 'bg-[#FCD116] text-[#1D1D1B] shadow-lg' : 'text-gray-400 hover:text-white'}`}
          >
            <Users size={18} /> Fan Zone
          </button>
        </div>

        <div className="bg-white rounded-b-2xl shadow-2xl p-8 border-t border-gray-100">
           {/* Header */}
           <div className="text-center mb-8">
             <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-white font-bold text-2xl mx-auto mb-4 shadow-lg ${activeTab === 'referee' ? 'bg-[#1D1D1B]' : 'bg-[#FCD116] text-[#1D1D1B]'}`}>
                BE
             </div>
             <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">
               {activeTab === 'referee' ? 'Official Log In' : 'Fan Community'}
             </h2>
             <p className="text-gray-500 text-sm mt-2">
               {activeTab === 'referee' ? 'Secure access for match officials only.' : 'Sign in to track your favorite players.'}
             </p>
           </div>

           <form onSubmit={handleSubmit} className="space-y-5">
             <div>
               <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                  {activeTab === 'referee' ? 'Official ID' : 'Username / Email'}
               </label>
               <div className="relative">
                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                   <UserCircle size={18} className="text-gray-400" />
                 </div>
                 <input 
                   type="text" 
                   className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-[#E30613] focus:border-[#E30613] outline-none transition-all font-medium"
                   placeholder={activeTab === 'referee' ? "referee" : "fan"}
                   value={username}
                   onChange={(e) => setUsername(e.target.value)}
                   required
                 />
               </div>
             </div>

             <div>
               <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Password</label>
               <div className="relative">
                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                   <Lock size={18} className="text-gray-400" />
                 </div>
                 <input 
                   type="password" 
                   className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-[#E30613] focus:border-[#E30613] outline-none transition-all font-medium"
                   placeholder="••••••••"
                   value={password}
                   onChange={(e) => setPassword(e.target.value)}
                   required
                 />
               </div>
             </div>

             {error && (
               <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg font-medium text-center border border-red-100 animate-fade-in">
                 {error}
               </div>
             )}

             <button 
               type="submit" 
               disabled={loading}
               className={`w-full py-4 rounded-xl font-bold text-white shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 ${activeTab === 'referee' ? 'bg-[#E30613] hover:bg-red-700' : 'bg-[#1D1D1B] hover:bg-black'}`}
             >
               {loading ? 'Verifying...' : 'Sign In'}
             </button>
           </form>

           <div className="mt-6 text-center">
             <button onClick={fillDemo} className="text-xs text-gray-400 hover:text-gray-600 underline">
               Autofill Demo Credentials
             </button>
           </div>
        </div>

        {activeTab === 'referee' && (
           <div className="mt-8 text-center text-gray-400 text-xs max-w-xs mx-auto">
             <Shield size={16} className="mx-auto mb-2 opacity-50"/>
             Restricted Area. Unauthorized access to the Referee Portal is monitored and reported to the RBFA.
           </div>
        )}
      </div>
    </div>
  );
};

export default Login;