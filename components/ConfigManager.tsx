
import React, { useState } from 'react';
import { Plus, Trash2, Factory, MapPin, Building2, LucideIcon, Pencil, Check, X } from 'lucide-react';

interface ListSectionProps {
  title: string;
  items: string[];
  onAdd: (val: string) => void;
  onRemove: (item: string) => void;
  onEdit: (oldVal: string, newVal: string) => void;
  icon: LucideIcon;
  placeholder: string;
}

const ListSection: React.FC<ListSectionProps> = ({ 
  title, items, onAdd, onRemove, onEdit, icon: Icon, placeholder
}) => {
  const [inputValue, setInputValue] = useState('');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');

  const handleAdd = () => { if (inputValue.trim()) { onAdd(inputValue); setInputValue(''); } };
  const saveEdit = (oldValue: string) => { if (editValue.trim() && editValue.trim() !== oldValue) onEdit(oldValue, editValue.trim()); setEditingIndex(null); };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col h-[500px] transition-all hover:shadow-md">
      <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-lg"><Icon size={20} /></div>
          <h3 className="font-black text-slate-800 dark:text-slate-100 uppercase text-xs tracking-widest">{title}</h3>
        </div>
        <div className="flex gap-2">
          <input className="flex-1 px-4 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-xl outline-none bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-orange-500" placeholder={placeholder} value={inputValue} onChange={e => setInputValue(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAdd()} />
          <button onClick={handleAdd} className="bg-orange-600 hover:bg-orange-700 text-white p-2 rounded-xl shadow-lg shadow-orange-200 dark:shadow-none active:scale-95"><Plus size={20} /></button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {items.length === 0 ? <p className="text-center text-slate-400 text-xs italic py-10">Lista vazia.</p> : items.map((item, index) => (
          <div key={item} className="flex justify-between items-center bg-slate-50 dark:bg-slate-800/50 px-4 py-2.5 rounded-xl border border-slate-100 dark:border-slate-700 group transition-all hover:border-orange-100 dark:hover:border-orange-900">
            {editingIndex === index ? (
              <div className="flex-1 flex gap-2 items-center">
                <input autoFocus className="flex-1 px-3 py-1 text-sm border border-orange-300 dark:border-orange-700 rounded-lg outline-none bg-white dark:bg-slate-950 text-slate-900 dark:text-white" value={editValue} onChange={e => setEditValue(e.target.value)} onKeyDown={e => e.key === 'Enter' && saveEdit(item)} />
                <button onClick={() => saveEdit(item)} className="text-emerald-600 p-1"><Check size={16} /></button>
              </div>
            ) : (
              <><span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate">{item}</span>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => { setEditingIndex(index); setEditValue(item); }} className="text-slate-400 hover:text-orange-600 p-1.5"><Pencil size={14} /></button>
                <button onClick={() => onRemove(item)} className="text-slate-400 hover:text-red-500 p-1.5"><Trash2 size={14} /></button>
              </div></>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const ConfigManager: React.FC<any> = ({ origins, destinations, clients, onSetOrigins, onSetDestinations, onSetClients }) => {
  const addItem = (list: string[], setList: any, val: string) => { if (val.trim() && !list.includes(val.trim())) setList((prev: any) => [...prev, val.trim()].sort()); };
  const removeItem = (setList: any, item: string) => { if (window.confirm(`Excluir "${item}"?`)) setList((prev: any) => prev.filter((i: any) => i !== item)); };
  const editItem = (list: string[], setList: any, oldVal: string, newVal: string) => { if (newVal.trim() && !list.includes(newVal.trim())) setList((prev: any) => prev.map((i: any) => i === oldVal ? newVal.trim() : i).sort()); };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100">Configurações</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Gerencie usinas, destinos e clientes.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <ListSection title="Usinas" items={origins} onAdd={(v) => addItem(origins, onSetOrigins, v)} onRemove={(i) => removeItem(onSetOrigins, i)} onEdit={(o, n) => editItem(origins, onSetOrigins, o, n)} icon={Factory} placeholder="Nome da Usina" />
        <ListSection title="Destinos" items={destinations} onAdd={(v) => addItem(destinations, onSetDestinations, v)} onRemove={(i) => removeItem(onSetDestinations, i)} onEdit={(o, n) => editItem(destinations, onSetDestinations, o, n)} icon={MapPin} placeholder="Cidade Destino" />
        <ListSection title="Clientes" items={clients} onAdd={(v) => addItem(clients, onSetClients, v)} onRemove={(i) => removeItem(onSetClients, i)} onEdit={(o, n) => editItem(clients, onSetClients, o, n)} icon={Building2} placeholder="Nome do Cliente" />
      </div>
    </div>
  );
};
