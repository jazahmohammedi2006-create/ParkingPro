import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';
import { Save, Image as ImageIcon, Database } from 'lucide-react';

export const CMSPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const [screens, setScreens] = useState<any[]>([]);
  const [selectedScreen, setSelectedScreen] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await api.screens.getAll();
        setScreens(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedScreen) return;
    try {
      await api.screens.update(selectedScreen);
      const data = await api.screens.getAll();
      setScreens(data);
    } catch (err) {
      console.error("Failed to update content:", err);
    }
  };

  if (!isAdmin) return <div className="p-20 text-center font-bold text-error">Access Denied</div>;

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-black tracking-tighter font-headline">Content Management</h1>
      </div>
      
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-widest text-outline px-2">Screens</h2>
          <div className="space-y-2">
            {screens.map(screen => (
              <button
                key={screen.id}
                onClick={() => setSelectedScreen(screen)}
                className={`w-full rounded-xl p-4 text-left transition-all ${
                  selectedScreen?.id === screen.id 
                    ? 'bg-primary text-white shadow-lg' 
                    : 'bg-surface-container-lowest hover:bg-surface-container'
                }`}
              >
                <p className="font-bold">{screen.title}</p>
                <p className="text-xs opacity-70">{screen.id}</p>
              </button>
            ))}
            <button 
              onClick={() => setSelectedScreen({ id: 'new-' + Date.now(), title: '', description: '', imageUrl: '' })}
              className="w-full rounded-xl border-2 border-dashed border-outline/20 p-4 text-outline hover:bg-surface-container"
            >
              + Add New Screen
            </button>
          </div>
        </div>

        <div className="lg:col-span-8">
          {selectedScreen ? (
            <motion.form 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              onSubmit={handleSave} 
              className="space-y-6 rounded-2xl bg-surface-container-lowest p-8 shadow-xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-black font-headline">Edit: {selectedScreen.title || 'New Screen'}</h2>
                <button type="submit" className="flex items-center gap-2 rounded-lg bg-primary px-6 py-2 font-bold text-white shadow-lg hover:bg-primary-container">
                  <Save size={18} />
                  Save Changes
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-outline mb-1">Screen ID</label>
                    <input 
                      className="w-full rounded-xl border-none bg-surface-container-high p-3 outline-none focus:ring-2 focus:ring-primary/20"
                      value={selectedScreen.id}
                      onChange={e => setSelectedScreen({ ...selectedScreen, id: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-outline mb-1">Title</label>
                    <input 
                      className="w-full rounded-xl border-none bg-surface-container-high p-3 outline-none focus:ring-2 focus:ring-primary/20"
                      value={selectedScreen.title}
                      onChange={e => setSelectedScreen({ ...selectedScreen, title: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-outline mb-1">Description</label>
                    <textarea 
                      rows={4}
                      className="w-full rounded-xl border-none bg-surface-container-high p-3 outline-none focus:ring-2 focus:ring-primary/20"
                      value={selectedScreen.description}
                      onChange={e => setSelectedScreen({ ...selectedScreen, description: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-outline mb-1">Image URL</label>
                    <input 
                      className="w-full rounded-xl border-none bg-surface-container-high p-3 outline-none focus:ring-2 focus:ring-primary/20"
                      value={selectedScreen.imageUrl}
                      onChange={e => setSelectedScreen({ ...selectedScreen, imageUrl: e.target.value })}
                    />
                  </div>
                  <div className="aspect-video rounded-xl bg-surface-container-high overflow-hidden flex items-center justify-center border-2 border-dashed border-outline/20">
                    {selectedScreen.imageUrl ? (
                      <img src={selectedScreen.imageUrl} className="w-full h-full object-cover" alt="Preview" />
                    ) : (
                      <div className="text-center text-outline">
                        <ImageIcon size={48} className="mx-auto mb-2 opacity-20" />
                        <p className="text-xs">Image Preview</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.form>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-2xl border-2 border-dashed border-outline/20 text-outline">
              Select a screen to manage its content
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
