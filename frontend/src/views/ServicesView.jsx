import React, { useState, useEffect } from 'react';
import { Sparkles, Plus, Clock, DollarSign, Edit2, Trash2, CheckCircle2, XCircle } from 'lucide-react';
import { api } from '../api/apiClient';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ConfirmModal } from '../components/ConfirmModal';
import { useToast } from '../components/Toast';

export const ServicesView = ({ onNewService, onEditService }) => {
  const { addToast } = useToast();
  const [services, setServices] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchServices = async () => {
    setIsLoading(true);
    try {
      const res = await api.getServices();
      setServices(res.data || []);
    } catch (err) {
      addToast(err.message || 'Failed to fetch services', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const toggleServiceStatus = async (service) => {
    try {
      const updated = await api.updateService(service._id, {
        isActive: !service.isActive,
      });
      addToast(
        `Service marked as ${!service.isActive ? 'Active' : 'Inactive'}`,
        'success'
      );
      fetchServices();
    } catch (err) {
      addToast(err.message || 'Failed to update service status', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await api.deleteService(deleteTarget._id);
      addToast('Service removed from catalog', 'success');
      setDeleteTarget(null);
      fetchServices();
    } catch (err) {
      addToast(err.message || 'Failed to delete service', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const categories = ['All', ...new Set(services.map((s) => s.category))];

  const filteredServices =
    selectedCategory === 'All'
      ? services
      : services.filter((s) => s.category === selectedCategory);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Services Catalog</h2>
          <p className="text-xs text-slate-500">
            Define consultation types, treatments, durations, and pricing across your practice
          </p>
        </div>
        <button
          onClick={onNewService}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 active:bg-teal-800 rounded-xl transition shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Service</span>
        </button>
      </div>

      {/* Category Pills Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
              selectedCategory === cat
                ? 'bg-teal-600 border-teal-600 text-white shadow-sm'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Services Grid */}
      {isLoading ? (
        <LoadingSpinner text="Loading service catalog..." />
      ) : filteredServices.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80">
          <Sparkles className="w-12 h-12 mx-auto text-slate-300 mb-2" />
          <h4 className="text-sm font-bold text-slate-800">No services found</h4>
          <p className="text-xs text-slate-500 mt-1">
            Add services to begin taking bookings.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredServices.map((service) => (
            <div
              key={service._id}
              className={`p-5 bg-white rounded-2xl border transition shadow-sm space-y-4 flex flex-col justify-between ${
                service.isActive ? 'border-slate-200/80 hover:shadow-md' : 'border-slate-200 opacity-60 bg-slate-50/50'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
                    {service.category}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onEditService(service)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition"
                      title="Edit Service"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(service)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                      title="Delete Service"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="font-bold text-slate-900 text-base mt-2.5">{service.name}</h3>

                <div className="flex items-center gap-4 mt-3 text-xs text-slate-600">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{service.durationMinutes} mins</span>
                  </div>
                  <div className="flex items-center gap-1 font-bold text-slate-900">
                    <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                    <span>${service.price}</span>
                  </div>
                </div>
              </div>

              {/* Toggle Active Status */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <span
                  className={`text-xs font-semibold flex items-center gap-1.5 ${
                    service.isActive ? 'text-emerald-700' : 'text-slate-400'
                  }`}
                >
                  {service.isActive ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Active
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3.5 h-3.5 text-slate-400" /> Inactive
                    </>
                  )}
                </span>

                <button
                  onClick={() => toggleServiceStatus(service)}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold border transition ${
                    service.isActive
                      ? 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                  }`}
                >
                  {service.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Service"
        message={`Are you sure you want to remove "${
          deleteTarget?.name || 'this service'
        }" from the catalog?`}
        confirmText="Delete Service"
        isDestructive={true}
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
