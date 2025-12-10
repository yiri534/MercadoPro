import React, { useState } from 'react';
import { MarketEstablishment, ContactStatus } from '../types';
import { MessageCircle, ExternalLink, MapPin, Phone, MoreHorizontal, Trash2 } from 'lucide-react';

interface MarketTableProps {
  data: MarketEstablishment[];
  onUpdateStatus: (id: string, newStatus: ContactStatus) => void;
  onDelete: (id: string) => void;
}

export const MarketTable: React.FC<MarketTableProps> = ({ data, onUpdateStatus, onDelete }) => {
  const [filter, setFilter] = useState('');

  const filteredData = data.filter(item => 
    item.name.toLowerCase().includes(filter.toLowerCase()) ||
    item.city.toLowerCase().includes(filter.toLowerCase())
  );

  const getStatusColor = (status: ContactStatus) => {
    switch (status) {
      case ContactStatus.CLIENTE: return 'bg-green-100 text-green-700 border-green-200';
      case ContactStatus.EM_NEGOCIACAO: return 'bg-amber-100 text-amber-700 border-amber-200';
      case ContactStatus.FECHADO: return 'bg-red-50 text-red-600 border-red-100';
      default: return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="flex flex-col h-full w-full">
      <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white">
        <h3 className="text-lg font-semibold text-slate-800">Resultados da Pesquisa</h3>
        <input 
          type="text" 
          placeholder="Filtrar por nome ou cidade..." 
          className="px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-64"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>
      
      <div className="overflow-x-auto flex-1 scrollbar-thin w-full">
        <table className="w-full text-left text-sm text-slate-600 min-w-[800px]">
          <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500 sticky top-0 z-10">
            <tr>
              <th className="px-6 py-4 whitespace-nowrap">Estabelecimento</th>
              <th className="px-6 py-4 whitespace-nowrap">Localização</th>
              <th className="px-6 py-4 whitespace-nowrap">Contatos</th>
              <th className="px-6 py-4 whitespace-nowrap">Status</th>
              <th className="px-6 py-4 text-right whitespace-nowrap">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {filteredData.length === 0 ? (
               <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                  Nenhum dado encontrado. Tente realizar uma nova pesquisa.
                </td>
               </tr>
            ) : (
              filteredData.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-slate-900">{item.name}</div>
                    <div className="text-xs text-slate-500 mt-1">{item.type}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-slate-900">{item.city}, {item.state}</div>
                        <div className="text-xs text-slate-500 line-clamp-1 max-w-[150px]" title={item.address}>{item.address}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 space-y-1 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Phone className="w-3 h-3 text-slate-400" />
                      <span>{item.phone}</span>
                    </div>
                    {item.whatsapp && (
                      <div className="flex items-center gap-2 text-green-600">
                        <MessageCircle className="w-3 h-3" />
                        <span className="text-xs font-medium">WhatsApp</span>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select 
                      value={item.status}
                      onChange={(e) => onUpdateStatus(item.id, e.target.value as ContactStatus)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-500 appearance-none ${getStatusColor(item.status)}`}
                    >
                      {Object.values(ContactStatus).map(status => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-6 py-4 text-right whitespace-nowrap">
                    <div className="flex justify-end gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      {item.socialLink && (
                        <a href={item.socialLink} target="_blank" rel="noreferrer" className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-blue-600 transition-colors">
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      <button 
                        onClick={() => onDelete(item.id)}
                        className="p-2 hover:bg-red-50 rounded-full text-slate-400 hover:text-red-600 transition-colors"
                        title="Excluir"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};