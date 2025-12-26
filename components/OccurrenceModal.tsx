
import React, { useState } from 'react';
import { Truck, Load } from '../types';
import { X, AlertTriangle, RotateCcw, MessageSquare } from 'lucide-react';

interface OccurrenceModalProps {
  truck: Truck;
  load?: Load;
  onClose: () => void;
  onConfirmReverse: (truckId: string, loadId: string, observation: string) => void;
}

export const OccurrenceModal: React.FC<OccurrenceModalProps> = ({ truck, load, onClose, onConfirmReverse }) => {
  const [observation, setObservation] = useState('');

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[32px] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-orange-50 dark:bg-orange-950/30">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-xl"><AlertTriangle size={24} /></div>
            <div>
              <h3 className="font-black text-slate-800 dark:text-slate-100 text-lg uppercase">Ocorrência</h3>
              <p className="text-[10px] font-bold text-orange-600 uppercase tracking-widest">{truck.plate}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors"><X size={24} /></button>
        </div>
        <div className="p-8 space-y-6">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs font-black text-slate-500 uppercase ml-1"><MessageSquare size={14} /> Observações</label>
            <textarea autoFocus className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-orange-500 outline-none text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 min-h-[100px] transition-all" placeholder="Relate o ocorrido..." value={observation} onChange={(e) => setObservation(e.target.value)} />
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-3">
             <div className="flex justify-between items-center"><span className="text-xs font-bold text-slate-600 dark:text-slate-400">Carga para:</span><span className="text-sm font-black text-slate-900 dark:text-white">{load?.destination || '---'}</span></div>
          </div>
          <div className="space-y-3">
            <button onClick={() => { if (!observation.trim()) return alert("Relate o motivo."); if (load) onConfirmReverse(truck.id, load.id, observation); }} className="w-full bg-red-600 hover:bg-red-700 text-white py-4 rounded-2xl font-black flex items-center justify-center gap-3 shadow-lg shadow-red-100 dark:shadow-none transition-all active:scale-[0.98]"><RotateCcw size={20} /> RETORNAR À FILA</button>
            <p className="text-[10px] text-center text-slate-400 font-medium">A viagem será cancelada e o veículo voltará a ficar disponível.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
