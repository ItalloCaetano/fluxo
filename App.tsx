
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Truck, Load, LoadStatus, TruckType, DispatchRecord } from './types';
import { INITIAL_TRUCKS, INITIAL_LOADS } from './constants';
import { QueueSection } from './components/QueueSection';
import { LoadManager } from './components/LoadManager';
import { TruckManager } from './components/TruckManager';
import { ConfigManager } from './components/ConfigManager';
import { KanbanBoard } from './components/KanbanBoard';
import { OccurrenceModal } from './components/OccurrenceModal';
import { LayoutDashboard, Truck as TruckIcon, History, Users, Navigation, CheckCircle2, MapPin, Settings, Trello, List, ChevronLeft, ChevronRight, AlertCircle, Sun, Moon, Download, Upload } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const App: React.FC = () => {
  const [trucks, setTrucks] = useState<Truck[]>(INITIAL_TRUCKS);
  const [loads, setLoads] = useState<Load[]>(INITIAL_LOADS);
  const [dispatches, setDispatches] = useState<DispatchRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'frota' | 'config'>('dashboard');
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });
  
  // Referência para o input de arquivo oculto
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const [selectedTruckForOccurrence, setSelectedTruckForOccurrence] = useState<Truck | null>(null);
  const [origins, setOrigins] = useState<string[]>(['UAE - Usina Água Emendada', 'UMV - Usina Morro Vermelho']);
  const [destinations, setDestinations] = useState<string[]>(['Goiânia', 'Senador Canedo', 'Uberaba']);
  const [clients, setClients] = useState<string[]>(['RAIZEN', 'TDC', 'VIBRA']);

  // --- FUNÇÕES DE BACKUP (IMPORTAR/EXPORTAR) ---

  const handleExportData = () => {
    const data = {
      version: '1.0',
      timestamp: new Date().toISOString(),
      trucks,
      loads,
      dispatches,
      config: {
        origins,
        destinations,
        clients
      }
    };

    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `backup-fluxo-etanol-${format(new Date(), 'dd-MM-yyyy-HHmm')}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);

        if (!data.trucks || !data.loads) {
          throw new Error("Formato de arquivo inválido.");
        }

        // Hidratação de dados (Converter strings de data volta para objetos Date)
        if (data.trucks) {
          const hydratedTrucks = data.trucks.map((t: any) => ({
            ...t,
            lastDischargeTime: new Date(t.lastDischargeTime)
          }));
          setTrucks(hydratedTrucks);
        }

        if (data.loads) {
          const hydratedLoads = data.loads.map((l: any) => ({
            ...l,
            date: new Date(l.date)
          }));
          setLoads(hydratedLoads);
        }

        if (data.dispatches) {
          const hydratedDispatches = data.dispatches.map((d: any) => ({
            ...d,
            dispatchTime: new Date(d.dispatchTime),
            finishTime: d.finishTime ? new Date(d.finishTime) : undefined
          }));
          setDispatches(hydratedDispatches);
        }

        if (data.config) {
          if (data.config.origins) setOrigins(data.config.origins);
          if (data.config.destinations) setDestinations(data.config.destinations);
          if (data.config.clients) setClients(data.config.clients);
        }

        alert('Backup restaurado com sucesso!');
      } catch (error) {
        console.error('Erro ao importar:', error);
        alert('Erro ao ler o arquivo. Verifique se é um backup válido do Fluxo Etanol.');
      }
    };
    reader.readAsText(file);
    // Limpar o input para permitir selecionar o mesmo arquivo novamente se necessário
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // --- FIM FUNÇÕES DE BACKUP ---

  const handleDispatch = useCallback((loadId: string, truckId: string) => {
    setTrucks(current => 
      current.map(t => String(t.id) === String(truckId) ? { ...t, status: 'EM_VIAGEM' as const, currentLoadId: loadId } : t)
    );

    setLoads(current => 
      current.map(l => {
        if (String(l.id) === String(loadId)) {
          const newQty = Math.max(0, l.quantity - 1);
          return {
            ...l,
            quantity: newQty,
            status: newQty <= 0 ? LoadStatus.CONCLUIDA : LoadStatus.EM_ANDAMENTO
          };
        }
        return l;
      })
    );

    const record: DispatchRecord = {
      id: `D-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      loadId,
      truckId,
      dispatchTime: new Date()
    };
    setDispatches(prev => [record, ...prev]);
  }, []);

  const handleFinishTrip = useCallback((truckId: string) => {
    const now = new Date();
    setTrucks(current => current.map(t => 
      String(t.id) === String(truckId) ? { 
        ...t, 
        status: 'DISPONIVEL' as const, 
        lastDischargeTime: now,
        currentLoadId: undefined
      } : t
    ));
    setDispatches(prev => prev.map(d => 
      String(d.truckId) === String(truckId) && !d.finishTime 
      ? { ...d, finishTime: now } 
      : d
    ));
  }, []);

  const handleReverseDispatch = useCallback((truckId: string, loadId: string, observation: string) => {
    setTrucks(current => current.map(t => 
      String(t.id) === String(truckId) ? { 
        ...t, 
        status: 'DISPONIVEL' as const,
        currentLoadId: undefined
      } : t
    ));

    setLoads(current => current.map(l => {
      if (String(l.id) === String(loadId)) {
        return {
          ...l,
          quantity: l.quantity + 1,
          status: LoadStatus.EM_ANDAMENTO
        };
      }
      return l;
    }));

    setDispatches(prev => prev.map(d => 
      (String(d.truckId) === String(truckId) && !d.finishTime) 
      ? { ...d, isCancelled: true, observation } 
      : d
    ));

    setSelectedTruckForOccurrence(null);
  }, []);

  const handlePostponeTruck = useCallback((truckId: string) => {
    setTrucks(current => {
      const truckToMove = current.find(t => String(t.id) === String(truckId));
      if (!truckToMove) return current;
      const categoryQueue = current
        .filter(t => t.type === truckToMove.type && t.status === 'DISPONIVEL')
        .sort((a, b) => a.lastDischargeTime.getTime() - b.lastDischargeTime.getTime());
      const currentIndex = categoryQueue.findIndex(t => String(t.id) === String(truckId));
      if (currentIndex !== -1 && currentIndex < categoryQueue.length - 1) {
        const nextTruck = categoryQueue[currentIndex + 1];
        return current.map(t => {
          if (String(t.id) === String(truckId)) return { ...t, lastDischargeTime: nextTruck.lastDischargeTime };
          if (String(t.id) === String(nextTruck.id)) return { ...t, lastDischargeTime: new Date(truckToMove.lastDischargeTime.getTime() - 1) };
          return t;
        });
      }
      return current;
    });
  }, []);

  const handleMoveToBack = useCallback((truckId: string) => {
    setTrucks(current => current.map(t => 
      String(t.id) === String(truckId) ? { ...t, lastDischargeTime: new Date() } : t
    ));
  }, []);

  const handleAddLoad = useCallback((newLoad: Partial<Load>) => {
    const loadId = `L-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const load: Load = {
      id: loadId,
      origin: newLoad.origin || '',
      destination: newLoad.destination || '',
      client: newLoad.client || '',
      quantity: Number(newLoad.quantity) || 1,
      date: newLoad.date || new Date(),
      status: LoadStatus.PENDENTE,
    };
    setLoads(prev => [...prev, load]);
  }, []);

  const handleUpdateLoad = useCallback((updatedLoad: Load) => {
    setLoads(prev => prev.map(l => String(l.id) === String(updatedLoad.id) ? updatedLoad : l));
  }, []);

  const handleAddTruck = useCallback((newTruckData: Omit<Truck, 'id' | 'lastDischargeTime' | 'status'>) => {
    const newId = `T-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newTruck: Truck = {
      id: newId,
      ...newTruckData,
      lastDischargeTime: new Date(),
      status: 'DISPONIVEL'
    };
    setTrucks(prev => [...prev, newTruck]);
  }, []);

  const handleRemoveTruck = useCallback((id: string) => {
    setTrucks(currentTrucks => {
      const truckToRemove = currentTrucks.find(t => String(t.id) === String(id));
      if (!truckToRemove) return currentTrucks;
      if (truckToRemove.status === 'EM_VIAGEM') {
        alert("Não é possível remover um veículo que está 'Em Viagem'.");
        return currentTrucks;
      }
      if (window.confirm(`Deseja realmente excluir o veículo ${truckToRemove.plate}?`)) {
        return currentTrucks.filter(t => String(t.id) !== String(id));
      }
      return currentTrucks;
    });
  }, []);

  const handleAddArrival = useCallback(() => setActiveTab('frota'), []);
  const trucksInTrip = trucks.filter(t => t.status === 'EM_VIAGEM');

  return (
    <div className={`min-h-screen flex flex-col md:flex-row transition-colors duration-300 ${isDarkMode ? 'dark bg-slate-950' : 'bg-slate-50'}`}>
      {/* Input de arquivo oculto para importação */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
        accept=".json" 
      />

      {selectedTruckForOccurrence && (
        <OccurrenceModal 
          truck={selectedTruckForOccurrence}
          load={loads.find(l => l.id === selectedTruckForOccurrence.currentLoadId)}
          onClose={() => setSelectedTruckForOccurrence(null)}
          onConfirmReverse={handleReverseDispatch}
        />
      )}

      <aside 
        className={`w-full ${isSidebarCollapsed ? 'md:w-20' : 'md:w-64'} bg-slate-900 dark:bg-black text-slate-300 flex flex-col p-4 md:p-6 space-y-8 sticky top-0 h-auto md:h-screen z-20 transition-all duration-300 ease-in-out border-r border-slate-800`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="bg-orange-600 p-2 rounded-lg shadow-lg shadow-orange-500/20 shrink-0">
              <TruckIcon className="w-6 h-6 text-white" />
            </div>
            {!isSidebarCollapsed && (
              <h1 className="text-xl font-black text-white tracking-tighter truncate transition-opacity duration-300">
                Fluxo Etanol
              </h1>
            )}
          </div>
          <button 
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="hidden md:flex p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            {isSidebarCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-hidden">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 ${isSidebarCollapsed ? 'justify-center' : 'px-4'} py-3 rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-orange-600 text-white shadow-lg shadow-orange-900/40' : 'hover:bg-slate-800'}`}
          >
            <LayoutDashboard size={20} className="shrink-0" />
            {!isSidebarCollapsed && <span className="font-semibold text-sm truncate">Painel</span>}
          </button>
          <button 
            onClick={() => setActiveTab('frota')}
            className={`w-full flex items-center gap-3 ${isSidebarCollapsed ? 'justify-center' : 'px-4'} py-3 rounded-xl transition-all ${activeTab === 'frota' ? 'bg-orange-600 text-white shadow-lg shadow-orange-900/40' : 'hover:bg-slate-800'}`}
          >
            <Users size={20} className="shrink-0" />
            {!isSidebarCollapsed && <span className="font-semibold text-sm truncate">Frota</span>}
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`w-full flex items-center gap-3 ${isSidebarCollapsed ? 'justify-center' : 'px-4'} py-3 rounded-xl transition-all ${activeTab === 'history' ? 'bg-orange-600 text-white shadow-lg shadow-orange-900/40' : 'hover:bg-slate-800'}`}
          >
            <History size={20} className="shrink-0" />
            {!isSidebarCollapsed && <span className="font-semibold text-sm truncate">Histórico</span>}
          </button>
          <div className="pt-4 mt-4 border-t border-slate-800">
            <button 
              onClick={() => setActiveTab('config')}
              className={`w-full flex items-center gap-3 ${isSidebarCollapsed ? 'justify-center' : 'px-4'} py-3 rounded-xl transition-all ${activeTab === 'config' ? 'bg-orange-600 text-white shadow-lg shadow-orange-900/40' : 'hover:bg-slate-800'}`}
            >
              <Settings size={20} className="shrink-0" />
              {!isSidebarCollapsed && <span className="font-semibold text-sm truncate">Configurações</span>}
            </button>
          </div>
        </nav>

        <div className="pt-4 border-t border-slate-800 space-y-2">
          {/* Botões de Backup */}
          <div className="flex gap-2">
             <button 
                onClick={handleExportData}
                className={`flex-1 flex items-center justify-center gap-2 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all border border-slate-700`}
                title="Exportar Dados (Backup)"
             >
                <Download size={18} />
                {!isSidebarCollapsed && <span className="text-xs font-bold uppercase">Exportar</span>}
             </button>
             <button 
                onClick={handleImportClick}
                className={`flex-1 flex items-center justify-center gap-2 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all border border-slate-700`}
                title="Importar Dados (Restaurar)"
             >
                <Upload size={18} />
                {!isSidebarCollapsed && <span className="text-xs font-bold uppercase">Importar</span>}
             </button>
          </div>

          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`w-full flex items-center gap-3 ${isSidebarCollapsed ? 'justify-center' : 'px-4'} py-3 rounded-xl transition-all bg-slate-800/50 hover:bg-slate-800 text-orange-400 mt-2`}
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            {!isSidebarCollapsed && <span className="font-bold text-xs uppercase tracking-widest">{isDarkMode ? 'Modo Claro' : 'Modo Escuro'}</span>}
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-10 space-y-10 overflow-y-auto transition-colors duration-300">
        {activeTab === 'dashboard' && (
          <>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4 flex-1">
                  {[
                    { label: 'Cargas Ativas', val: loads.filter(l => l.status !== LoadStatus.CONCLUIDA).length, color: 'text-slate-800 dark:text-slate-100' },
                    { label: 'Frotistas', val: trucks.filter(t => t.type === TruckType.FROTISTA && t.status === 'DISPONIVEL').length, color: 'text-orange-600 dark:text-orange-400' },
                    { label: 'Terceiros', val: trucks.filter(t => t.type === TruckType.TERCEIRO && t.status === 'DISPONIVEL').length, color: 'text-amber-500 dark:text-amber-400' },
                    { label: 'Em Viagem', val: trucksInTrip.length, color: 'text-orange-600 dark:text-orange-300' }
                  ].map((stat, i) => (
                    <div key={i} className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-200/60 dark:border-slate-800 hover:shadow-md transition-shadow">
                      <p className="text-slate-400 text-[9px] font-black uppercase tracking-widest mb-1">{stat.label}</p>
                      <p className={`text-2xl font-black ${stat.color}`}>{stat.val}</p>
                    </div>
                  ))}
               </div>

               <div className="bg-slate-200/50 dark:bg-slate-800/50 p-1.5 rounded-2xl flex gap-1 border border-slate-200 dark:border-slate-700 self-end md:self-auto">
                  <button 
                    onClick={() => setViewMode('list')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${viewMode === 'list' ? 'bg-white dark:bg-slate-700 text-orange-600 dark:text-orange-400 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    <List size={16} /> LISTA
                  </button>
                  <button 
                    onClick={() => setViewMode('kanban')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${viewMode === 'kanban' ? 'bg-white dark:bg-slate-700 text-orange-600 dark:text-orange-400 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    <Trello size={16} /> KANBAN
                  </button>
               </div>
            </div>

            {viewMode === 'list' ? (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <QueueSection 
                    title="Fila de Frotistas" 
                    type={TruckType.FROTISTA} 
                    trucks={trucks} 
                    onAddArrival={handleAddArrival}
                    onPostpone={handlePostponeTruck}
                    onMoveToBack={handleMoveToBack}
                  />
                  <QueueSection 
                    title="Fila de Terceiros" 
                    type={TruckType.TERCEIRO} 
                    trucks={trucks} 
                    onAddArrival={handleAddArrival}
                    onPostpone={handlePostponeTruck}
                    onMoveToBack={handleMoveToBack}
                  />
                </div>

                {trucksInTrip.length > 0 && (
                  <div className="bg-orange-600 dark:bg-orange-950 text-white p-8 rounded-[40px] shadow-2xl shadow-orange-200 dark:shadow-none">
                    <div className="flex items-center gap-4 mb-8">
                      <div className="p-3 bg-orange-500/30 rounded-2xl">
                        <Navigation className="animate-pulse" size={28} />
                      </div>
                      <div>
                        <h2 className="text-2xl font-black">Viagens em Curso</h2>
                        <p className="text-orange-100 text-sm opacity-80">Acompanhamento de logística ativa.</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {trucksInTrip.map(t => (
                        <div key={t.id} className="bg-white/10 backdrop-blur-md border border-white/10 p-5 rounded-3xl flex justify-between items-center group hover:bg-white/20 transition-all">
                          <div>
                            <p className="text-[10px] font-black uppercase text-orange-200 tracking-widest mb-1">Veículo</p>
                            <p className="text-xl font-mono font-black">{t.plate}</p>
                            <p className="text-xs text-orange-50 mt-1">{t.driverName}</p>
                          </div>
                          <div className="flex flex-col gap-2">
                            <button 
                              onClick={() => handleFinishTrip(t.id)}
                              className="bg-emerald-500 hover:bg-emerald-400 text-white px-4 py-2.5 rounded-2xl flex items-center justify-center gap-2 font-black text-xs transition-all shadow-lg shadow-emerald-900/40 active:scale-95"
                            >
                              <CheckCircle2 size={16} />
                              DESCARREGADO
                            </button>
                            <button 
                              onClick={() => setSelectedTruckForOccurrence(t)}
                              className="bg-amber-500 hover:bg-amber-400 text-amber-900 px-4 py-2 rounded-2xl flex items-center justify-center gap-2 font-black text-[10px] transition-all"
                            >
                              <AlertCircle size={14} />
                              OCORRÊNCIA
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <LoadManager 
                  loads={loads} 
                  trucks={trucks} 
                  onAddLoad={handleAddLoad} 
                  onUpdateLoad={handleUpdateLoad}
                  onDispatch={handleDispatch}
                  origins={origins}
                  destinations={destinations}
                  clients={clients}
                />
              </>
            ) : (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                 <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                       <h2 className="text-xl font-black text-slate-800 dark:text-slate-100">Quadro Operacional</h2>
                       <p className="text-sm text-slate-500">Gestão visual das etapas de carregamento.</p>
                    </div>
                    <button 
                      onClick={() => setActiveTab('frota')}
                      className="bg-orange-600 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-orange-700 transition-all shadow-md"
                    >
                      <Users size={18} /> Novo Chegada
                    </button>
                 </div>
                 
                 <KanbanBoard 
                   loads={loads}
                   trucks={trucks}
                   onDispatch={handleDispatch}
                   onFinishTrip={handleFinishTrip}
                   onAddArrival={handleAddArrival}
                   onPostpone={handlePostponeTruck}
                   onMoveToBack={handleMoveToBack}
                   onOpenOccurrence={setSelectedTruckForOccurrence}
                 />
                 
                 <div className="border-t border-slate-200 dark:border-slate-800 pt-8">
                    <LoadManager 
                      loads={loads} 
                      trucks={trucks} 
                      onAddLoad={handleAddLoad} 
                      onUpdateLoad={handleUpdateLoad}
                      onDispatch={handleDispatch}
                      origins={origins}
                      destinations={destinations}
                      clients={clients}
                    />
                 </div>
              </div>
            )}
          </>
        )}

        {activeTab === 'frota' && (
          <TruckManager 
            trucks={trucks}
            onAddTruck={handleAddTruck}
            onRemoveTruck={handleRemoveTruck}
            onCheckIn={handleFinishTrip}
          />
        )}

        {activeTab === 'history' && (
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 min-h-[600px] animate-in fade-in duration-500">
            <div className="mb-8 flex items-center justify-between">
              <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-3">
                <History className="text-orange-600 dark:text-orange-400" size={24} />
                Histórico de Operações
              </h2>
              <span className="text-slate-400 text-xs font-bold uppercase tracking-widest">Relatórios Mensais</span>
            </div>
            
            <div className="overflow-x-auto rounded-2xl border border-slate-100 dark:border-slate-800">
              <table className="w-full text-left">
                <thead className="text-[10px] text-slate-400 uppercase bg-slate-50 dark:bg-slate-800 font-black tracking-widest">
                  <tr>
                    <th className="px-4 py-5">Horário / Descarga</th>
                    <th className="px-4 py-5">Veículo</th>
                    <th className="px-4 py-5">Logística</th>
                    <th className="px-4 py-5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {dispatches.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-20 text-center text-slate-400 italic">Sem registros recentes</td>
                    </tr>
                  ) : (
                    dispatches.map(record => {
                      const t = trucks.find(tr => String(tr.id) === String(record.truckId));
                      const l = loads.find(ld => String(ld.id) === String(record.loadId));
                      return (
                        <tr key={record.id} className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors ${record.isCancelled ? 'opacity-50' : ''}`}>
                          <td className="px-4 py-4">
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-black text-slate-700 dark:text-slate-300">SAÍDA:</span>
                                <span className="text-sm font-medium text-slate-500">{format(record.dispatchTime, 'HH:mm - dd/MM', { locale: ptBR })}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-black text-emerald-600">DESC.:</span>
                                <span className="text-sm font-bold text-emerald-700">
                                  {record.isCancelled ? (
                                    <span className="text-red-600 uppercase font-black">CANCELADA</span>
                                  ) : record.finishTime ? (
                                    format(record.finishTime, 'HH:mm - dd/MM', { locale: ptBR })
                                  ) : (
                                    'Pendente...'
                                  )}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex flex-col">
                              <span className="font-mono font-black text-slate-800 dark:text-slate-100 text-base">{t?.plate || '---'}</span>
                              <span className="text-[10px] text-slate-400 font-bold uppercase">{t?.driverName}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex flex-col gap-1">
                               <div className="flex items-center gap-1.5">
                                  <MapPin size={12} className="text-slate-400" />
                                  <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[150px]">{l?.origin}</span>
                               </div>
                               <div className="flex items-center gap-1.5">
                                  <Navigation size={12} className="text-orange-500" />
                                  <span className="text-sm font-bold text-orange-700 dark:text-orange-400 truncate max-w-[150px]">{l?.destination}</span>
                               </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex flex-col gap-1">
                               <span className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md self-start">{l?.client}</span>
                               {record.isCancelled && (
                                 <span className="text-[9px] text-red-500 font-bold italic truncate max-w-[150px]" title={record.observation}>
                                   Motivo: {record.observation}
                                 </span>
                               )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'config' && (
          <ConfigManager 
            origins={origins}
            destinations={destinations}
            clients={clients}
            onSetOrigins={setOrigins}
            onSetDestinations={setDestinations}
            onSetClients={setClients}
          />
        )}
      </main>
    </div>
  );
};

export default App;
