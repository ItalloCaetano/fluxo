
import React from 'react';
import { Truck, Load, LoadStatus, TruckType } from '../types';
import { format } from 'date-fns';
import { Calendar, Truck as TruckIcon, Navigation, CheckCircle2, Package, ArrowRight, UserPlus, Clock, ArrowDownNarrowWide, ChevronLast, AlertCircle } from 'lucide-react';

interface KanbanBoardProps {
  loads: Load[]; trucks: Truck[];
  onDispatch: (loadId: string, truckId: string) => void;
  onFinishTrip: (truckId: string) => void;
  onAddArrival: () => void;
  onPostpone: (id: string) => void;
  onMoveToBack: (id: string) => void;
  onOpenOccurrence: (truck: Truck) => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({ loads, trucks, onDispatch, onFinishTrip, onAddArrival, onPostpone, onMoveToBack, onOpenOccurrence }) => {
  const pendingLoads = loads.filter(l => l.status === LoadStatus.PENDENTE || l.status === LoadStatus.EM_ANDAMENTO);
  const availableFrotistas = trucks.filter(t => t.type === TruckType.FROTISTA && t.status === 'DISPONIVEL').sort((a, b) => a.lastDischargeTime.getTime() - b.lastDischargeTime.getTime());
  const availableTerceiros = trucks.filter(t => t.type === TruckType.TERCEIRO && t.status === 'DISPONIVEL').sort((a, b) => a.lastDischargeTime.getTime() - b.lastDischargeTime.getTime());
  const trucksInTrip = trucks.filter(t => t.status === 'EM_VIAGEM');

  const renderQueueTruck = (t: Truck, idx: number, queueLength: number, accentColor: string) => (
    <div key={t.id} className="bg-white dark:bg-slate-800 p-3 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-between group hover:border-orange-200 dark:hover:border-orange-900 transition-all">
      <div className="flex flex-col">
        <span className={`text-[10px] font-black ${accentColor}`}>#{idx + 1}</span>
        <span className="font-mono font-bold text-slate-800 dark:text-white leading-none">{t.plate}</span>
        <span className="text-[10px] text-slate-400 dark:text-slate-500 truncate max-w-[100px]">{t.driverName}</span>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {idx < queueLength - 1 && <button onClick={() => onPostpone(t.id)} className="p-1.5 text-slate-400 hover:text-orange-600"><ArrowDownNarrowWide size={14} /></button>}
        <button onClick={() => onMoveToBack(t.id)} className="p-1.5 text-slate-400 hover:text-red-500"><ChevronLast size={14} /></button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col md:flex-row gap-6 overflow-x-auto pb-8 min-h-[600px] animate-in fade-in duration-500">
      {/* Coluna Programação */}
      <div className="flex-1 min-w-[320px] bg-slate-100/50 dark:bg-slate-900/50 rounded-3xl p-4 flex flex-col gap-4 border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between px-2 py-1">
          <h3 className="font-black text-slate-700 dark:text-slate-300 text-xs uppercase tracking-widest flex items-center gap-2"><Package size={16} className="text-orange-600" /> Pendentes</h3>
          <span className="bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] font-black px-2 py-0.5 rounded-full">{pendingLoads.length}</span>
        </div>
        <div className="flex flex-col gap-3">
          {pendingLoads.map(load => (
            <div key={load.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 hover:border-orange-200 dark:hover:border-orange-900 transition-all">
              <div className="flex justify-between items-start mb-3">
                <span className="bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 text-[9px] font-black px-2 py-0.5 rounded-full uppercase truncate max-w-[120px]">{load.client}</span>
                <span className="text-[9px] font-bold text-slate-400 flex items-center gap-1"><Calendar size={10} />{format(load.date, 'dd/MM')}</span>
              </div>
              <p className="text-sm font-black text-slate-800 dark:text-slate-100 truncate">{load.destination}</p>
              <div className="flex items-center justify-between pt-3 border-t border-slate-50 dark:border-slate-800 mt-2">
                <span className="text-lg font-black text-slate-900 dark:text-white leading-none">{load.quantity}</span>
                <div className="flex gap-1">
                  <button onClick={() => { const next = availableFrotistas[0]; if(next) onDispatch(load.id, next.id); }} className="bg-orange-600 hover:bg-orange-700 text-white p-2 rounded-xl"><TruckIcon size={16} /></button>
                  <button onClick={() => { const next = availableTerceiros[0]; if(next) onDispatch(load.id, next.id); }} className="bg-amber-600 hover:bg-amber-700 text-white p-2 rounded-xl"><TruckIcon size={16} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Coluna Fila */}
      <div className="flex-1 min-w-[320px] bg-slate-100/50 dark:bg-slate-900/50 rounded-3xl p-4 flex flex-col gap-4 border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between px-2 py-1">
          <h3 className="font-black text-slate-700 dark:text-slate-300 text-xs uppercase tracking-widest flex items-center gap-2"><Clock size={16} className="text-emerald-600" /> Na Base</h3>
          <button onClick={onAddArrival} className="text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/30 p-1 rounded-lg"><UserPlus size={16} /></button>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-[10px] font-black text-slate-500 px-1 uppercase">Frotistas ({availableFrotistas.length})</p>
            {availableFrotistas.map((t, idx) => renderQueueTruck(t, idx, availableFrotistas.length, 'text-orange-600'))}
          </div>
          <div className="space-y-2">
            <p className="text-[10px] font-black text-slate-500 px-1 uppercase">Terceiros ({availableTerceiros.length})</p>
            {availableTerceiros.map((t, idx) => renderQueueTruck(t, idx, availableTerceiros.length, 'text-amber-600'))}
          </div>
        </div>
      </div>

      {/* Coluna Viagem */}
      <div className="flex-1 min-w-[320px] bg-slate-100/50 dark:bg-slate-900/50 rounded-3xl p-4 flex flex-col gap-4 border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between px-2 py-1">
          <h3 className="font-black text-slate-700 dark:text-slate-300 text-xs uppercase tracking-widest flex items-center gap-2"><Navigation size={16} className="text-orange-600 animate-pulse" /> Em Curso</h3>
          <span className="bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-400 text-[10px] font-black px-2 py-0.5 rounded-full">{trucksInTrip.length}</span>
        </div>
        <div className="flex flex-col gap-3">
          {trucksInTrip.map(t => (
            <div key={t.id} className="bg-orange-600 dark:bg-orange-950 text-white p-4 rounded-2xl shadow-lg border border-orange-500 dark:border-orange-900 flex items-center justify-between group">
              <div className="flex flex-col">
                <span className="font-mono text-lg font-black leading-none">{t.plate}</span>
                <span className="text-[10px] text-orange-200">{t.driverName}</span>
              </div>
              <div className="flex gap-1">
                <button onClick={() => onOpenOccurrence(t)} className="bg-amber-400/20 hover:bg-amber-400 p-2 rounded-xl transition-all"><AlertCircle size={20} /></button>
                <button onClick={() => onFinishTrip(t.id)} className="bg-white/20 hover:bg-white/40 p-2 rounded-xl transition-all"><CheckCircle2 size={20} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
