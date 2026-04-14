import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { ParkingSpot, Reservation } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { motion } from 'motion/react';
import { TrendingUp, Users, Clock, DollarSign } from 'lucide-react';

export function AnalyticsPage() {
  const [spots, setSpots] = useState<ParkingSpot[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [spotsData, resData] = await Promise.all([
          api.spots.getAll(),
          api.reservations.getAll()
        ]);
        setSpots(spotsData);
        setReservations(resData);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statusData = [
    { name: 'Available', value: spots.filter(s => s.status === 'available' || s.status === 'ev-free').length },
    { name: 'Occupied', value: spots.filter(s => s.status === 'occupied').length },
    { name: 'Reserved', value: spots.filter(s => s.status === 'reserved').length },
    { name: 'Maintenance', value: spots.filter(s => s.status === 'maintenance').length },
  ];

  const categoryData = [
    { name: 'Standard', value: spots.filter(s => s.category === 'standard').length },
    { name: 'EV', value: spots.filter(s => s.category === 'ev-charging').length },
    { name: 'Disabled', value: spots.filter(s => s.category === 'disabled').length },
    { name: 'Premium', value: spots.filter(s => s.category === 'premium').length },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center p-20">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      <div>
        <span className="text-xs font-bold tracking-widest text-primary uppercase">Performance Insights</span>
        <h1 className="mt-1 text-4xl font-black tracking-tighter font-headline">Facility Analytics</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <AnalyticCard label="Total Spots" value={spots.length} icon={<TrendingUp size={24} />} color="bg-primary" />
        <AnalyticCard label="Active Users" value={new Set(reservations.map(r => r.userId)).size} icon={<Users size={24} />} color="bg-tertiary-container" />
        <AnalyticCard label="Avg Duration" value="2.4h" icon={<Clock size={24} />} color="bg-error" />
        <AnalyticCard label="Est. Revenue" value={`$${(reservations.length * 15).toLocaleString()}`} icon={<DollarSign size={24} />} color="bg-outline" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-surface-container-lowest p-8 rounded-3xl shadow-lg border border-outline-variant/10">
          <h3 className="text-xl font-black font-headline mb-8">Spot Status Distribution</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-8 rounded-3xl shadow-lg border border-outline-variant/10">
          <h3 className="text-xl font-black font-headline mb-8">Category Capacity</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 600 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 600 }} />
                <Tooltip cursor={{ fill: '#f3f4f6' }} />
                <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function AnalyticCard({ label, value, icon, color }: { label: string, value: string | number, icon: React.ReactNode, color: string }) {
  return (
    <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-outline-variant/10 flex items-center gap-6">
      <div className={`h-14 w-14 rounded-xl ${color} text-white flex items-center justify-center shadow-lg`}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-bold text-outline uppercase tracking-widest">{label}</p>
        <p className="text-2xl font-black text-on-surface">{value}</p>
      </div>
    </div>
  );
}
