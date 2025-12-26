
import React, { useState, useMemo } from 'react';
import { Truck, TruckType } from '../types';
import { UserPlus, Search, Trash2, CheckCircle2, Clock, Package, Navigation, ShieldCheck, Users } from 'lucide-react';

interface TruckManagerProps {
  trucks: Truck[];
  onAddTruck: (truck: Omit<Truck, 'id' | 'lastDischargeTime' | 'status'>) => void;
  onRemoveTruck: (id: string) => void;
  onCheckIn: (id: string) => void;
}

export const TruckManager: React.FC<TruckManagerProps> = ({ trucks, onAddTruck, onRemoveTruck, onCheckIn }) => {
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    plate: '',
    driverName: '',
    type: null as TruckType | null
  });

  const formatPlate = (value: string) => {
    let cleanValue = value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    cleanValue = cleanValue.slice(0, 7);
    if (cleanValue.length > 3) {
      return `${cleanValue.slice(0, 3)}-${cleanValue.slice(3)}`;
    }
    return cleanValue;
  };

  const formatDriverName = (value: string) => {
    return value
      .split(' ')
      .map(word => {
        if (word.length === 0) return '';
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      })
      .join(' ');
  };

  const handlePlateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPlate(e.target.value);
    setFormData({ ...formData, plate: formatted });
  };

  const handleDriverNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatDriverName(e.target.value);
    setFormData({ ...formData, driverName: formatted });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rawPlate = formData.plate.replace('-', '');
    if (rawPlate.length < 7 || !formData.driverName.trim()) {
      alert("Insira uma placa e nome válidos.");
      return;
    }
    if (!formData.type) {
      alert("Selecione a categoria.");
      return;
    }
    
    onAddTruck({
      plate: formData.plate.trim(),
      driverName: formData.driverName.trim(),
      type: formData.type
    });
    setFormData({ plate: '', driverName: '', type: null });
    setShowForm(false);
  };

  const filteredTrucks = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return trucks;
    return trucks.filter(t => 
      t.plate.toLowerCase().includes(term) || 
      t.driverName.toLowerCase().includes(term)
    );
  }, [trucks, searchTerm]);

  const getStatusConfig = (status: Truck['status']) => {
    switch (status) {
      case 'DISPONIVEL':
        return {
          label: 'Na Fila',
          colorClass: 'text-emerald-700 bg-emerald-50 border-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800',
          dotClass: 'bg-emerald-500',
          icon: <Clock size={14} />
        };
      case 'CARREGANDO':
        return {
          label: 'Carregando',
          colorClass: 'text-orange-700 bg-orange-50 border-orange-100 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800',
          dotClass: 'bg-orange-500',
          icon: <Package size={14} />
        };
      case 'EM_VIAGEM':
        return {
          label: 'Em Viagem',
          colorClass: 'text-amber-700 bg-amber-50 border-amber-100 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800',
          dotClass: 'bg-amber-500',
          icon: <Navigation size={14} />
        };
      default:
        return {
          label: status,
          colorClass: 'text-slate-700 bg-slate-50 border-slate-100 dark:bg-slate-800 dark:text-slate-400',
          dotClass: 'bg-slate-500',
          icon: <Clock size={14} />
        };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Gestão de Frota</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Controle de veículos e motoristas.</p>
        </div>
        <button 
          type="button"
          onClick={() => setShowForm(!showForm)}
          className={`px-5 py-2.5 rounded-xl font-semibold transition-all shadow-md flex items-center gap-2 ${showForm ? 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300' : 'bg-orange-600 text-white hover:bg-orange-700'}`}
        >
          <UserPlus size={18} />
          {showForm ? 'Cancelar' : 'Novo Caminhão'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 p-8 rounded-[32px] border border-orange-100 dark:border-orange-900/50 shadow-xl animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-3">
              <label className="block text-xs font-black text-slate-500 uppercase mb-2 ml-1 tracking-widest">Placa</label>
              <input 
                required
                className="w-full px-4 py-3.5 border-2 border-slate-100 dark:border-slate-800 rounded-2xl focus:border-orange-500 focus:ring-0 outline-none font-mono text-lg uppercase text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-950 transition-all"
                value={formData.plate}
                onChange={handlePlateChange}
                placeholder="ABC-1234"
                maxLength={8}
              />
            </div>
            
            <div className="lg:col-span-4">
              <label className="block text-xs font-black text-slate-500 uppercase mb-2 ml-1 tracking-widest">Motorista</label>
              <input 
                required
                className="w-full px-4 py-3.5 border-2 border-slate-100 dark:border-slate-800 rounded-2xl focus:border-orange-500 focus:ring-0 outline-none text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-950 transition-all"
                value={formData.driverName}
                onChange={handleDriverNameChange}
                placeholder="Nome do condutor"
              />
            </div>

            <div className="lg:col-span-5">
              <label className="block text-xs font-black text-slate-500 uppercase mb-2 ml-1 tracking-widest">Categoria</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: TruckType.FROTISTA })}
                  className={`flex items-center justify-center gap-2 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest border-2 transition-all ${
                    formData.type === TruckType.FROTISTA 
                      ? 'bg-orange-600 border-orange-600 text-white shadow-lg shadow-orange-200 dark:shadow-none scale-[1.02]' 
                      : 'bg-slate-100 dark:bg-slate-800 border-slate-100 dark:border-slate-800 text-slate-400 hover:border-slate-200'
                  }`}
                >
                  <ShieldCheck size={18} />
                  Frotista
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: TruckType.TERCEIRO })}
                  className={`flex items-center justify-center gap-2 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest border-2 transition-all ${
                    formData.type === TruckType.TERCEIRO 
                      ? 'bg-amber-600 border-amber-600 text-white shadow-lg shadow-amber-200 dark:shadow-none scale-[1.02]' 
                      : 'bg-slate-100 dark:bg-slate-800 border-slate-100 dark:border-slate-800 text-slate-400 hover:border-slate-200'
                  }`}
                >
                  <Users size={18} />
                  Terceiro
                </button>
              </div>
            </div>
          </div>

          <div className="mt-8 flex justify-end">
            <button type="submit" className="w-full md:w-auto bg-slate-900 dark:bg-black text-white px-12 py-4 rounded-2xl font-black uppercase text-xs tracking-[0.2em] hover:bg-black dark:hover:bg-slate-800 transition-all active:scale-95">
              Finalizar Cadastro
            </button>
          </div>
        </form>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-[32px] shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/20 flex items-center gap-4">
          <div className="bg-white dark:bg-slate-800 p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-400">
            <Search size={20} />
          </div>
          <input 
            className="bg-transparent border-none outline-none text-base w-full text-slate-700 dark:text-slate-300 placeholder-slate-400 font-medium"
            placeholder="Pesquisar placa ou motorista..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-[10px] text-slate-400 uppercase bg-slate-50 dark:bg-slate-800/50 font-black tracking-[0.15em]">
              <tr>
                <th className="px-8 py-5">Placa</th>
                <th className="px-8 py-5">Motorista</th>
                <th className="px-8 py-5">Categoria</th>
                <th className="px-8 py-5">Status</th>
                <th className="px-8 py-5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredTrucks.map((truck) => {
                const statusCfg = getStatusConfig(truck.status);
                return (
                  <tr key={truck.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                    <td className="px-8 py-5 font-mono font-black text-slate-900 dark:text-white text-lg">{truck.plate}</td>
                    <td className="px-8 py-5 text-slate-600 dark:text-slate-400 font-bold">{truck.driverName}</td>
                    <td className="px-8 py-5">
                      <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                        truck.type === TruckType.FROTISTA 
                          ? 'bg-orange-50 text-orange-700 border-orange-100 dark:bg-orange-950 dark:text-orange-400 dark:border-orange-900' 
                          : 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950 dark:text-amber-400 dark:border-amber-900'
                      }`}>
                        {truck.type}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-[10px] font-black uppercase transition-all ${statusCfg.colorClass}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dotClass} ${truck.status === 'EM_VIAGEM' ? 'animate-pulse' : ''}`}></span>
                        <span className="flex items-center gap-1.5">{statusCfg.icon}{statusCfg.label}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex justify-end items-center gap-3">
                        {truck.status === 'EM_VIAGEM' && (
                          <button 
                            type="button"
                            onClick={() => onCheckIn(truck.id)}
                            className="bg-emerald-600 text-white px-4 py-2 rounded-xl transition-all font-black text-[9px] uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-emerald-100 dark:shadow-none active:scale-95"
                          >
                            <CheckCircle2 size={14} />
                            Baixar
                          </button>
                        )}
                        <button 
                          type="button"
                          onClick={() => onRemoveTruck(truck.id)}
                          className="text-slate-300 dark:text-slate-600 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950 p-2.5 rounded-xl transition-all"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
