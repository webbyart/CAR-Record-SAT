import React, { useState } from 'react';
import AdminDashboard from './components/AdminDashboard';
import GuardScanner from './components/GuardScanner';
import { UserRole } from './types';

// Mock Authentication for Demo
const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<{ role: UserRole } | null>(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === '1234') {
      setCurrentUser({ role: UserRole.ADMIN });
    } else if (pin === '0000') {
      setCurrentUser({ role: UserRole.GUARD });
    } else {
      setError('Invalid Access Code');
      setPin('');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setPin('');
    setError('');
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-50 to-teal-100 p-4">
        <div className="w-full max-w-sm bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-tr from-teal-400 to-cyan-300 rounded-2xl mx-auto mb-4 shadow-lg shadow-teal-200/50 flex items-center justify-center">
                 <span className="text-white text-2xl font-bold">V</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">VACS Elite</h1>
            <p className="text-slate-500 text-sm mt-1">Luxury Access Control System</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-xs uppercase text-slate-400 font-bold mb-2 ml-1">Access PIN</label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="w-full text-center text-3xl tracking-[1em] py-4 rounded-xl border-none bg-white shadow-inner focus:ring-2 focus:ring-teal-300 outline-none text-slate-700"
                placeholder="••••"
              />
            </div>
            
            {error && <p className="text-red-400 text-xs text-center font-medium">{error}</p>}

            <button
              type="submit"
              className="w-full bg-slate-800 text-white py-4 rounded-xl font-medium shadow-lg hover:bg-slate-900 transition transform active:scale-95"
            >
              Unlock System
            </button>
            
            <div className="text-center mt-4">
                <p className="text-[10px] text-slate-400">Demo PINS: Admin (1234) | Guard (0000)</p>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <>
      {currentUser.role === UserRole.ADMIN ? (
        <AdminDashboard onLogout={handleLogout} />
      ) : (
        <GuardScanner onLogout={handleLogout} />
      )}
    </>
  );
};

export default App;
