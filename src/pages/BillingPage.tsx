import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';
import { CreditCard, Download, Receipt, ArrowUpRight, Wallet, History as HistoryIcon } from 'lucide-react';

export function BillingPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const txData = await api.transactions.getAll();
        setTransactions(txData);
      } catch (e) {
        console.warn("Failed to fetch transactions:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const totalSpent = transactions.reduce((acc, curr) => acc + (curr.type === 'payment' ? curr.amount : -curr.amount), 0);

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-4xl font-black tracking-tighter font-headline">Billing & Payments</h1>
        <p className="text-outline font-medium">Manage your payment methods and view transaction history</p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-6">
          <div className="relative overflow-hidden rounded-[2rem] bg-primary p-8 text-white shadow-2xl">
            <div className="relative z-10">
              <div className="flex items-center justify-between">
                <Wallet size={32} className="opacity-80" />
                <div className="h-10 w-14 rounded-lg bg-white/20 backdrop-blur-md"></div>
              </div>
              <div className="mt-12">
                <p className="text-sm font-medium opacity-60 uppercase tracking-widest">Total Balance Spent</p>
                <h2 className="mt-1 text-4xl font-black">${totalSpent.toFixed(2)}</h2>
              </div>
              <div className="mt-12 flex items-center justify-between">
                <p className="font-mono tracking-widest">**** **** **** 4242</p>
                <p className="text-sm font-bold opacity-80">12/26</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-surface-container-low p-6 border border-outline-variant/10">
            <h3 className="text-lg font-bold mb-4">Payment Methods</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-2xl bg-surface-container-lowest p-4 border border-outline-variant/5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <CreditCard size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Visa ending in 4242</p>
                    <p className="text-xs text-outline">Expires 12/26</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="rounded-[2rem] bg-surface-container-low p-8 border border-outline-variant/10 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-container-high text-on-surface-variant">
                  <HistoryIcon size={24} />
                </div>
                <h3 className="text-2xl font-black font-headline">Transaction History</h3>
              </div>
            </div>

            <div className="space-y-4">
              {transactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between rounded-2xl bg-surface-container-lowest p-4 hover:bg-surface-container-high transition-all">
                  <div className="flex items-center gap-4">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${tx.type === 'payment' ? 'bg-error/10 text-error' : 'bg-primary/10 text-primary'}`}>
                      {tx.type === 'payment' ? <ArrowUpRight size={24} /> : <Receipt size={24} />}
                    </div>
                    <div>
                      <p className="font-bold">{tx.description}</p>
                      <p className="text-xs text-outline">{new Date(tx.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-black ${tx.type === 'payment' ? 'text-on-surface' : 'text-primary'}`}>
                      {tx.type === 'payment' ? '-' : '+'}${tx.amount.toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}

              {transactions.length === 0 && (
                <div className="py-12 text-center">
                  <Receipt size={48} className="mx-auto text-outline/20 mb-4" />
                  <p className="text-outline font-medium">No transactions found.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
