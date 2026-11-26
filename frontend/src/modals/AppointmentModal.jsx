import React, { useState, useEffect, useMemo } from 'react';
import { X, Clock, Calendar, User, Briefcase, FileText, AlertTriangle } from 'lucide-react';
import { api } from '../api/apiClient';
import { useToast } from '../components/Toast';

export const AppointmentModal = ({
  isOpen,
  appointment = null, // null for create, object for edit
  onClose,
  onSuccess,
}) => {
  const { addToast } = useToast();

  const [clients, setClients] = useState([]);
  const [services, setServices] = useState([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [conflictError, setConflictError] = useState(null);

  // Form State
  const [clientId, setClientId] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [staffName, setStaffName] = useState('Marcus Rivera');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [status, setStatus] = useState('Scheduled');
  const [notes, setNotes] = useState('');

  // Default suggested staff members
  const suggestedStaff = [
    'Marcus Rivera',
    'Dr. Elena Rostova',
    'Chloe Bennett',
    'Dr. Sarah Sterling',
    'General Staff',
  ];

  // Helper to format ISO to datetime-local input format (YYYY-MM-DDTHH:mm)
  const formatForInput = (dateObj) => {
    const pad = (n) => String(n).padStart(2, '0');
    const y = dateObj.getFullYear();
    const m = pad(dateObj.getMonth() + 1);
    const d = pad(dateObj.getDate());
    const h = pad(dateObj.getHours());
    const min = pad(dateObj.getMinutes());
    return `${y}-${m}-${d}T${h}:${min}`;
  };

  useEffect(() => {
    if (!isOpen) {
      setConflictError(null);
      return;
    }

    const loadOptions = async () => {
      setIsLoadingOptions(true);
      try {
        const [clientsRes, servicesRes] = await Promise.all([
          api.getClients(),
          api.getServices(),
        ]);
        setClients(clientsRes.data || []);
        setServices(servicesRes.data || []);

        if (appointment) {
          // Edit mode
          setClientId(appointment.client?._id || appointment.client || '');
          setServiceId(appointment.service?._id || appointment.service || '');
          setStaffName(appointment.staffName || 'General Staff');
          setStatus(appointment.status || 'Scheduled');
          setNotes(appointment.notes || '');

          if (appointment.appointmentDate) {
            setAppointmentDate(formatForInput(new Date(appointment.appointmentDate)));
          }
        } else {
          // Create mode defaults
          setClientId(clientsRes.data?.[0]?._id || '');
          setServiceId(servicesRes.data?.[0]?._id || '');
          setStaffName('Marcus Rivera');
          setStatus('Scheduled');
          setNotes('');

          // Set default start time to tomorrow at 10:00 AM
          const defaultDate = new Date();
          defaultDate.setDate(defaultDate.getDate() + 1);
          defaultDate.setHours(10, 0, 0, 0);
          setAppointmentDate(formatForInput(defaultDate));
        }
      } catch (err) {
        addToast(err.message || 'Failed to load clients or services', 'error');
      } finally {
        setIsLoadingOptions(false);
      }
    };

    loadOptions();
  }, [isOpen, appointment, addToast]);

  // Selected service object
  const selectedService = useMemo(() => {
    return services.find((s) => s._id === serviceId);
  }, [services, serviceId]);

  // Auto-calculated End Time
  const calculatedEndTime = useMemo(() => {
    if (!appointmentDate || !selectedService?.durationMinutes) return null;
    const start = new Date(appointmentDate);
    if (isNaN(start.getTime())) return null;
    const end = new Date(start.getTime() + selectedService.durationMinutes * 60000);
    return end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }, [appointmentDate, selectedService]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setConflictError(null);

    if (!clientId) {
      addToast('Please select a client', 'warning');
      return;
    }
    if (!serviceId) {
      addToast('Please select a service', 'warning');
      return;
    }
    if (!appointmentDate) {
      addToast('Please choose an appointment date and time', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        client: clientId,
        service: serviceId,
        staffName: staffName.trim() || 'General Staff',
        appointmentDate: new Date(appointmentDate).toISOString(),
        notes: notes.trim(),
        status,
      };

      if (appointment?._id) {
        await api.updateAppointment(appointment._id, payload);
        addToast('Appointment updated successfully', 'success');
      } else {
        await api.createAppointment(payload);
        addToast('Appointment scheduled successfully', 'success');
      }

      onSuccess();
      onClose();
    } catch (err) {
      if (err.status === 409) {
        // Slot overlap conflict
        setConflictError(err.message);
      } else {
        addToast(err.message || 'Failed to save appointment', 'error');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden max-h-[90vh] flex flex-col transform animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {appointment ? 'Edit Appointment' : 'Schedule New Appointment'}
            </h2>
            <p className="text-xs text-slate-500">
              Manage slot scheduling with instant conflict prevention
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 rounded-lg p-1 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Conflict Warning Banner */}
        {conflictError && (
          <div className="mx-6 mt-4 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-3 animate-in fade-in">
            <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <span className="font-bold block text-sm mb-0.5">Booking Slot Conflict</span>
              {conflictError}
            </div>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4 flex-1">
          {isLoadingOptions ? (
            <div className="py-12 text-center text-sm text-slate-500">Loading options...</div>
          ) : (
            <>
              {/* Client Selection */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  Client *
                </label>
                <select
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition"
                >
                  <option value="" disabled>Select a client</option>
                  {clients.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.fullName} ({c.email})
                    </option>
                  ))}
                </select>
              </div>

              {/* Service Selection */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                  Service *
                </label>
                <select
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition"
                >
                  <option value="" disabled>Select a service</option>
                  {services.map((s) => (
                    <option key={s._id} value={s._id} disabled={!s.isActive}>
                      [{s.category}] {s.name} - {s.durationMinutes} mins (${s.price})
                      {!s.isActive ? ' (Inactive)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Staff Member */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Assigned Staff *
                </label>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={staffName}
                    onChange={(e) => setStaffName(e.target.value)}
                    required
                    placeholder="e.g. Dr. Elena Rostova or Marcus Rivera"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition"
                  />
                  <div className="flex flex-wrap gap-1.5 text-xs">
                    <span className="text-slate-400 py-0.5">Quick picks:</span>
                    {suggestedStaff.map((staff) => (
                      <button
                        type="button"
                        key={staff}
                        onClick={() => setStaffName(staff)}
                        className={`px-2 py-0.5 rounded-lg border text-[11px] font-medium transition ${
                          staffName === staff
                            ? 'bg-teal-50 border-teal-300 text-teal-700 font-bold'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {staff}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Date & Time Picker + Auto End Time Indicator */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Start Date & Time *
                  </label>
                  <input
                    type="datetime-local"
                    value={appointmentDate}
                    onChange={(e) => {
                      setAppointmentDate(e.target.value);
                      setConflictError(null);
                    }}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    Calculated End Time
                  </label>
                  <div className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-700 flex items-center justify-between">
                    <span>{calculatedEndTime || '--:--'}</span>
                    <span className="text-xs font-normal text-slate-400">
                      {selectedService ? `+${selectedService.durationMinutes} min` : 'Select service'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status (If editing) */}
              {appointment && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition"
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                    <option value="No-Show">No-Show</option>
                  </select>
                </div>
              )}

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  Notes / Special Instructions
                </label>
                <textarea
                  rows="2"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Client requested warm water, first-time consult, allergies..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition resize-none"
                />
              </div>
            </>
          )}

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isLoadingOptions}
              className="px-5 py-2 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 active:bg-teal-800 rounded-xl transition shadow-sm disabled:opacity-50 flex items-center gap-2"
            >
              {isSubmitting && (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              )}
              {appointment ? 'Save Changes' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
