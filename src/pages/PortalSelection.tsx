import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Car, Wrench, Database, Plus } from 'lucide-react';

export function PortalSelection() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface p-4">
      <div className="w-full max-w-4xl">
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-black tracking-tighter font-headline text-on-surface mb-4">Parking Pro Portal</h1>
          <p className="text-outline font-medium">Select your access level to continue</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <PortalCard 
            to="/login/user" 
            title="User Access" 
            description="Find and reserve parking spots instantly."
            icon={<Car size={40} />}
            color="bg-primary"
          />
          <PortalCard 
            to="/login/employee" 
            title="Staff Portal" 
            description="Manage facility operations and maintenance."
            icon={<Wrench size={40} />}
            color="bg-tertiary-container"
          />
          <PortalCard 
            to="/login/admin" 
            title="Admin Control" 
            description="Full system configuration and analytics."
            icon={<Database size={40} />}
            color="bg-error"
          />
        </div>
      </div>
    </div>
  );
}

function PortalCard({ to, title, description, icon, color }: { to: string, title: string, description: string, icon: React.ReactNode, color: string }) {
  return (
    <Link to={to} className="group">
      <motion.div 
        whileHover={{ y: -10 }}
        className="h-full rounded-3xl bg-surface-container-lowest p-8 shadow-xl transition-all hover:shadow-2xl border border-outline-variant/10"
      >
        <div className={`mb-6 flex h-20 w-20 items-center justify-center rounded-2xl ${color} text-white shadow-lg`}>
          {icon}
        </div>
        <h3 className="text-2xl font-black font-headline text-on-surface mb-3">{title}</h3>
        <p className="text-outline leading-relaxed">{description}</p>
        <div className="mt-8 flex items-center gap-2 font-bold text-primary group-hover:gap-4 transition-all">
          Enter Portal <Plus size={20} />
        </div>
      </motion.div>
    </Link>
  );
}
