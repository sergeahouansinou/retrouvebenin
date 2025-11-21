
import React from 'react';
import { Menu, MapPin, Bell, User as UserIcon, LogIn, Shield } from 'lucide-react';
import { User, Notification } from '../types';

interface HeaderProps {
  user: User | null;
  notifications: Notification[];
  onLogin: () => void;
  onLogout: () => void;
  currentView: string;
  setCurrentView: (view: any) => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  user, 
  notifications, 
  onLogin, 
  onLogout, 
  currentView, 
  setCurrentView 
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [showNotifs, setShowNotifs] = React.useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <div 
            className="flex-shrink-0 flex items-center cursor-pointer group"
            onClick={() => setCurrentView('home')}
          >
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center mr-2 shadow-emerald-200 shadow-lg group-hover:scale-105 transition-transform">
              <MapPin className="text-white w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-xl text-gray-900 leading-none">Retrouve<span className="text-emerald-600">Bénin</span></span>
              <span className="text-[10px] text-gray-400 font-medium tracking-wider uppercase">Communauté Solidaire</span>
            </div>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-6">
            <button 
              onClick={() => setCurrentView('home')}
              className={`px-3 py-2 text-sm font-medium transition-colors ${currentView === 'home' ? 'text-emerald-600' : 'text-gray-500 hover:text-gray-900'}`}
            >
              Annonces
            </button>
            <button 
              onClick={() => setCurrentView('report-lost')}
              className={`px-3 py-2 text-sm font-medium transition-colors ${currentView === 'report-lost' ? 'text-rose-600' : 'text-gray-500 hover:text-rose-600'}`}
            >
              J'ai perdu
            </button>
            <button 
              onClick={() => setCurrentView('report-found')}
              className={`px-3 py-2 text-sm font-medium transition-colors ${currentView === 'report-found' ? 'text-emerald-600' : 'text-gray-500 hover:text-emerald-600'}`}
            >
              J'ai trouvé
            </button>

            <div className="h-6 w-px bg-gray-200 mx-2"></div>

            {/* Actions */}
            {user ? (
              <div className="flex items-center space-x-4">
                {/* Notifications */}
                <div className="relative">
                  <button 
                    onClick={() => setShowNotifs(!showNotifs)}
                    className="p-2 text-gray-400 hover:text-emerald-600 transition-colors relative"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white"></span>
                    )}
                  </button>
                  
                  {showNotifs && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50">
                      <div className="px-4 py-2 border-b border-gray-50">
                        <h3 className="text-sm font-semibold text-gray-900">Notifications</h3>
                      </div>
                      {notifications.length === 0 ? (
                        <div className="px-4 py-6 text-center text-sm text-gray-500">Aucune notification</div>
                      ) : (
                        <div className="max-h-64 overflow-y-auto">
                          {notifications.map(n => (
                            <div key={n.id} className={`px-4 py-3 hover:bg-gray-50 cursor-pointer ${!n.read ? 'bg-emerald-50/50' : ''}`}>
                              <p className="text-sm font-medium text-gray-800">{n.title}</p>
                              <p className="text-xs text-gray-500 mt-1">{n.message}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Profile Dropdown Trigger (Simplified) */}
                <div className="flex items-center space-x-2 cursor-pointer hover:opacity-80" onClick={onLogout}>
                  <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 font-bold text-sm border border-amber-200">
                    {user.name.charAt(0)}
                  </div>
                  <span className="text-sm font-medium text-gray-700 hidden lg:block">{user.name}</span>
                </div>
                
                {user.role === 'ADMIN' && (
                   <button onClick={() => setCurrentView('admin')} className="p-2 text-gray-400 hover:text-indigo-600" title="Administration">
                     <Shield className="w-5 h-5" />
                   </button>
                )}
              </div>
            ) : (
              <button 
                onClick={onLogin}
                className="flex items-center px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 transition-colors shadow-sm"
              >
                <LogIn className="w-4 h-4 mr-2" />
                Connexion
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-4">
            {user && (
               <div className="relative">
                  <Bell className="w-6 h-6 text-gray-600" />
                  {unreadCount > 0 && (
                      <span className="absolute top-0 right-0 w-2 h-2 bg-rose-500 rounded-full"></span>
                  )}
               </div>
            )}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-500 hover:text-gray-700 focus:outline-none"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg absolute w-full z-40">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {user ? (
               <div className="px-3 py-3 mb-2 bg-gray-50 rounded-lg flex items-center">
                  <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 font-bold mr-3">
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{user.name}</p>
                    <button onClick={onLogout} className="text-xs text-red-600 font-medium">Déconnexion</button>
                  </div>
               </div>
            ) : (
               <button 
                onClick={() => { onLogin(); setIsMobileMenuOpen(false); }}
                className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-gray-900 bg-gray-50 mb-2"
              >
                Se connecter
              </button>
            )}
            <button 
              onClick={() => { setCurrentView('home'); setIsMobileMenuOpen(false); }}
              className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50"
            >
              Toutes les annonces
            </button>
            <button 
              onClick={() => { setCurrentView('report-lost'); setIsMobileMenuOpen(false); }}
              className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-rose-600 hover:bg-rose-50"
            >
              Déclarer une perte
            </button>
            <button 
              onClick={() => { setCurrentView('report-found'); setIsMobileMenuOpen(false); }}
              className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-emerald-600 hover:bg-emerald-50"
            >
              Déclarer une trouvaille
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
