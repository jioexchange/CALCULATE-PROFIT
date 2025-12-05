import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartDataPoint } from '../types';

interface ChartsProps {
  data: ChartDataPoint[];
  isDark: boolean; // Prop kept for interface compatibility, though we are now dark/green by default
}

export const ResultChart: React.FC<ChartsProps> = ({ data }) => {
  if (!data || data.length === 0) return null;

  return (
    <div className="h-64 w-full mt-6">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{
            top: 10,
            right: 10,
            left: -20,
            bottom: 0,
          }}
        >
          <defs>
            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#34d399" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#34d399" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorInvested" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#065f46" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#065f46" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#064e3b" vertical={false} />
          <XAxis 
            dataKey="name" 
            stroke="#6ee7b7" 
            tick={{fontSize: 10, fill: '#6ee7b7'}}
            axisLine={false}
            tickLine={false}
          />
          <YAxis 
            stroke="#6ee7b7" 
            tick={{fontSize: 10, fill: '#6ee7b7'}}
            tickFormatter={(value) => `${value / 1000}k`}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'rgba(6, 78, 59, 0.9)', 
              borderColor: '#34d399',
              borderRadius: '12px',
              color: '#fff',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)'
            }}
            itemStyle={{ color: '#fff' }}
            labelStyle={{ color: '#34d399', fontWeight: 'bold' }}
          />
          <Area 
            type="monotone" 
            dataKey="value" 
            stackId="1" 
            stroke="#34d399" 
            strokeWidth={3}
            fill="url(#colorValue)" 
            name="Total Value"
            animationDuration={1500}
          />
          <Area 
            type="monotone" 
            dataKey="invested" 
            stackId="2" 
            stroke="#059669" 
            strokeWidth={2}
            strokeDasharray="5 5"
            fill="url(#colorInvested)" 
            name="Invested"
            animationDuration={1500}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};