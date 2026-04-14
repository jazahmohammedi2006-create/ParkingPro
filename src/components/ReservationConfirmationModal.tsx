import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, Clock, CreditCard, Zap, ParkingCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { ParkingSpot } from '../types';

interface ReservationConfirmationModalProps {
  spot: ParkingSpot | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  loading: boolean;
}

export function ReservationConfirmationModal({ spot, isOpen, onClose, onConfirm, loading }: ReservationConfirmationModalProps) {
  const [paymentStep, setPaymentStep] = useState<'details' | 'processing' | 'success'>('details');

  if (!spot) return null;

  const startTime = new Date();
  const formattedTime = startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const formattedDate = startTime.toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' });

  const handleConfirm = async () => {
    setPaymentStep('processing');
    // Simulate payment delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    setPaymentStep('success');
    // Simulate success display delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    await onConfirm();
    setPaymentStep('details');
  };

  const handleClose = () => {
    setPaymentStep('details');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md overflow-hidden rounded-3xl bg-surface-container-lowest shadow-2xl"
          >
            <div className="bg-primary p-6 text-white">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-black font-headline">
                  {paymentStep === 'details' ? 'Confirm Booking' : paymentStep === 'processing' ? 'Processing Payment' : 'Payment Successful'}
                </h2>
                <button onClick={handleClose} className="rounded-full bg-white/20 p-1.5 hover:bg-white/30 transition-colors">
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {paymentStep === 'details' ? (
                <>
                  <div className="flex items-center gap-4 rounded-2xl bg-surface-container-low p-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      {spot.category === 'ev-charging' ? <Zap size={24} /> : <ParkingCircle size={24} />}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-outline uppercase tracking-widest">Selected Spot</p>
                      <p className="text-lg font-black">Spot {spot.label}</p>
                      <p className="text-xs text-outline capitalize">{spot.category.replace('-', ' ')} • Floor {spot.floor}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3 text-sm">
                      <div className="text-primary"><Calendar size={18} /></div>
                      <div className="flex-1">
                        <p className="font-bold text-on-surface">Date</p>
                        <p className="text-outline">{formattedDate}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <div className="text-primary"><Clock size={18} /></div>
                      <div className="flex-1">
                        <p className="font-bold text-on-surface">Start Time</p>
                        <p className="text-outline">{formattedTime} (Immediate)</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <div className="text-primary"><CreditCard size={18} /></div>
                      <div className="flex-1">
                        <p className="font-bold text-on-surface">Estimated Cost</p>
                        <p className="text-outline">${spot.hourlyRate.toFixed(2)} per hour</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button 
                      onClick={handleClose}
                      className="flex-1 rounded-xl border-2 border-outline-variant/20 py-3 font-bold text-outline transition-all hover:bg-surface-container active:scale-95"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleConfirm}
                      disabled={loading}
                      className="flex-[2] rounded-xl bg-primary py-3 font-bold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary-container active:scale-95 disabled:opacity-50"
                    >
                      {loading ? 'Confirming...' : 'Pay & Confirm'}
                    </button>
                  </div>
                </>
              ) : paymentStep === 'processing' ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-4">
                  <Loader2 className="h-16 w-16 animate-spin text-primary" />
                  <p className="font-bold text-outline">Simulating secure payment...</p>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 space-y-4">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary"
                  >
                    <CheckCircle2 size={48} />
                  </motion.div>
                  <p className="text-xl font-black">Payment Confirmed!</p>
                  <p className="text-sm text-outline text-center">Your reservation is being finalized.</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
