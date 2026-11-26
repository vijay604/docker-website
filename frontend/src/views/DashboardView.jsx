import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Users,
  DollarSign,
  ChevronRight,
  UserCheck,
  Plus,
} from 'lucide-react';
import { api } from '../api/apiClient';
import { StatsCard } from '../components/StatsCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useToast } from '../components/Toast';

export const DashboardView = ({ onNewBooking, onEditAppointment }) => {
  const { addToast } = useToast();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchStats = async () => {
    setIsLoading(true);
    try {
      const res = await api.getDashboardStats();
      setData(res.data);
    } catch (err) {
      addToast(err.message || 'Failed to load dashboard data', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleQuickStatus = async (appointmentId, newStatus) => {
    try {
      await api.updateAppointmentStatus(appointmentId, newStatus);
      addToast(`Appointment updated to ${newStatus}`, 'success');
      fetchStats();
    } catch (err) {
      addToast(err.message || 'Failed to update status', 'error');
    }
  };

  if (isLoading) {
    return <LoadingSpinner text="Aggregating booking metrics & schedule..." />;
  }

  const stats = data?.stats || {
    todayAppointments: 0,
    scheduled: 0,
    completed: 0,
    cancelled: 0,
    totalClients: 0,
    estimatedRevenue: 0,
    completedRevenue: 0,
  };

  const todaySchedule = data?.todaySchedule || [];

  return (
    <div className="space-y-6">
      {/* Top Welcome & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Dashboard Overview</h2>
          <p className="text-xs text-slate-500">
            Real-time appointment metrics, daily agenda, and financial snapshot
          </p>
        </div>
        <button
          onClick={onNewBooking}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 active:bg-teal-800 rounded-xl transition shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Appointment</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatsCard
          title="Today's Bookings"
          value={stats.todayAppointments}
          subtitle="Scheduled for today"
          icon={CalendarCheck}
          colorScheme="teal"
        />
        <StatsCard
          title="Active Scheduled"
          value={stats.scheduled}
          subtitle="Pending service delivery"
          icon={Clock}
          colorScheme="blue"
        />
        <StatsCard
          title="Completed"
          value={stats.completed}
          subtitle="Fulfilled appointments"
          icon={CheckCircle2}
          colorScheme="emerald"
        />
        <StatsCard
          title="Cancelled"
          value={stats.cancelled}
          subtitle="Cancellations on record"
          icon={XCircle}
          colorScheme="rose"
        />
        <StatsCard
          title="Total Clients"
          value={stats.totalClients}
          subtitle="Registered customer base"
          icon={Users}
          colorScheme="purple"
        />
        <StatsCard
          title="Est. Revenue"
          value={`$${stats.estimatedRevenue.toLocaleString()}`}
          subtitle={`$${stats.completedRevenue.toLocaleString()} completed`}
          icon={DollarSign}
          colorScheme="amber"
        />
      </div>

      {/* Today's Schedule Timeline / Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Today's Appointment Schedule</h3>
            <p className="text-xs text-slate-500">
              {new Date().toLocaleDateString(undefined, {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-teal-50 text-teal-700 border border-teal-200 rounded-full">
            {todaySchedule.length} Bookings Today
          </span>
        </div>

        {todaySchedule.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <Clock className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="text-sm font-medium">No appointments scheduled for today yet.</p>
            <p className="text-xs text-slate-400 mt-1">
              Click "+ Schedule Appointment" to book your first client today.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {todaySchedule.map((apt) => {
              const start = new Date(apt.appointmentDate);
              const end = new Date(apt.endTime);
              const timeDisplay = `${start.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })} - ${end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

              return (
                <div
                  key={apt._id}
                  className="p-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
                >
                  {/* Left: Time & Client */}
                  <div className="flex items-start gap-4">
                    <div className="w-24 text-left flex-shrink-0">
                      <div className="text-xs font-bold text-slate-800">{timeDisplay}</div>
                      <div className="text-[11px] text-slate-400">
                        {apt.service?.durationMinutes} mins
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">
                          {apt.client?.fullName || 'Client'}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                            apt.status === 'Completed'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : apt.status === 'Cancelled'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-teal-50 text-teal-700 border-teal-200'
                          }`}
                        >
                          {apt.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {apt.service?.name} (${apt.service?.price}) • {apt.client?.phone}
                      </p>
                      <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                        <UserCheck className="w-3.5 h-3.5" /> Staff: {apt.staffName}
                      </p>
                    </div>
                  </div>

                  {/* Right: Quick Action Controls */}
                  <div className="flex items-center gap-2 self-end md:self-center">
                    {apt.status === 'Scheduled' && (
                      <>
                        <button
                          onClick={() => handleQuickStatus(apt._id, 'Completed')}
                          title="Mark as Completed"
                          className="px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition"
                        >
                          Mark Complete
                        </button>
                        <button
                          onClick={() => handleQuickStatus(apt._id, 'Cancelled')}
                          title="Cancel Appointment"
                          className="px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => onEditAppointment(apt)}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
