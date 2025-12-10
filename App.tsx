import React, { useState, useEffect } from 'react';
import { MarketEstablishment, MarketType, ContactStatus, DataSource } from './types';
import { searchMarkets, getNeighborhoods } from './services/geminiService';
import { getStates, getCitiesByState, IbgeState, IbgeCity } from './services/locationService';
import { Dashboard } from './components/Dashboard';
import { MarketTable } from './components/MarketTable';
import { 
  LayoutDashboard, 
  Search, 
  Database, 
  Settings, 
  Download, 
  Menu, 
  X, 
  Loader2,
  MapPin,
  RefreshCw,
  LogOut,
  Map,
  Trash2,
  AlertTriangle,
  CheckCircle,
  Info,
  Lock,
  User,
  AlertCircle,
  Contact
} from 'lucide-react';

// --- COMPONENTS: UI ELEMENTS ---

// Toast Notification Component
const Toast = ({ message, type, onClose }: { message: string, type: 'success' | 'error' | 'info', onClose: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColors = {
    success: 'bg-green-600',
    error: 'bg-red-600',
    info: 'bg-blue-600'
  };

  return (
    <div className={`fixed bottom-4 right-4 ${bgColors[type]} text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 z-50 animate-in slide-in-from-bottom-5 duration-300`}>
      {type === 'success' && <CheckCircle size={20} />}
      {type === 'error' && <AlertTriangle size={20} />}
      {type === 'info' && <Info size={20} />}
      <span className="font-medium">{message}</span>
    </div>
  );
};

// Modal Component
const Modal = ({ isOpen, title, children, onClose, onConfirm, confirmText = "Confirmar", confirmColor = "bg-blue-600" }: any) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden z-10 animate-in zoom-in-95 duration-200">
        <div className="p-6">
          <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
          <div className="text-slate-600">{children}</div>
        </div>
        <div className="bg-slate-50 px-6 py-4 flex justify-end gap-3 border-t border-slate-100">
          <button onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg font-medium transition-colors">
            Cancelar
          </button>
          <button onClick={onConfirm} className={`px-4 py-2 text-white rounded-lg font-bold shadow-sm transition-transform active:scale-95 ${confirmColor}`}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP COMPONENT ---

const App: React.FC = () => {
  // Persistence: Load from localStorage on init
  const [establishments, setEstablishments] = useState<MarketEstablishment[]>(() => {
    const saved = localStorage.getItem('mercadopro_data');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'search' | 'data'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 768);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isLoading, setIsLoading] = useState(false);
  const [isLogged, setIsLogged] = useState(false);

  // UI States
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' | 'info' } | null>(null);
  const [modalConfig, setModalConfig] = useState<{ isOpen: boolean, title: string, content: React.ReactNode, action: () => void, confirmText?: string, color?: string }>({
    isOpen: false, title: '', content: null, action: () => {}
  });

  // Search States
  const [searchUf, setSearchUf] = useState('');
  const [searchCity, setSearchCity] = useState('');
  const [searchNeighborhood, setSearchNeighborhood] = useState('');
  const [searchType, setSearchType] = useState<MarketType | ''>('');

  // Location Data States
  const [statesList, setStatesList] = useState<IbgeState[]>([]);
  const [citiesList, setCitiesList] = useState<IbgeCity[]>([]);
  const [neighborhoodsList, setNeighborhoodsList] = useState<string[]>([]);
  const [isLoadingCities, setIsLoadingCities] = useState(false);
  const [isLoadingNeighborhoods, setIsLoadingNeighborhoods] = useState(false);

  // Auth States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Persistence: Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem('mercadopro_data', JSON.stringify(establishments));
  }, [establishments]);

  // Init - Get States
  useEffect(() => {
    const fetchStates = async () => {
      const states = await getStates();
      setStatesList(states);
    };
    fetchStates();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) setIsSidebarOpen(false);
      else setIsSidebarOpen(true);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Handlers
  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
  };

  const handleStateChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const uf = e.target.value;
    setSearchUf(uf);
    setSearchCity('');
    setSearchNeighborhood('');
    setCitiesList([]);
    setNeighborhoodsList([]);
    if (uf) {
      setIsLoadingCities(true);
      const cities = await getCitiesByState(uf);
      setCitiesList(cities);
      setIsLoadingCities(false);
    }
  };

  const handleCityChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const city = e.target.value;
    setSearchCity(city);
    setSearchNeighborhood('');
    setNeighborhoodsList([]);
    if (city && searchUf) {
      setIsLoadingNeighborhoods(true);
      const neighborhoods = await getNeighborhoods(city, searchUf);
      setNeighborhoodsList(neighborhoods);
      setIsLoadingNeighborhoods(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!process.env.API_KEY) {
      showToast("Erro: Chave de API não configurada.", "error");
      return;
    }

    setIsLoading(true);
    try {
      const results = await searchMarkets(searchUf, searchCity, searchNeighborhood, searchType);
      
      if (results.length === 0) {
        showToast("Nenhum estabelecimento encontrado com esses filtros.", "info");
      } else {
        setEstablishments(prev => {
          // Avoid duplicates based on name + address roughly
          const newItems = results.filter(r => !prev.some(p => p.name === r.name));
          const count = newItems.length;
          if (count > 0) showToast(`${count} novos estabelecimentos encontrados!`, "success");
          else showToast("Dados atualizados, mas sem novos registros.", "info");
          return [...newItems, ...prev];
        });
        setActiveTab('data');
      }
    } catch (error) {
      console.error(error);
      showToast("Falha ao buscar dados. Tente novamente.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  // --- DELETE ACTIONS WITH MODAL ---

  const triggerDeleteAll = () => {
    setModalConfig({
      isOpen: true,
      title: 'Limpar Base de Dados',
      content: (
        <div className="space-y-3">
          <div className="bg-red-50 text-red-800 p-3 rounded-lg flex items-start gap-3 text-sm">
            <AlertTriangle className="shrink-0 mt-0.5" size={16} />
            <p>Esta ação irá apagar <strong>TODOS</strong> os {establishments.length} estabelecimentos cadastrados e não poderá ser desfeita.</p>
          </div>
          <p className="text-sm">Tem certeza que deseja recomeçar do zero?</p>
        </div>
      ),
      confirmText: 'Sim, Apagar Tudo',
      color: 'bg-red-600 hover:bg-red-700',
      action: () => {
        setEstablishments([]);
        setModalConfig(prev => ({ ...prev, isOpen: false }));
        showToast("Base de dados limpa com sucesso.", "success");
      }
    });
  };

  const triggerDeleteOne = (id: string) => {
    const item = establishments.find(e => e.id === id);
    setModalConfig({
      isOpen: true,
      title: 'Remover Estabelecimento',
      content: <p>Deseja remover <strong>{item?.name}</strong> da sua lista de prospecção?</p>,
      confirmText: 'Remover',
      color: 'bg-red-600 hover:bg-red-700',
      action: () => {
        setEstablishments(prev => prev.filter(item => item.id !== id));
        setModalConfig(prev => ({ ...prev, isOpen: false }));
        showToast("Estabelecimento removido.", "success");
      }
    });
  };

  const updateStatus = (id: string, newStatus: ContactStatus) => {
    setEstablishments(prev => prev.map(item => 
      item.id === id ? { ...item, status: newStatus } : item
    ));
    // Optional: show toast only for important status changes
    if (newStatus === ContactStatus.CLIENTE) {
      showToast("Parabéns! Novo cliente registrado.", "success");
    }
  };

  const handleExportCSV = () => {
    if (establishments.length === 0) {
      showToast("Não há dados para exportar.", "info");
      return;
    }
    const headers = ['ID,Nome,Tipo,Endereco,Cidade,Estado,Telefone,Status,Fonte'];
    const rows = establishments.map(e => 
      `"${e.id}","${e.name}","${e.type}","${e.address}","${e.city}","${e.state}","${e.phone}","${e.status}","${e.source}"`
    );
    // Add BOM for Excel compatibility with special characters
    const csvContent = "\uFEFF" + headers.concat(rows).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `mercados_brasil_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("CSV baixado com sucesso!", "success");
  };

  const handleExportVCard = () => {
    if (establishments.length === 0) {
      showToast("Não há dados para exportar.", "info");
      return;
    }

    let vcardContent = "";
    
    establishments.forEach(item => {
      // Basic VCard 3.0 Structure
      vcardContent += "BEGIN:VCARD\n";
      vcardContent += "VERSION:3.0\n";
      vcardContent += `FN:${item.name}\n`; // Full Name
      vcardContent += `ORG:${item.name}\n`; // Company Name
      
      // Phone
      const phone = item.whatsapp || item.phone;
      if (phone) {
        // Simple clean up to ensure numbers work
        const cleanPhone = phone.replace(/[^0-9+]/g, '');
        vcardContent += `TEL;TYPE=WORK,VOICE:${cleanPhone}\n`;
      }
      
      // Address
      vcardContent += `ADR;TYPE=WORK:;;${item.address};${item.city};${item.state};;Brasil\n`;
      
      // Note (Type + Status)
      vcardContent += `NOTE:Tipo: ${item.type} | Status: ${item.status}\n`;
      
      vcardContent += "END:VCARD\n";
    });

    const blob = new Blob([vcardContent], { type: 'text/vcard;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `contatos_mercado_pro_${new Date().toISOString().slice(0,10)}.vcf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("VCard gerado! Importe em sua agenda.", "success");
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const VALID_EMAIL = 'admin@mercadopro.com.br';
    const VALID_PASS = '123456';

    if(email === VALID_EMAIL && password === VALID_PASS) {
      setIsLogged(true);
      showToast(`Bem-vindo, ${email.split('@')[0]}!`, "success");
    } else {
      setLoginError("Credenciais inválidas. Verifique seu email e senha.");
    }
  };

  const handleLogout = () => {
    setIsLogged(false);
    setEmail('');
    setPassword('');
    setLoginError('');
  };

  // --- LOGIN SCREEN ---
  if (!isLogged) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
           <div className="absolute -top-[20%] -right-[10%] w-[60%] h-[60%] rounded-full bg-blue-200/20 blur-3xl"></div>
           <div className="absolute top-[40%] -left-[10%] w-[40%] h-[40%] rounded-full bg-indigo-200/20 blur-3xl"></div>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-300 relative z-10 border border-slate-100">
          <div className="bg-gradient-to-r from-blue-700 to-indigo-700 p-8 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-white/10 mix-blend-overlay"></div>
            <h1 className="text-3xl font-bold text-white mb-2 relative z-10">MercadoPro</h1>
            <p className="text-blue-100 relative z-10 font-light">Acesso Administrativo</p>
          </div>
          
          <form onSubmit={handleLogin} className="p-8 space-y-5">
            {loginError && (
              <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm flex items-center gap-2 animate-in slide-in-from-top-2">
                <AlertCircle size={16} />
                {loginError}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <User size={16} className="text-slate-400" /> Email Corporativo
              </label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nome@empresa.com"
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all ${loginError ? 'border-red-300 bg-red-50' : 'border-slate-300'}`} 
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Lock size={16} className="text-slate-400" /> Senha
              </label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" 
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all ${loginError ? 'border-red-300 bg-red-50' : 'border-slate-300'}`} 
                required
              />
            </div>

            <button 
              type="submit" 
              className="w-full bg-blue-600 text-white font-bold py-3.5 rounded-lg hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 mt-2"
            >
              Acessar Painel
            </button>

            {/* Login Hint for Demo */}
            <div className="mt-6 pt-6 border-t border-slate-100 text-center">
              <p className="text-xs text-slate-400 uppercase tracking-wider mb-2 font-semibold">Credenciais de Acesso</p>
              <div className="inline-block text-xs text-slate-500 bg-slate-50 px-4 py-2 rounded-lg border border-slate-200">
                <span className="font-mono text-blue-600">admin@mercadopro.com.br</span> • <span className="font-mono text-blue-600">123456</span>
              </div>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // --- MAIN APP ---
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden relative">
      
      {/* GLOBAL UI OVERLAYS */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <Modal 
        isOpen={modalConfig.isOpen} 
        title={modalConfig.title} 
        onClose={() => setModalConfig(prev => ({ ...prev, isOpen: false }))}
        onConfirm={modalConfig.action}
        confirmText={modalConfig.confirmText}
        confirmColor={modalConfig.color}
      >
        {modalConfig.content}
      </Modal>

      {/* Mobile Sidebar Overlay */}
      {isMobile && isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 backdrop-blur-sm transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`
          fixed md:relative inset-y-0 left-0 z-40
          bg-white border-r border-slate-200 transition-all duration-300 flex flex-col
          ${isSidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0 md:w-20'}
        `}
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100 shrink-0">
          {isSidebarOpen ? (
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
              MercadoPro
            </span>
          ) : (
            <span className="text-xl font-bold text-blue-600 mx-auto">MP</span>
          )}
          {isMobile && isSidebarOpen && (
            <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-slate-400">
              <X size={20} />
            </button>
          )}
        </div>

        <nav className="flex-1 py-6 px-3 space-y-2 overflow-y-auto scrollbar-thin">
          <SidebarItem 
            icon={<LayoutDashboard />} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => { setActiveTab('dashboard'); if(isMobile) setIsSidebarOpen(false); }} 
            collapsed={!isSidebarOpen && !isMobile} 
          />
          <SidebarItem 
            icon={<Search />} 
            label="Nova Pesquisa" 
            active={activeTab === 'search'} 
            onClick={() => { setActiveTab('search'); if(isMobile) setIsSidebarOpen(false); }} 
            collapsed={!isSidebarOpen && !isMobile} 
          />
          <SidebarItem 
            icon={<Database />} 
            label="Meus Dados" 
            active={activeTab === 'data'} 
            onClick={() => { setActiveTab('data'); if(isMobile) setIsSidebarOpen(false); }} 
            collapsed={!isSidebarOpen && !isMobile} 
            badge={establishments.length > 0 ? establishments.length : undefined}
          />
        </nav>

        <div className="p-3 border-t border-slate-100 space-y-2 shrink-0">
          <SidebarItem icon={<Settings />} label="Configurações" collapsed={!isSidebarOpen && !isMobile} />
          <button 
            onClick={handleLogout}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors w-full ${(!isSidebarOpen && !isMobile) && 'justify-center'}`}
            title="Sair"
          >
            <LogOut size={20} className="shrink-0" />
            {(isSidebarOpen || isMobile) && <span className="font-medium">Sair</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-6 sticky top-0 z-20 shrink-0">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 focus:ring-2 focus:ring-slate-200">
            <Menu size={20} />
          </button>
          
          <div className="flex items-center gap-2 md:gap-4">
            <div className={`
              flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border
              ${isLoading ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-green-50 text-green-700 border-green-200'}
              transition-colors
            `}>
              <RefreshCw size={12} className={isLoading ? "animate-spin" : ""} />
              <span className="hidden sm:inline">{isLoading ? "Sincronizando..." : "Base Atualizada"}</span>
            </div>
            
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="hidden md:block text-right">
                <p className="text-xs font-bold text-slate-800">Administrador</p>
                <p className="text-[10px] text-slate-500">Dono</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-md cursor-pointer hover:shadow-lg transition-shadow">
                AD
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 scroll-smooth bg-slate-50">
          
          {/* Dashboard View */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6 max-w-7xl mx-auto">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Visão Geral</h2>
                <div className="flex gap-2 w-full sm:w-auto">
                   <button onClick={handleExportCSV} className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                     <Download size={16} /> <span className="sm:hidden">Baixar</span><span className="hidden sm:inline">Exportar Relatório</span>
                   </button>
                </div>
              </div>
              <Dashboard data={establishments} />
            </div>
          )}

          {/* Search View */}
          {activeTab === 'search' && (
            <div className="max-w-3xl mx-auto space-y-6 md:space-y-8 py-4">
              <div className="text-center space-y-2 mb-4 md:mb-8">
                <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Encontrar Estabelecimentos</h2>
                <p className="text-sm md:text-base text-slate-500 px-4">
                  Selecione a região para mapear mercadinhos e supermercados reais.
                </p>
              </div>

              <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
                <form onSubmit={handleSearch} className="space-y-4 md:space-y-6">
                  
                  {/* Seleção de Estado e Cidade */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                        <Map size={16} className="text-blue-500" /> Estado
                      </label>
                      <select 
                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-shadow bg-white"
                        value={searchUf}
                        onChange={handleStateChange}
                        required
                      >
                        <option value="">Selecione o Estado</option>
                        {statesList.map(state => (
                          <option key={state.id} value={state.sigla}>{state.nome}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                        {isLoadingCities ? <Loader2 size={16} className="animate-spin text-blue-500" /> : <MapPin size={16} className="text-blue-500" />} 
                        Cidade
                      </label>
                      <select 
                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-shadow bg-white disabled:bg-slate-50 disabled:text-slate-400"
                        value={searchCity}
                        onChange={handleCityChange}
                        disabled={!searchUf || isLoadingCities}
                        required
                      >
                        <option value="">{isLoadingCities ? "Carregando cidades..." : "Selecione a Cidade"}</option>
                        {citiesList.map(city => (
                          <option key={city.id} value={city.nome}>{city.nome}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Seleção de Bairro e Tipo */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                         {isLoadingNeighborhoods ? <Loader2 size={16} className="animate-spin text-blue-500" /> : <MapPin size={16} className="text-blue-500" />}
                         Bairro
                      </label>
                      <select 
                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-shadow bg-white disabled:bg-slate-50 disabled:text-slate-400"
                        value={searchNeighborhood}
                        onChange={e => setSearchNeighborhood(e.target.value)}
                        disabled={!searchCity || isLoadingNeighborhoods}
                      >
                         <option value="">{isLoadingNeighborhoods ? "Buscando bairros..." : (neighborhoodsList.length > 0 ? "Selecione o Bairro" : "Todos os bairros")}</option>
                         {neighborhoodsList.map((neighborhood, idx) => (
                           <option key={idx} value={neighborhood}>{neighborhood}</option>
                         ))}
                      </select>
                      <p className="text-[10px] text-slate-400 pl-1">
                        * A inteligência artificial selecionará os melhores locais nesta área.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Tipo de Estabelecimento</label>
                      <select 
                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-shadow bg-white"
                        value={searchType}
                        onChange={e => setSearchType(e.target.value as MarketType)}
                      >
                        <option value="">Todos os tipos</option>
                        {Object.values(MarketType).map(t => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    disabled={isLoading || !searchUf || !searchCity}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-all transform active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-md shadow-blue-200 mt-4"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="animate-spin" /> <span className="hidden sm:inline">Processando Dados Regionais...</span><span className="sm:hidden">Processando...</span>
                      </>
                    ) : (
                      <>
                        <Search size={20} /> Iniciar Prospecção
                      </>
                    )}
                  </button>
                </form>
              </div>

              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-4 items-start">
                <div className="bg-blue-100 p-2 rounded-lg text-blue-600 shrink-0">
                  <Database size={20} />
                </div>
                <div>
                  <h4 className="font-semibold text-blue-900 text-sm">Base de Conhecimento Híbrida</h4>
                  <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                    Cruzamos informações de mapas e bases de dados abertas para identificar oportunidades reais de negócio na região selecionada.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Data Table View */}
          {activeTab === 'data' && (
            <div className="h-full flex flex-col space-y-4 max-w-[1920px] mx-auto">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-3">
                   <h2 className="text-2xl font-bold text-slate-800">Minha Base</h2>
                   <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full font-bold">{establishments.length}</span>
                </div>
                
                <div className="flex gap-2 w-full sm:w-auto">
                  <button onClick={triggerDeleteAll} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100" title="Apagar todos os dados">
                    <Trash2 size={16} /> <span className="hidden xl:inline">Limpar</span>
                  </button>
                  <button onClick={handleExportVCard} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm shadow-indigo-200" title="Baixar contatos para celular (VCard)">
                    <Contact size={16} /> VCard
                  </button>
                  <button onClick={handleExportCSV} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm shadow-blue-200" title="Baixar planilha Excel/CSV">
                    <Download size={16} /> CSV
                  </button>
                </div>
              </div>
              
              {establishments.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center">
                  <div className="bg-slate-50 p-4 rounded-full mb-4">
                    <Search className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="text-lg font-medium text-slate-900 mb-1">Sua base está vazia</h3>
                  <p className="text-slate-500 max-w-sm mb-6">Realize uma nova pesquisa para começar a prospectar clientes em sua região.</p>
                  <button onClick={() => setActiveTab('search')} className="text-blue-600 font-medium hover:underline">Ir para Nova Pesquisa</button>
                </div>
              ) : (
                <div className="flex-1 min-h-0 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                   <MarketTable 
                      data={establishments} 
                      onUpdateStatus={updateStatus} 
                      onDelete={triggerDeleteOne} 
                   />
                </div>
              )}
            </div>
          )}

        </main>
      </div>
    </div>
  );
};

// Helper Component for Sidebar Items
const SidebarItem = ({ icon, label, active, onClick, collapsed, badge }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void, collapsed?: boolean, badge?: number }) => (
  <button 
    onClick={onClick}
    className={`
      flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 w-full group relative
      ${active 
        ? 'bg-blue-50 text-blue-600 font-medium' 
        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
      }
      ${collapsed ? 'justify-center' : ''}
    `}
    title={collapsed ? label : undefined}
  >
    <span className={`shrink-0 ${active ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'}`}>
      {icon}
    </span>
    {!collapsed && <span className="truncate">{label}</span>}
    
    {/* Badge Counter */}
    {badge !== undefined && badge > 0 && (
      <span className={`
        absolute bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full
        ${collapsed ? 'top-1 right-1' : 'right-3'}
      `}>
        {badge > 99 ? '99+' : badge}
      </span>
    )}
  </button>
);

export default App;