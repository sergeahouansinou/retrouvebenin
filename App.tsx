
import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { ItemCard } from './components/ItemCard';
import { ReportForm } from './components/ReportForm';
import { Item, ItemType, Category, User, Message, Notification } from './types';
import { parseSearchQuery } from './services/geminiService';
import { Search, Filter, MapPin, Phone, Calendar, X, Inbox, Send, User as UserIcon, Sparkles, Loader2, Shield, MessageCircle } from 'lucide-react';

// --- Mock Data Generators ---
const generateMockUser = (role: 'USER' | 'ADMIN' = 'USER'): User => ({
  id: role === 'ADMIN' ? 'admin_1' : 'user_1',
  name: role === 'ADMIN' ? 'Administrateur' : 'Koffi Mensah',
  email: 'koffi@example.com',
  role
});

const INITIAL_ITEMS: Item[] = [
  {
    id: '1',
    userId: 'user_2',
    type: ItemType.LOST,
    title: "Passeport Béninois - SOGLO A.",
    description: "Perdu mon passeport vert dans la zone de l'aéroport de Cotonou. Urgent pour voyage.",
    location: "Cotonou, Aéroport",
    date: "2023-10-27",
    category: Category.DOCUMENT,
    contactInfo: "97000000",
    images: ["https://picsum.photos/400/300?random=1"],
    status: 'OPEN',
    createdAt: Date.now(),
    reward: '20.000 FCFA'
  },
  {
    id: '2',
    userId: 'user_3',
    type: ItemType.FOUND,
    title: "Clés de voiture Toyota",
    description: "Trousseau avec porte-clés Tour Eiffel retrouvé sur un banc public.",
    location: "Cotonou, Étoile Rouge",
    date: "2023-10-26",
    category: Category.KEYS,
    contactInfo: "96000000",
    images: ["https://picsum.photos/400/300?random=2"],
    status: 'OPEN',
    createdAt: Date.now() - 100000,
  },
  {
    id: '3',
    userId: 'user_4',
    type: ItemType.LOST,
    title: "iPhone 12 Noir",
    description: "Oublié dans un taxi zemidjan. Coque rouge. Fond d'écran famille.",
    location: "Porto-Novo",
    date: "2023-10-24",
    category: Category.ELECTRONICS,
    contactInfo: "66000000",
    images: [],
    status: 'OPEN',
    createdAt: Date.now() - 200000,
    reward: '50.000 FCFA'
  },
  {
    id: '4',
    userId: 'user_5',
    type: ItemType.FOUND,
    title: "Carte d'Identité",
    description: "Au nom de DOSSOU Paul. Trouvée au marché.",
    location: "Parakou, Marché Arzeke",
    date: "2023-10-20",
    category: Category.DOCUMENT,
    contactInfo: "95000000",
    images: ["https://picsum.photos/400/300?random=4"],
    status: 'OPEN',
    createdAt: Date.now() - 500000,
  }
];

// --- Main Component ---
const App: React.FC = () => {
  // State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<'home' | 'report-lost' | 'report-found' | 'admin'>('home');
  const [items, setItems] = useState<Item[]>(INITIAL_ITEMS);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [isSmartSearching, setIsSmartSearching] = useState(false);
  const [activeFilters, setActiveFilters] = useState({
    type: 'ALL' as 'ALL' | ItemType,
    category: '' as string,
    location: '' as string
  });

  // --- Auth Simulation ---
  const handleLogin = () => {
    // Simulates a login action
    const user = generateMockUser();
    setCurrentUser(user);
    // Add a welcome notification
    setNotifications(prev => [{
      id: Date.now().toString(),
      userId: user.id,
      type: 'SYSTEM',
      title: 'Bienvenue !',
      message: 'Heureux de vous revoir sur RetrouveBénin.',
      read: false,
      timestamp: Date.now()
    }, ...prev]);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('home');
    setSelectedItem(null);
  };

  // --- Smart Search Logic ---
  const handleSmartSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSmartSearching(true);
    const result = await parseSearchQuery(searchQuery);
    setIsSmartSearching(false);

    if (result) {
      setActiveFilters(prev => ({
        ...prev,
        category: result.category || prev.category,
        location: result.location || prev.location,
        type: (result.type as any) || prev.type
      }));
    }
  };

  // --- Item Management ---
  const handleAddItem = (newItemData: Omit<Item, 'id' | 'createdAt' | 'status'>) => {
    const newItem: Item = {
      ...newItemData,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: Date.now(),
      status: 'OPEN'
    };
    setItems([newItem, ...items]);
    setView('home');
    
    // Simulate Matching Notification
    const matches = items.filter(i => 
        i.type !== newItem.type && 
        i.category === newItem.category &&
        i.location.toLowerCase().includes(newItem.location.split(',')[0].toLowerCase())
    );

    if (matches.length > 0 && currentUser) {
        setNotifications(prev => [{
            id: Date.now().toString(),
            userId: currentUser.id,
            type: 'MATCH',
            title: 'Correspondance trouvée !',
            message: `Nous avons trouvé ${matches.length} objet(s) similaire(s) à votre annonce.`,
            read: false,
            timestamp: Date.now()
        }, ...prev]);
    }
  };

  // --- Chat System ---
  const handleSendMessage = () => {
    if (!newMessage.trim() || !currentUser || !selectedItem) return;
    
    const msg: Message = {
      id: Date.now().toString(),
      itemId: selectedItem.id,
      senderId: currentUser.id,
      receiverId: selectedItem.userId,
      content: newMessage,
      timestamp: Date.now()
    };

    setChatMessages([...chatMessages, msg]);
    setNewMessage('');
    
    // Simulate reply
    setTimeout(() => {
        const reply: Message = {
            id: (Date.now() + 1).toString(),
            itemId: selectedItem.id,
            senderId: selectedItem.userId,
            receiverId: currentUser.id,
            content: "Bonjour ! Merci pour votre message. Est-ce que l'objet est toujours disponible ?",
            timestamp: Date.now()
        };
        setChatMessages(prev => [...prev, reply]);
    }, 2000);
  };

  // --- Filtering Logic ---
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesQuery = searchQuery === '' || 
                           item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           item.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesType = activeFilters.type === 'ALL' || item.type === activeFilters.type;
      const matchesCategory = activeFilters.category === '' || item.category === activeFilters.category;
      const matchesLocation = activeFilters.location === '' || item.location.toLowerCase().includes(activeFilters.location.toLowerCase());

      return matchesQuery && matchesType && matchesCategory && matchesLocation;
    });
  }, [items, searchQuery, activeFilters]);


  // --- Sub-Components (Inline for simplicity within this structure) ---
  
  // Chat Drawer
  const ChatDrawer = () => {
    if (!isChatOpen || !selectedItem || !currentUser) return null;

    return (
      <div className="fixed inset-y-0 right-0 w-full sm:w-96 bg-white shadow-2xl z-[70] flex flex-col transform transition-transform border-l border-gray-200">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-emerald-600 text-white">
           <div>
             <h3 className="font-bold text-sm">Discussion</h3>
             <p className="text-xs opacity-80 truncate w-64">{selectedItem.title}</p>
           </div>
           <button onClick={() => setIsChatOpen(false)} className="p-1 hover:bg-white/20 rounded-full">
             <X className="w-5 h-5" />
           </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {chatMessages.length === 0 && (
                <div className="text-center text-gray-400 mt-10 text-sm">
                    Commencez la discussion avec le propriétaire.
                </div>
            )}
            {chatMessages.map(msg => {
                const isMe = msg.senderId === currentUser.id;
                return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${isMe ? 'bg-emerald-600 text-white rounded-tr-none' : 'bg-white border border-gray-200 text-gray-700 rounded-tl-none'}`}>
                            {msg.content}
                        </div>
                    </div>
                );
            })}
        </div>

        <div className="p-3 border-t border-gray-100 bg-white">
            <div className="flex items-center gap-2">
                <input 
                  type="text" 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Écrivez votre message..."
                  className="flex-1 px-4 py-2 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                />
                <button onClick={handleSendMessage} className="p-2 bg-emerald-600 text-white rounded-full hover:bg-emerald-700 transition-colors">
                    <Send className="w-5 h-5" />
                </button>
            </div>
        </div>
      </div>
    );
  };

  // Detail Modal
  const ItemDetailModal = () => {
    if (!selectedItem) return null;
    const isLost = selectedItem.type === ItemType.LOST;

    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="bg-white rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
          
          <div className="grid grid-cols-1 md:grid-cols-2 h-full overflow-hidden">
             {/* Image Side */}
             <div className="relative bg-gray-900 h-64 md:h-full">
                {selectedItem.images.length > 0 ? (
                    <img src={selectedItem.images[0]} alt={selectedItem.title} className="w-full h-full object-cover opacity-90" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/20">
                        <Inbox className="w-24 h-24" />
                    </div>
                )}
                <button 
                    onClick={() => setSelectedItem(null)}
                    className="absolute top-4 left-4 bg-black/20 hover:bg-black/40 text-white p-2 rounded-full backdrop-blur-sm md:hidden"
                >
                    <X className="w-6 h-6" />
                </button>
             </div>

             {/* Info Side */}
             <div className="p-6 md:p-8 overflow-y-auto flex flex-col h-full">
                <div className="flex justify-between items-start mb-6">
                    <div>
                         <div className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold uppercase tracking-wide mb-2 ${isLost ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                             {isLost ? 'Perdu' : 'Trouvé'}
                         </div>
                         <h2 className="text-2xl font-bold text-gray-900 leading-tight">{selectedItem.title}</h2>
                    </div>
                    <button 
                        onClick={() => setSelectedItem(null)}
                        className="hidden md:block text-gray-400 hover:text-gray-600 p-1 bg-gray-100 rounded-full"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="space-y-6 flex-1">
                    <div>
                        <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-2">Description</h3>
                        <p className="text-gray-600 text-sm leading-relaxed">{selectedItem.description}</p>
                    </div>

                    {isLost && selectedItem.reward && (
                        <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex items-center">
                            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 mr-3 shrink-0">
                                <Sparkles className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-amber-800 uppercase">Récompense promise</p>
                                <p className="text-lg font-bold text-amber-600">{selectedItem.reward}</p>
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 bg-gray-50 rounded-lg">
                             <div className="flex items-center text-gray-400 mb-1">
                                <MapPin className="w-4 h-4 mr-1" />
                                <span className="text-xs font-medium uppercase">Lieu</span>
                             </div>
                             <p className="text-sm font-semibold text-gray-900 truncate" title={selectedItem.location}>{selectedItem.location}</p>
                        </div>
                        <div className="p-3 bg-gray-50 rounded-lg">
                             <div className="flex items-center text-gray-400 mb-1">
                                <Calendar className="w-4 h-4 mr-1" />
                                <span className="text-xs font-medium uppercase">Date</span>
                             </div>
                             <p className="text-sm font-semibold text-gray-900">{selectedItem.date}</p>
                        </div>
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t border-gray-100 space-y-3">
                    {currentUser ? (
                        <>
                            <button 
                                onClick={() => { setIsChatOpen(true); }}
                                className="w-full bg-emerald-600 text-white rounded-xl py-3.5 font-bold text-sm hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200 flex items-center justify-center"
                            >
                                <MessageCircle className="w-5 h-5 mr-2" />
                                Discuter avec {isLost ? 'le propriétaire' : 'le trouveur'}
                            </button>
                            <p className="text-center text-xs text-gray-400 mt-2">
                                Contact direct: <span className="font-medium text-gray-600">{selectedItem.contactInfo}</span>
                            </p>
                        </>
                    ) : (
                         <button 
                            onClick={handleLogin}
                            className="w-full bg-gray-900 text-white rounded-xl py-3.5 font-bold text-sm hover:bg-gray-800 transition-colors flex items-center justify-center"
                        >
                            <UserIcon className="w-5 h-5 mr-2" />
                            Connectez-vous pour contacter
                        </button>
                    )}
                </div>
             </div>
          </div>
        </div>
      </div>
    );
  };

  // --- Main Render ---
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-gray-900">
      <Header 
        user={currentUser} 
        notifications={notifications}
        onLogin={handleLogin}
        onLogout={handleLogout}
        currentView={view} 
        setCurrentView={setView} 
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {view === 'home' && (
          <>
            {/* Hero / Welcome Area */}
            <div className="relative mb-10 rounded-3xl overflow-hidden shadow-2xl">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-900 to-teal-800"></div>
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                
                <div className="relative px-8 py-16 md:py-20 text-center md:text-left max-w-4xl mx-auto md:mx-0">
                    <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 leading-tight">
                        Retrouvons <span className="text-amber-400">ensemble</span><br/>
                        ce qui compte.
                    </h1>
                    <p className="text-lg text-emerald-100 mb-8 max-w-xl leading-relaxed">
                        La première plateforme communautaire béninoise qui connecte ceux qui ont perdu avec ceux qui ont trouvé. Simple, rapide, solidaire.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                        <button 
                            onClick={() => setView('report-lost')}
                            className="px-8 py-4 bg-rose-600 text-white rounded-xl font-bold shadow-lg shadow-rose-900/30 hover:bg-rose-500 hover:scale-105 transition-all"
                        >
                            J'ai perdu un objet
                        </button>
                        <button 
                            onClick={() => setView('report-found')}
                            className="px-8 py-4 bg-emerald-500 text-white rounded-xl font-bold shadow-lg shadow-emerald-900/30 hover:bg-emerald-400 hover:scale-105 transition-all"
                        >
                            J'ai trouvé un objet
                        </button>
                    </div>
                </div>
            </div>

            {/* Smart Search Bar */}
            <div className="max-w-4xl mx-auto -mt-8 mb-12 relative z-20">
                <form onSubmit={handleSmartSearch} className="bg-white p-2 rounded-2xl shadow-xl border border-gray-100 flex flex-col md:flex-row items-center gap-2">
                    <div className="flex-grow w-full relative">
                        <Search className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 ${isSmartSearching ? 'text-emerald-500 animate-pulse' : 'text-gray-400'}`} />
                        <input 
                            type="text" 
                            placeholder="Ex: J'ai perdu mon portefeuille rouge à Cotonou hier..."
                            className="w-full pl-12 pr-4 py-3 rounded-xl focus:outline-none text-gray-700 placeholder-gray-400 bg-transparent"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <button 
                        type="submit"
                        disabled={isSmartSearching}
                        className="w-full md:w-auto px-8 py-3 bg-gray-900 text-white font-semibold rounded-xl hover:bg-gray-800 transition-colors flex items-center justify-center"
                    >
                        {isSmartSearching ? <Loader2 className="w-5 h-5 animate-spin" /> : "Recherche IA"}
                    </button>
                </form>
                
                {/* Quick Filters */}
                <div className="flex gap-2 mt-4 overflow-x-auto pb-2 px-1 justify-center md:justify-start no-scrollbar">
                   {['ALL', 'LOST', 'FOUND'].map(type => (
                       <button
                          key={type}
                          onClick={() => setActiveFilters({...activeFilters, type: type as any})}
                          className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide whitespace-nowrap transition-colors ${activeFilters.type === type ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'}`}
                       >
                          {type === 'ALL' ? 'Tout voir' : type === 'LOST' ? 'Objets Perdus' : 'Objets Trouvés'}
                       </button>
                   ))}
                   <select 
                      className="px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide bg-white text-gray-500 border border-gray-200 hover:bg-gray-50 focus:outline-none"
                      value={activeFilters.category}
                      onChange={(e) => setActiveFilters({...activeFilters, category: e.target.value})}
                   >
                       <option value="">Catégorie</option>
                       {Object.values(Category).map(c => <option key={c} value={c}>{c}</option>)}
                   </select>
                </div>
            </div>

            {/* Grid */}
            <div className="mb-8 flex items-end justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Annonces récentes</h2>
                <span className="text-sm text-gray-500 font-medium">{filteredItems.length} résultats</span>
            </div>

            {filteredItems.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredItems.map((item) => (
                  <ItemCard 
                    key={item.id} 
                    item={item} 
                    onClick={setSelectedItem} 
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-gray-200">
                <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                   <Search className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Aucun résultat trouvé</h3>
                <p className="text-gray-500 max-w-md mx-auto">Essayez de reformuler votre recherche ou changez les filtres.</p>
                <button 
                    onClick={() => { setSearchQuery(''); setActiveFilters({ type: 'ALL', category: '', location: '' }); }}
                    className="mt-6 text-emerald-600 font-semibold hover:text-emerald-700"
                >
                    Effacer les filtres
                </button>
              </div>
            )}
          </>
        )}

        {/* Admin View */}
        {view === 'admin' && currentUser?.role === 'ADMIN' && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                    <h2 className="text-xl font-bold flex items-center">
                        <Shield className="w-5 h-5 mr-2 text-indigo-600" />
                        Administration
                    </h2>
                    <button onClick={() => setView('home')} className="text-sm text-gray-500 hover:text-gray-900">Retour au site</button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-gray-500 uppercase font-medium">
                            <tr>
                                <th className="px-6 py-3">Titre</th>
                                <th className="px-6 py-3">Utilisateur</th>
                                <th className="px-6 py-3">Statut</th>
                                <th className="px-6 py-3">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map(item => (
                                <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900">{item.title}</td>
                                    <td className="px-6 py-4 text-gray-500">{item.userId}</td>
                                    <td className="px-6 py-4">
                                        <span className="px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold">{item.status}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <button className="text-red-600 hover:text-red-800 font-medium text-xs">Supprimer</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        )}

        {/* Report Forms */}
        {view === 'report-lost' && (
          <ReportForm 
            type={ItemType.LOST} 
            userId={currentUser?.id || 'guest'}
            onSubmit={handleAddItem} 
            onCancel={() => setView('home')} 
          />
        )}

        {view === 'report-found' && (
          <ReportForm 
            type={ItemType.FOUND} 
            userId={currentUser?.id || 'guest'}
            onSubmit={handleAddItem} 
            onCancel={() => setView('home')} 
          />
        )}
      </main>

      {selectedItem && <ItemDetailModal />}
      <ChatDrawer />
      
    </div>
  );
};

export default App;
