import React, { useState } from 'react';
import { ToastProvider } from './components/Toast';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './views/DashboardView';
import { AppointmentsView } from './views/AppointmentsView';
import { ClientsView } from './views/ClientsView';
import { ServicesView } from './views/ServicesView';
import { AppointmentModal } from './modals/AppointmentModal';
import { ClientModal } from './modals/ClientModal';
import { ServiceModal } from './modals/ServiceModal';

function MainApp() {
  const [currentTab, setCurrentTab] = useState('dashboard');

  // Appointment Modal
  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);

  // Client Modal
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);

  // Service Modal
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);

  // Key to force refresh active view on modal success
  const [refreshKey, setRefreshKey] = useState(0);

  const triggerRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  // Appointment Handlers
  const handleOpenNewAppointment = () => {
    setEditingAppointment(null);
    setIsAppointmentModalOpen(true);
  };

  const handleEditAppointment = (appointment) => {
    setEditingAppointment(appointment);
    setIsAppointmentModalOpen(true);
  };

  // Client Handlers
  const handleOpenNewClient = () => {
    setEditingClient(null);
    setIsClientModalOpen(true);
  };

  const handleEditClient = (client) => {
    setEditingClient(client);
    setIsClientModalOpen(true);
  };

  const handleBookForClient = (client) => {
    setEditingAppointment({ client: client._id });
    setIsAppointmentModalOpen(true);
  };

  // Service Handlers
  const handleOpenNewService = () => {
    setEditingService(null);
    setIsServiceModalOpen(true);
  };

  const handleEditService = (service) => {
    setEditingService(service);
    setIsServiceModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Header */}
      <Navbar onQuickBook={handleOpenNewAppointment} />

      <div className="flex-1 flex flex-col md:flex-row">
        {/* Navigation Sidebar */}
        <Sidebar currentTab={currentTab} onSelectTab={setCurrentTab} />

        {/* Dynamic Main Workspace Content */}
        <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
          {currentTab === 'dashboard' && (
            <DashboardView
              key={`dashboard-${refreshKey}`}
              onNewBooking={handleOpenNewAppointment}
              onEditAppointment={handleEditAppointment}
            />
          )}

          {currentTab === 'appointments' && (
            <AppointmentsView
              key={`appointments-${refreshKey}`}
              onNewBooking={handleOpenNewAppointment}
              onEditAppointment={handleEditAppointment}
            />
          )}

          {currentTab === 'clients' && (
            <ClientsView
              key={`clients-${refreshKey}`}
              onNewClient={handleOpenNewClient}
              onEditClient={handleEditClient}
              onBookForClient={handleBookForClient}
            />
          )}

          {currentTab === 'services' && (
            <ServicesView
              key={`services-${refreshKey}`}
              onNewService={handleOpenNewService}
              onEditService={handleEditService}
            />
          )}
        </main>
      </div>

      {/* Global Modals */}
      <AppointmentModal
        isOpen={isAppointmentModalOpen}
        appointment={editingAppointment}
        onClose={() => setIsAppointmentModalOpen(false)}
        onSuccess={triggerRefresh}
      />

      <ClientModal
        isOpen={isClientModalOpen}
        client={editingClient}
        onClose={() => setIsClientModalOpen(false)}
        onSuccess={triggerRefresh}
      />

      <ServiceModal
        isOpen={isServiceModalOpen}
        service={editingService}
        onClose={() => setIsServiceModalOpen(false)}
        onSuccess={triggerRefresh}
      />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <MainApp />
    </ToastProvider>
  );
}
