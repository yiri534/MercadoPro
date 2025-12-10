import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { MarketEstablishment, ContactStatus } from '../types';
import { Users, Phone, ShoppingCart, TrendingUp } from 'lucide-react';

interface DashboardProps {
  data: MarketEstablishment[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

export const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  
  // Calculate Stats
  const total = data.length;
  const contactable = data.filter(d => d.whatsapp || d.phone).length;
  const inNegotiation = data.filter(d => d.status === ContactStatus.EM_NEGOCIACAO).length;
  const clients = data.filter(d => d.status === ContactStatus.CLIENTE).length;

  // Format Helper
  const formatCount = (num: number) => num.toLocaleString('pt-BR', { minimumIntegerDigits: 2 });

  // Data for Pie Chart (Status Distribution)
  const statusData = [
    { name: 'Não Contatado', value: data.filter(d => d.status === ContactStatus.NAO_CONTATADO).length },
    { name: 'Em Negociação', value: inNegotiation },
    { name: 'Clientes', value: clients },
    { name: 'Inativo', value: data.filter(d => d.status === ContactStatus.FECHADO).length },
  ].filter(d => d.value > 0);

  // Data for Bar Chart (Type Distribution)
  const typeCount = data.reduce((acc, curr) => {
    acc[curr.type] = (acc[curr.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const barData = Object.keys(typeCount).map(key => ({
    name: key,
    count: typeCount[key]
  }));

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stat Cards */}
        <StatCard 
          title="Total Estabelecimentos" 
          value={formatCount(total)} 
          icon={<ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />} 
          bg="bg-blue-100" 
        />
        <StatCard 
          title="Contatáveis" 
          value={formatCount(contactable)} 
          icon={<Phone className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600" />} 
          bg="bg-emerald-100" 
          textColor="text-emerald-600"
        />
        <StatCard 
          title="Em Negociação" 
          value={formatCount(inNegotiation)} 
          icon={<Users className="w-5 h-5 sm:w-6 sm:h-6 text-amber-600" />} 
          bg="bg-amber-100" 
          textColor="text-amber-600"
        />
        <StatCard 
          title="Taxa de Conversão" 
          value={`${total > 0 ? ((clients / total) * 100).toFixed(1).replace('.', ',') : '0,0'}%`}
          icon={<TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-600" />} 
          bg="bg-indigo-100" 
          textColor="text-indigo-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Charts */}
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-slate-200 h-[300px] sm:h-[400px]">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Distribuição por Status</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                fill="#8884d8"
                paddingAngle={5}
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-slate-200 h-[300px] sm:h-[400px]">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Estabelecimentos por Tipo</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
              <XAxis dataKey="name" stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="#888888" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
              <Tooltip cursor={{ fill: '#f1f5f9' }} />
              <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, bg, textColor = "text-slate-900" }: { title: string, value: string | number, icon: React.ReactNode, bg: string, textColor?: string }) => (
  <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between transition-all hover:shadow-md">
    <div>
      <p className="text-xs sm:text-sm text-slate-500 font-medium">{title}</p>
      <h3 className={`text-xl sm:text-2xl font-bold ${textColor}`}>{value}</h3>
    </div>
    <div className={`${bg} p-2.5 sm:p-3 rounded-full shrink-0`}>
      {icon}
    </div>
  </div>
);