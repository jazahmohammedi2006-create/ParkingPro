import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../contexts/AuthContext';
import { Reservation, ParkingSpot } from '../types';
import { motion } from 'motion/react';
import { MapPin, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';

export function HistoryPage() {
  const { user } = useAuth();
  const [history, setHistory] = useState<Reservation[]>([]);
  const [spots, setSpots] = useState<Record<string, ParkingSpot>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const [resData, spotsData] = await Promise.all([
          api.reservations.getAll(),
          api.spots.getAll()
        ]);
        setHistory(resData.filter((r: any) => r.status !== 'active'));
        const spotsMap: Record<string, ParkingSpot> = {};
        spotsData.forEach((s: any) => spotsMap[s.id] = s);
        setSpots(spotsMap);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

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
        <span className="text-xs font-bold tracking-widest text-primary uppercase">Past Activity</span>
        <h1 className="mt-1 text-4xl font-black tracking-tighter font-headline">Reservation History</h1>
      </div>

      <div className="overflow-hidden rounded-2xl bg-surface-container-lowest shadow-lg border border-outline-variant/10">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-container-low">
              <th className="px-6 py-4 text-xs font-black tracking-widest text-outline uppercase">Spot</th>
              <th className="px-6 py-4 text-xs font-black tracking-widest text-outline uppercase">Date & Time</th>
              <th className="px-6 py-4 text-xs font-black tracking-widest text-outline uppercase">Status</th>
              <th className="px-6 py-4 text-xs font-black tracking-widest text-outline uppercase">Duration</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/10">
            {history.map((res) => {
              const spot = spots[res.spotId];
              return (
                <motion.tr 
                  key={res.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-surface-container-low transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded bg-surface-container-high flex items-center justify-center text-primary">
                        <MapPin size={16} />
                      </div>
                      <div>
                        <p className="font-bold">Spot {spot?.label || '...'}</p>
                        <p className="text-[10px] text-outline uppercase">Floor {spot?.floor || '1'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Clock size={14} className="text-outline" />
                      {new Date(res.startTime).toLocaleString()}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      res.status === 'completed' ? 'bg-primary/10 text-primary' : 'bg-error/10 text-error'
                    }`}>
                      {res.status === 'completed' ? <CheckCircle2 size={10} /> : <AlertCircle size={10} />}
                      {res.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-outline">
                    {res.endTime ? 'Finished' : 'N/A'}
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
        
        {history.length === 0 && (
          <div className="py-20 text-center text-outline">
            No history records found.
          </div>
        )}
      </div>
    </div>
  );
}
