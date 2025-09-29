
import React from 'react';
import { ShieldCheckIcon, ArrowLeftOnRectangleIcon } from './icons';
import { useAuth } from '../hooks/useAuth';

const roleColors: Record<string, string> = {
    'Administrator': 'bg-red-500/30 text-red-300',
    'Analyst': 'bg-cyan-500/30 text-cyan-300',
    'Observer': 'bg-gray-500/30 text-gray-300',
}

const Header: React.FC = () => {
  const { currentUser, logout } = useAuth();
  return (
    <header className="mb-8 flex justify-between items-start">
      <div className="flex items-center space-x-3">
        <ShieldCheckIcon className="h-10 w-10 text-cyan-400" />
        <div>
          <h1 className="text-3xl font-bold text-white">Security Command Center</h1>
          <p className="text-gray-400">AI-Powered Incident Correlation & Response</p>
        </div>
      </div>
       {currentUser && (
        <div className="flex items-center gap-4">
          <div className="text-right">
              <p className="font-semibold text-white">{currentUser.username}</p>
              <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${roleColors[currentUser.role]}`}>{currentUser.role}</span>
          </div>
          <button 
            onClick={logout}
            className="flex items-center gap-2 text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded-lg transition-colors"
            aria-label="Logout"
          >
            <ArrowLeftOnRectangleIcon className="h-5 w-5" />
          </button>
        </div>
      )}
    </header>
  );
};

export default Header;
