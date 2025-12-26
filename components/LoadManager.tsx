
import React, { useState, useMemo, useRef } from 'react';
import { Load, LoadStatus, Truck, TruckType } from '../types';
import { PlusCircle, Send, Package, AlertCircle, Pencil, X, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface LoadManagerProps {
  loads: Load[];
  trucks: Truck[];
  onAddLoad: (load: Partial<Load>) => void;
  onUpdateLoad: (load: Load) => void;
  onDispatch: (loadId: string, truckId: string) => void;
  origins: string[];
  destinations: string[];
  clients: string[];
}

export const LoadManager: React.FC<LoadManagerProps> = ({ 
  loads, 
  trucks, 
  onAddLoad, 
  onUpdateLoad,
  onDispatch,
  origins,
  destinations,
  clients
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingLoadId, setEditingLoadId] = useState<string | null>(null);
  const managerRef = useRef<HTMLDivElement>(null);
  
  const [formData, setFormData] = useState({
    origin: '',
    destination: '',
    client: '',
    quantity: 1,
    date: ''
  });

  const handleEdit = (load: Load) => {
    setFormData({
      origin: load.origin,
      destination: load.destination,
      client: load.client,
      quantity: load.quantity,
      date: format(load.date, 'yyyy-MM-dd')
    });
    setEditingLoadId(load.id);
    setShowForm(true);
    setTimeout(() => { managerRef.current?.scrollIntoView({ behavior: 'smooth' }); }, 100);
  };

  const handleCancel = () => {
    setEditingLoadId(null);
    setFormData({ origin: '', destination: '', client: '', quantity: 1, date: '' });
    setShowForm(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.origin || !formData.destination || !formData.client || !formData.date) return;
    const [year, month, day] = formData.date.split('-').map(Number);
    const selectedDate = new Date(year, month - 1, day);

    if (editingLoadId) {
      const originalLoad = loads.find(l => String(l.id) === String(editingLoadId));
      if (originalLoad) {
        onUpdateLoad({ ...originalLoad, ...formData, date: selectedDate });
      }
    } else {
      onAddLoad({ ...formData, date: selectedDate });
    }
    handleCancel();
  };

  const activeLoads = useMemo(() => 
    loads.filter(l => l.status === LoadStatus.PENDENTE || l.status === LoadStatus.EM_ANDAMENTO),
  [loads]);

  const availableTrucks = trucks.filter(t => t.status === 'DISPONIVEL');
  const getNextTruck = (type: TruckType) => availableTrucks
    .filter(t => t.type === type)
    .sort((a, b) => a.lastDischargeTime.getTime() - b.lastDischargeTime.getTime())[0];

  const nextFrotista = getNextTruck(TruckType.FROTISTA);
  const nextTerceiro = getNextTruck(TruckType.TERCEIRO);
  const hasConfig = origins.length > 0 && destinations.length > 0 && clients.length > 0;

  return (
    <div className="space-y-6" ref={managerRef}>
      <div className="flex justify-between items-center pt-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Programação de Cargas</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Gestão de ordens e despachos.</p>
        </div>
        <button 
          onClick={() => showForm ? handleCancel() : setShowForm(true)}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all shadow-md ${showForm ? 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300' : 'bg-orange-600 text-white hover:bg-orange-700'}`}
        >
          {showForm ? 'Cancelar' : <><PlusCircle size={20}/> Nova Carga</>}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border-2 border-orange-100 dark:border-orange-900/50 shadow-xl animate-in zoom-in-95 duration-200">
          {!hasConfig && (
            <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-xl flex items-center gap-3 text-amber-800 dark:text-amber-400">
              <AlertCircle size={20} />
              <p className="text-sm font-medium">Cadastre usinas e destinos nas configurações.</p>
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {['origin', 'destination', 'client'].map(field => (
              <div key={field}>
                <label className="block text-xs font-black text-slate-500 dark:text-slate-400 uppercase mb-2 ml-1">
                  {field === 'origin' ? 'Origem' : field === 'destination' ? 'Destino' : 'Cliente'}
                </label>
                <select 
                  required
                  className="w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl outline-none text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-orange-500"
                  value={formData[field as keyof typeof formData] as string}
                  onChange={e => setFormData({...formData, [field]: e.target.value})}
                >
                  <option value="">Selecione...</option>
                  {(field === 'origin' ? origins : field === 'destination' ? destinations : clients).map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            ))}
            <div>
              <label className="block text-xs font-black text-slate-500 dark:text-slate-400 uppercase mb-2 ml-1">Data</label>
              <input 
                required
                type="date"
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl outline-none text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-orange-500"
                value={formData.date}
                onChange={e => setFormData({...formData, date: e.target.value})}
              />
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row gap-6 items-end">
            <div className="flex-1 w-full">
              <label className="block text-xs font-black text-slate-500 dark:text-slate-400 uppercase mb-2 ml-1">Quantidade</label>
              <input 
                required
                type="number" min="1"
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl outline-none text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-orange-500"
                value={formData.quantity}
                onChange={e => setFormData({...formData, quantity: parseInt(e.target.value) || 1})}
              />
            </div>
            <button 
              type="submit" 
              className="w-full md:w-auto bg-slate-900 dark:bg-black text-white px-10 py-3.5 rounded-xl font-black hover:bg-black dark:hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
            >
              <Send size={20} />
              {editingLoadId ? 'Salvar' : 'Lançar'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {activeLoads.length === 0 ? (
          <div className="col-span-full py-16 text-center bg-slate-50 dark:bg-slate-900/50 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center gap-4">
             <Package size={40} className="text-slate-300 dark:text-slate-700" />
             <p className="text-slate-500 dark:text-slate-400 font-medium">Sem programações pendentes.</p>
          </div>
        ) : (
          activeLoads.map(load => (
            <div key={load.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm hover:shadow-xl hover:border-orange-100 dark:hover:border-orange-900 transition-all group">
              <div className="flex justify-between items-start mb-6">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 text-[10px] font-black px-3 py-1 rounded-full uppercase border border-orange-100 dark:border-orange-800">
                      {load.client}
                    </span>
                    <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-1 rounded-full border border-emerald-100 dark:border-emerald-800">
                      <Calendar size={10} /> {format(load.date, 'dd/MM/yy')}
                    </div>
                  </div>
                </div>
                <button onClick={() => handleEdit(load)} className="p-2 text-slate-400 hover:text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/30 rounded-xl"><Pencil size={20} /></button>
              </div>
              
              <div className="space-y-3 mb-8">
                <div className="relative pl-6">
                   <div className="absolute left-0 top-1.5 w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-700"></div>
                   <p className="text-[10px] font-black text-slate-400 uppercase leading-none mb-1">Origem</p>
                   <p className="text-sm font-bold text-slate-700 dark:text-slate-300 truncate">{load.origin}</p>
                </div>
                <div className="relative pl-6">
                   <div className="absolute left-0 top-1.5 w-2 h-2 rounded-full bg-orange-500"></div>
                   <p className="text-[10px] font-black text-slate-400 uppercase leading-none mb-1">Destino</p>
                   <p className="text-lg font-black text-slate-900 dark:text-white truncate">{load.destination}</p>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 flex flex-col gap-4">
                <div className="flex justify-between items-center">
                   <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Faltam liberar</span>
                   <span className="bg-slate-900 dark:bg-black text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-black shadow-lg">{load.quantity}</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => onDispatch(load.id, nextFrotista!.id)} disabled={!nextFrotista} className="flex flex-col items-center py-3 bg-white dark:bg-slate-800 hover:bg-orange-50 dark:hover:bg-orange-900/20 text-orange-700 dark:text-orange-400 rounded-2xl transition-all border border-slate-200 dark:border-slate-700 disabled:opacity-30">
                    <span className="text-[9px] font-black uppercase mb-1">Frotista</span>
                    <span className="text-xs font-mono font-black">{nextFrotista?.plate || 'Vazio'}</span>
                  </button>
                  <button onClick={() => onDispatch(load.id, nextTerceiro!.id)} disabled={!nextTerceiro} className="flex flex-col items-center py-3 bg-white dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-900/20 text-amber-700 dark:text-amber-400 rounded-2xl transition-all border border-slate-200 dark:border-slate-700 disabled:opacity-30">
                    <span className="text-[9px] font-black uppercase mb-1">Terceiro</span>
                    <span className="text-xs font-mono font-black">{nextTerceiro?.plate || 'Vazio'}</span>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
