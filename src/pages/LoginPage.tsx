import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Car } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface LoginPageProps {
  role?: 'admin' | 'employee' | 'user';
  title?: string;
}

export const LoginPage: React.FC<LoginPageProps> = ({ role = 'user', title = 'Parking Pro' }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState('');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegistering) {
        await register({ email, password, name, role });
      } else {
        await login({ email, password });
      }
      navigate('/');
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md rounded-2xl bg-surface-container-lowest p-8 shadow-xl"
      >
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Car size={32} />
          </div>
          <h1 className="text-3xl font-black tracking-tighter font-headline text-on-surface">
            {title}
          </h1>
          <p className="text-sm font-bold uppercase tracking-widest text-primary mt-1">
            {role} Portal
          </p>
        </div>

        <h2 className="mb-2 text-xl font-bold text-on-surface">
          {isRegistering ? 'Create Account' : 'Welcome Back'}
        </h2>
        <p className="mb-8 text-sm text-outline">Please enter your details to continue.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegistering && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-outline mb-1">Name</label>
              <input 
                type="text" 
                className="w-full rounded-xl border-none bg-surface-container-high p-3 outline-none focus:ring-2 focus:ring-primary/20"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-outline mb-1">Email</label>
            <input 
              type="email" 
              className="w-full rounded-xl border-none bg-surface-container-high p-3 outline-none focus:ring-2 focus:ring-primary/20"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-outline mb-1">Password</label>
            <input 
              type="password" 
              className="w-full rounded-xl border-none bg-surface-container-high p-3 outline-none focus:ring-2 focus:ring-primary/20"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p className="text-sm text-error">{error}</p>}

          <button className="w-full rounded-xl bg-primary py-4 font-bold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary-container active:scale-95">
            {isRegistering ? 'Sign Up' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 flex flex-col items-center gap-2 text-sm">
          <button 
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-primary hover:underline"
          >
            {isRegistering ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
