import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Filter,
  Plus,
  Trash2,
  Edit2,
  UserCheck,
  Clock,
  DollarSign,
  AlertCircle,
} from 'lucide-react';
import { api } from '../api/apiClient';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ConfirmModal } from '../components/ConfirmModal';
import { useToast } from '../components/Toast';

export const AppointmentsView = ({ onNewBooking, onEditAppointment }) => {
  const { addToast } = useToast();
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [filterDate, setFilterDate] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterStaff, setFilterStaff] = useState('');

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchAppointments = async () => {
    setIsLoading(true);
    try {
      const res = await api.getAppointments({
        date: filterDate || undefined,
        status: filterStatus || undefined,
        staffName: filterStaff || undefined,
      });
      setAppointments(res.data || []);
    } catch (err) {
      addToast(err.message || 'Failed to fetch appointments', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [filterDate, filterStatus, filterStaff]);

  const handleStatusChange = async (appointmentId, newStatus) => {
    try {
      await api.updateAppointmentStatus(appointmentId, newStatus);
      addToast(`Status updated to ${newStatus}`, 'success');
      fetchAppointments();
    } catch (err) {
      addToast(err.message || 'Failed to update status', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await api.deleteAppointment(deleteTarget._id);
      addToast('Appointment deleted', 'success');
      setDeleteTarget(null);
      fetchAppointments();
    } catch (err) {
      addToast(err.message || 'Failed to delete appointment', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const clearFilters = () => {
    setFilterDate('');
    setFilterStatus('');
    setFilterStaff('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Appointments Manager</h2>
          <p className="text-xs text-slate-500">
            View, filter, edit, and organize scheduled bookings across all staff
          </p>
        </div>
        <button
          onClick={onNewBooking}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 active:bg-teal-800 rounded-xl transition shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>New Appointment</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          <Filter className="w-4 h-4 text-slate-400" />
          Filters:
        </div>

        {/* Date Filter */}
        <input
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
        />

        {/* Status Filter */}
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
        >
          <option value="">All Statuses</option>
          <option value="Scheduled">Scheduled</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
          <option value="No-Show">No-Show</option>
        </select>

        {/* Staff Filter */}
        <input
          type="text"
          placeholder="Filter by staff name..."
          value={filterStaff}
          onChange={(e) => setFilterStaff(e.target.value)}
          className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
        />

        {(filterDate || filterStatus || filterStaff) && (
          <button
            onClick={clearFilters}
            className="text-xs font-medium text-teal-600 hover:text-teal-800 px-2 py-1 rounded-lg hover:bg-teal-50 transition"
          >
            Reset Filters
          </button>
        )}

        <div className="ml-auto text-xs font-medium text-slate-500">
          Showing <span className="font-bold text-slate-800">{appointments.length}</span> appointments
        </div>
      </div>

      {/* Appointments List / Table */}
      {isLoading ? (
        <LoadingSpinner text="Loading appointment bookings..." />
      ) : appointments.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80">
          <Calendar className="w-12 h-12 mx-auto text-slate-300 mb-2" />
          <h4 className="text-sm font-bold text-slate-800">No appointments found</h4>
          <p className="text-xs text-slate-500 mt-1">
            Try adjusting your search criteria or schedule a new appointment.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Client</th>
                  <th className="px-5 py-3.5">Service Details</th>
                  <th className="px-5 py-3.5">Date & Slot</th>
                  <th className="px-5 py-3.5">Assigned Staff</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {appointments.map((apt) => {
                  const start = new Date(apt.appointmentDate);
                  const end = new Date(apt.endTime);

                  return (
                    <tr key={apt._id} className="hover:bg-slate-50/70 transition">
                      {/* Client */}
                      <td className="px-5 py-4">
                        <div className="font-bold text-slate-900">
                          {apt.client?.fullName || 'Deleted Client'}
                        </div>
                        <div className="text-xs text-slate-400">
                          {apt.client?.phone || apt.client?.email || 'N/A'}
                        </div>
                      </td>

                      {/* Service */}
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-800">
                          {apt.service?.name || 'Deleted Service'}
                        </div>
                        <div className="text-xs text-slate-500 flex items-center gap-2">
                          <span>{apt.service?.category}</span>
                          <span>•</span>
                          <span className="font-medium text-slate-700">
                            ${apt.service?.price}
                          </span>
                        </div>
                      </td>

                      {/* Date & Time */}
                      <td className="px-5 py-4">
                        <div className="font-medium text-slate-800">
                          {start.toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </div>
                        <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                          {end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>

                      {/* Staff */}
                      <td className="px-5 py-4">
                        <div className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-teal-600" />
                          {apt.staffName}
                        </div>
                      </td>

                      {/* Status Dropdown */}
                      <td className="px-5 py-4">
                        <select
                          value={apt.status}
                          onChange={(e) => handleStatusChange(apt._id, e.target.value)}
                          className={`text-xs font-semibold rounded-lg px-2.5 py-1 border transition ${
                            apt.status === 'Completed'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : apt.status === 'Cancelled'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : apt.status === 'No-Show'
                              ? 'bg-slate-100 text-slate-600 border-slate-200'
                              : 'bg-teal-50 text-teal-700 border-teal-200'
                          }`}
                        >
                          <option value="Scheduled">Scheduled</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                          <option value="No-Show">No-Show</option>
                        </select>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => onEditAppointment(apt)}
                            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition"
                            title="Edit Appointment"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(apt)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Delete Appointment"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Appointment"
        message={`Are you sure you want to permanently delete the appointment for ${
          deleteTarget?.client?.fullName || 'this client'
        }? This action cannot be undone.`}
        confirmText="Delete Appointment"
        isDestructive={true}
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
