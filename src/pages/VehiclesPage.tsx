import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Car, Plus, Trash2, CheckCircle2, X, Loader2 } from 'lucide-react';
import { useVehicles } from '../contexts/VehicleContext';

export default function VehiclesPage() {
  const { vehicles, loading, addVehicle, deleteVehicle, setDefaultVehicle } = useVehicles();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    make: '',
    model: '',
    plate: '',
    color: '',
    isDefault: false
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await addVehicle(formData);
      setIsModalOpen(false);
      setFormData({ make: '', model: '', plate: '', color: '', isDefault: false });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-surface-on">My Vehicles</h1>
          <p className="text-outline">Manage your vehicles for faster reservations</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-bold text-white shadow-lg transition-transform hover:scale-105 active:scale-95"
        >
          <Plus size={20} />
          <span>Add Vehicle</span>
        </button>
      </header>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="animate-spin text-primary" size={48} />
        </div>
      ) : vehicles.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-outline-variant/30 bg-surface-container-low p-12 text-center">
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-surface-container-high text-outline">
            <Car size={40} />
          </div>
          <h3 className="mb-2 text-xl font-bold">No vehicles registered</h3>
          <p className="mb-6 max-w-xs text-outline">Add your vehicle details to speed up your parking reservations.</p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="rounded-full bg-primary/10 px-6 py-2 font-bold text-primary transition-colors hover:bg-primary/20"
          >
            Register your first vehicle
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {vehicles.map((vehicle) => (
            <motion.div
              key={vehicle.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`relative overflow-hidden rounded-3xl border-2 p-6 transition-all ${
                vehicle.isDefault 
                  ? 'border-primary bg-primary/5 shadow-md' 
                  : 'border-surface-container-highest bg-surface-container-low hover:border-primary/30'
              }`}
            >
              {vehicle.isDefault && (
                <div className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-[10px] font-black uppercase text-white">
                  <CheckCircle2 size={12} />
                  Default
                </div>
              )}
              
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-container-high text-primary">
                <Car size={24} />
              </div>

              <div className="mb-6">
                <h3 className="text-xl font-black">{vehicle.make} {vehicle.model}</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  <span className="rounded-lg bg-surface-container-highest px-2 py-1 text-xs font-bold text-outline uppercase tracking-wider">
                    {vehicle.plate}
                  </span>
                  <span className="rounded-lg bg-surface-container-highest px-2 py-1 text-xs font-bold text-outline">
                    {vehicle.color}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-outline-variant/20 pt-4">
                {!vehicle.isDefault && (
                  <button
                    onClick={() => setDefaultVehicle(vehicle.id)}
                    className="text-sm font-bold text-primary hover:underline"
                  >
                    Set as Default
                  </button>
                )}
                <button
                  onClick={() => {
                    deleteVehicle(vehicle.id);
                  }}
                  className="ml-auto flex h-10 w-10 items-center justify-center rounded-full text-error transition-colors hover:bg-error/10"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add Vehicle Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md overflow-hidden rounded-[2rem] bg-surface-container-lowest shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-outline-variant/10 p-6">
                <h2 className="text-2xl font-black tracking-tight">Add Vehicle</h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-container-high transition-colors hover:bg-surface-container-highest"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-outline">Make</label>
                      <input
                        required
                        type="text"
                        placeholder="e.g. Tesla"
                        value={formData.make}
                        onChange={(e) => setFormData({ ...formData, make: e.target.value })}
                        className="w-full rounded-2xl bg-surface-container-high px-4 py-3 outline-none ring-primary transition-all focus:ring-2"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-outline">Model</label>
                      <input
                        required
                        type="text"
                        placeholder="e.g. Model 3"
                        value={formData.model}
                        onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                        className="w-full rounded-2xl bg-surface-container-high px-4 py-3 outline-none ring-primary transition-all focus:ring-2"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-outline">License Plate</label>
                    <input
                      required
                      type="text"
                      placeholder="ABC-1234"
                      value={formData.plate}
                      onChange={(e) => setFormData({ ...formData, plate: e.target.value })}
                      className="w-full rounded-2xl bg-surface-container-high px-4 py-3 outline-none ring-primary transition-all focus:ring-2"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-outline">Color</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Midnight Silver"
                      value={formData.color}
                      onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                      className="w-full rounded-2xl bg-surface-container-high px-4 py-3 outline-none ring-primary transition-all focus:ring-2"
                    />
                  </div>

                  <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-surface-container-high p-4 transition-colors hover:bg-surface-container-highest">
                    <input
                      type="checkbox"
                      checked={formData.isDefault}
                      onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                      className="h-5 w-5 rounded border-outline-variant bg-surface-container-high text-primary focus:ring-primary"
                    />
                    <span className="font-bold">Set as default vehicle</span>
                  </label>
                </div>

                <div className="mt-8 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 rounded-full bg-surface-container-high py-4 font-bold transition-colors hover:bg-surface-container-highest"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary py-4 font-bold text-white shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                  >
                    {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : 'Save Vehicle'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
