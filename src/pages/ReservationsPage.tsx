import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useReservation } from '../contexts/ReservationContext';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Clock, MapPin, XCircle, CheckCircle2 } from 'lucide-react';

export function ReservationsPage() {
  const { user, isAdmin, isEmployee } = useAuth();
  const { cancelling, spots, reservations, cancelReservation } = useReservation();
  const [confirmingCancelId, setConfirmingCancelId] = React.useState<string | null>(null);

  const activeReservations = reservations.filter(r => r.status === 'active');

  const handleCancel = async (reservation: any) => {
    const spot = spots.find(s => s.id === reservation.spotId);
    if (!spot) return;
    await cancelReservation(spot, reservation.id);
    setConfirmingCancelId(null);
  };

  return (
    <div className="p-8 space-y-8">
      <div>
        <span className="text-xs font-bold tracking-widest text-primary uppercase">Active Bookings</span>
        <h1 className="mt-1 text-4xl font-black tracking-tighter font-headline">Reservations</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {activeReservations.map((res) => {
            const spot = spots.find(s => s.id === res.spotId);
            return (
              <motion.div
                key={res.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-surface-container-lowest rounded-2xl p-6 shadow-lg border border-outline-variant/10 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                      <Calendar size={24} />
                    </div>
                    <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-bold rounded-full uppercase tracking-wider">
                      Active
                    </span>
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-black font-headline">Spot {spot?.label || '...'}</h3>
                    <p className="text-sm text-outline flex items-center gap-1">
                      <MapPin size={14} /> Floor {spot?.floor || '1'}, Section {spot?.section || 'A'}
                    </p>
                  </div>

                  <div className="pt-4 space-y-2 border-t border-outline-variant/10">
                    <div className="flex items-center gap-2 text-sm">
                      <Clock size={16} className="text-outline" />
                      <span className="font-medium">Started: {new Date(res.startTime).toLocaleString()}</span>
                    </div>
                    {(isAdmin || isEmployee) && (
                      <div className="space-y-1 pt-2">
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle2 size={16} className="text-outline" />
                          <span className="font-medium text-xs">Owner: {(res as any).userName || 'Unknown'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm pl-6">
                          <span className="text-xs text-outline">{(res as any).userEmail || ''}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6 space-y-2">
                  {confirmingCancelId === res.id ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => setConfirmingCancelId(null)}
                        className="flex-1 py-3 rounded-xl bg-surface-container-high text-outline font-bold text-sm transition-all hover:bg-surface-container-highest"
                      >
                        No, Keep
                      </button>
                      <button
                        onClick={() => handleCancel(res)}
                        disabled={cancelling}
                        className="flex-[2] py-3 rounded-xl bg-error text-white font-bold text-sm shadow-lg shadow-error/20 transition-all hover:bg-error/80 disabled:opacity-50"
                      >
                        {cancelling ? 'Processing...' : 'Yes, Cancel'}
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmingCancelId(res.id)}
                      disabled={cancelling}
                      className="w-full py-3 rounded-xl bg-error/10 text-error font-bold flex items-center justify-center gap-2 hover:bg-error hover:text-white transition-all disabled:opacity-50"
                    >
                      <XCircle size={18} />
                      Cancel Reservation
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {activeReservations.length === 0 && (
          <div className="col-span-full py-20 text-center rounded-2xl border-2 border-dashed border-outline/20">
            <p className="text-outline font-medium">No active reservations found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
