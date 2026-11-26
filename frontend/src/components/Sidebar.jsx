import React from 'react';
import { LayoutDashboard, Calendar, Users, Sparkles } from 'lucide-react';

export const Sidebar = ({ currentTab, onSelectTab }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'clients', label: 'Clients Directory', icon: Users },
    { id: 'services', label: 'Services Catalog', icon: Sparkles },
  ];

  return (
    <aside className="w-64 flex-shrink-0 bg-white border-r border-slate-200/80 min-h-[calc(100vh-65px)] p-4 flex flex-col justify-between">
      <div className="space-y-1">
        <div className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-slate-400">
          Navigation
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-teal-50 text-teal-700 font-bold shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-teal-600' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 text-xs text-slate-500 space-y-2">
        <div className="font-semibold text-slate-700">Production Ready</div>
        <p>Zero double-booking conflict engine enabled.</p>
        <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-400">
          v1.0.0 • React + Express + Atlas
        </div>
      </div>
    </aside>
  );
};
