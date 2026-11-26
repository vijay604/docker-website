import React, { useState, useEffect } from 'react';
import { Activity, ShieldCheck, AlertCircle, RefreshCw } from 'lucide-react';
import { api } from '../api/apiClient';

export const Navbar = ({ onQuickBook }) => {
  const [health, setHealth] = useState({ status: 'checking', connected: false });
  const [isRefreshing, setIsRefreshing] = useState(false);

  const checkHealth = async () => {
    setIsRefreshing(true);
    try {
      const res = await api.getHealth();
      setHealth({
        status: res.status || 'healthy',
        connected: res.database?.connected || false,
      });
    } catch {
      setHealth({ status: 'offline', connected: false });
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-teal-500/20">
          <Activity className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-900 leading-tight">AuraScheduler</h1>
          <p className="text-xs text-slate-500">Clinic • Salon • Studio Manager</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* API & DB Status Badge */}
        <div
          title={`Backend API & Database Connection: ${health.connected ? 'Connected' : 'Disconnected'}`}
          className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${
            health.connected
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-amber-50 border-amber-200 text-amber-700'
          }`}
        >
          {health.connected ? (
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          ) : (
            <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
          )}
          <span>{health.connected ? 'Atlas Connected' : 'DB Offline'}</span>
          <button
            onClick={checkHealth}
            disabled={isRefreshing}
            className="ml-1 text-slate-400 hover:text-slate-600"
          >
            <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Quick New Booking Button */}
        <button
          onClick={onQuickBook}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 active:bg-teal-800 rounded-xl transition shadow-sm shadow-teal-600/20"
        >
          <span>+ New Appointment</span>
        </button>
      </div>
    </header>
  );
};
