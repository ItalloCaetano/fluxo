
import React from 'react';
import { Truck, TruckType } from '../types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ArrowDownNarrowWide, ChevronLast } from 'lucide-react';

interface QueueSectionProps {
  title: string;
  type: TruckType;
  trucks: Truck[];
  onAddArrival: (type: TruckType) => void;
  onPostpone: (id: string) => void;
  onMoveToBack: (id: string) => void;
}

export const QueueSection: React.FC<QueueSectionProps> = ({ 
  title, 
  type, 
  trucks, 
  onAddArrival, 
  onPostpone,
  onMoveToBack
}) => {
  const sortedQueue = [...trucks]
    .filter(t => t.type === type && t.status === 'DISPONIVEL')
    .sort((a, b) => a.lastDischargeTime.getTime() - b.lastDischargeTime.getTime());

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col h-full">
      <div className="p-4 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
        <h3 className="font-black text-slate-800 dark:text-slate-100 uppercase text-xs tracking-widest flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${type === TruckType.FROTISTA ? 'bg-orange-500' : 'bg-amber-500'}`}></span>
          {title} ({sortedQueue.length})
        </h3>
        <button 
          onClick={() => onAddArrival(type)}
          className="text-[10px] font-black text-orange-600 dark:text-orange-400 hover:text-orange-800 uppercase tracking-widest"
        >
          + Chegada
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto min-h-[300px]">
        {sortedQueue.length === 0 ? (
          <div className="p-12 text-center text-slate-400 dark:text-slate-600 italic text-sm">Fila vazia</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-[9px] text-slate-400 uppercase bg-slate-50/50 dark:bg-slate-800/50 sticky top-0 font-black tracking-widest">
              <tr>
                <th className="px-4 py-3">Pos</th>
                <th className="px-4 py-3">Placa</th>
                <th className="px-4 py-3">Motorista</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {sortedQueue.map((truck, index) => (
                <tr key={truck.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                  <td className="px-4 py-4 font-black text-slate-900 dark:text-slate-100">
                    <span className="bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg text-[10px]">#{index + 1}</span>
                  </td>
                  <td className="px-4 py-4 font-mono font-black text-orange-600 dark:text-orange-400">{truck.plate}</td>
                  <td className="px-4 py-4 text-slate-600 dark:text-slate-400 font-medium truncate max-w-[120px]">{truck.driverName}</td>
                  <td className="px-4 py-4 text-right">
                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {index < sortedQueue.length - 1 && (
                        <button onClick={() => onPostpone(truck.id)} className="text-slate-400 hover:text-orange-600 p-1.5 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/30"><ArrowDownNarrowWide size={16} /></button>
                      )}
                      <button onClick={() => onMoveToBack(truck.id)} className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30"><ChevronLast size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
