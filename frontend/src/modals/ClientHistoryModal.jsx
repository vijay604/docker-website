import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, DollarSign, UserCheck, CalendarX2 } from 'lucide-react';
import { api } from '../api/apiClient';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const ClientHistoryModal = ({ isOpen, client, onClose }) => {
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !client?._id) return;

    const fetchHistory = async () => {
      setIsLoading(true);
      try {
        const res = await api.getClientAppointments(client._id);
        setHistory(res.data || []);
      } catch (err) {
        console.error('Failed to load client history:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, [isOpen, client]);

  if (!isOpen || !client) return null;

  const getStatusBadge = (status) => {
    const map = {
      Scheduled: 'bg-teal-50 text-teal-700 border-teal-200',
      Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
      'No-Show': 'bg-slate-100 text-slate-600 border-slate-200',
    };
    return (
      <span
        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
          map[status] || 'bg-slate-50 text-slate-700 border-slate-200'
        }`}
      >
        {status}
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden max-h-[85vh] flex flex-col transform animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{client.fullName}'s Booking History</h2>
            <p className="text-xs text-slate-500">
              {client.email} • {client.phone}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 rounded-lg p-1 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* History List */}
        <div className="overflow-y-auto p-6 space-y-3 flex-1">
          {isLoading ? (
            <LoadingSpinner text="Loading appointment history..." />
          ) : history.length === 0 ? (
            <div className="py-12 text-center text-slate-500">
              <CalendarX2 className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-medium">No appointments on record for this client yet.</p>
            </div>
          ) : (
            history.map((apt) => {
              const startDate = new Date(apt.appointmentDate);
              const endDate = new Date(apt.endTime);
              return (
                <div
                  key={apt._id}
                  className="p-4 rounded-xl border border-slate-200/80 bg-white hover:border-slate-300 transition shadow-sm space-y-2"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold text-slate-800 text-sm">
                        {apt.service?.name || 'Service'}
                      </h4>
                      <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                        <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                        Staff: {apt.staffName}
                      </p>
                    </div>
                    {getStatusBadge(apt.status)}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1 border-t border-slate-100">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {startDate.toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                      {endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {apt.service?.price !== undefined && (
                      <span className="flex items-center gap-0.5 font-semibold text-slate-700">
                        <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                        {apt.service.price}
                      </span>
                    )}
                  </div>

                  {apt.notes && (
                    <p className="text-xs text-slate-500 italic bg-slate-50 p-2 rounded-lg">
                      "{apt.notes}"
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
