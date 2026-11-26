const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../../.env') });

const Service = require('../models/Service');
const Client = require('../models/Client');
const Appointment = require('../models/Appointment');

const sampleServices = [
  {
    name: 'General Medical Consultation',
    category: 'Clinic',
    durationMinutes: 30,
    price: 65,
    isActive: true,
  },
  {
    name: 'Comprehensive Dental Cleaning',
    category: 'Clinic',
    durationMinutes: 45,
    price: 110,
    isActive: true,
  },
  {
    name: 'Haircut & Styling',
    category: 'Salon',
    durationMinutes: 45,
    price: 45,
    isActive: true,
  },
  {
    name: 'Keratin Hair Treatment',
    category: 'Salon',
    durationMinutes: 90,
    price: 150,
    isActive: true,
  },
  {
    name: 'Deep Tissue Massage (60 min)',
    category: 'Studio',
    durationMinutes: 60,
    price: 85,
    isActive: true,
  },
  {
    name: 'Private Pilates Session',
    category: 'Studio',
    durationMinutes: 60,
    price: 75,
    isActive: true,
  },
  {
    name: 'Skin Radiance Facial',
    category: 'Salon',
    durationMinutes: 50,
    price: 90,
    isActive: true,
  },
];

const sampleClients = [
  {
    fullName: 'Sophia Martinez',
    email: 'sophia.martinez@example.com',
    phone: '+1 (555) 234-5678',
    notes: 'Prefers morning appointments, sensitive skin.',
  },
  {
    fullName: 'David Chen',
    email: 'david.chen@example.com',
    phone: '+1 (555) 345-6789',
    notes: 'Regular checkups every 6 months.',
  },
  {
    fullName: 'Emma Watson',
    email: 'emma.watson@example.com',
    phone: '+1 (555) 456-7890',
    notes: 'VIP client, prefers Dr. Elena or Stylist Marcus.',
  },
  {
    fullName: 'Marcus Vance',
    email: 'marcus.vance@example.com',
    phone: '+1 (555) 567-8901',
    notes: 'Flexible with afternoon slots.',
  },
  {
    fullName: 'Olivia Taylor',
    email: 'olivia.taylor@example.com',
    phone: '+1 (555) 678-9012',
    notes: 'First-time client referred by friend.',
  },
  {
    fullName: 'Liam Johnson',
    email: 'liam.johnson@example.com',
    phone: '+1 (555) 789-0123',
    notes: 'Athlete recovery therapy regular.',
  },
];

const seedDatabase = async () => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/booking_scheduler';

  try {
    console.log(`Connecting to database for seeding: ${mongoURI}`);
    await mongoose.connect(mongoURI);
    console.log('Connected! Purging existing records...');

    await Promise.all([
      Service.deleteMany({}),
      Client.deleteMany({}),
      Appointment.deleteMany({}),
    ]);
    console.log('Existing collections cleared.');

    // Insert Services & Clients
    const createdServices = await Service.insertMany(sampleServices);
    const createdClients = await Client.insertMany(sampleClients);
    console.log(`Seeded ${createdServices.length} services and ${createdClients.length} clients.`);

    // Build realistic sample appointments across today, tomorrow, and past days
    const now = new Date();
    const todayYear = now.getFullYear();
    const todayMonth = now.getMonth();
    const todayDate = now.getDate();

    const sampleAppointments = [
      // Today 09:00 AM - Dr. Elena (Clinic)
      {
        client: createdClients[0]._id,
        service: createdServices[0]._id,
        staffName: 'Dr. Elena Rostova',
        appointmentDate: new Date(todayYear, todayMonth, todayDate, 9, 0, 0),
        endTime: new Date(todayYear, todayMonth, todayDate, 9, 30, 0),
        status: 'Completed',
        notes: 'Follow-up blood test scheduled.',
      },
      // Today 10:00 AM - Stylist Marcus (Salon)
      {
        client: createdClients[2]._id,
        service: createdServices[2]._id,
        staffName: 'Marcus Rivera',
        appointmentDate: new Date(todayYear, todayMonth, todayDate, 10, 0, 0),
        endTime: new Date(todayYear, todayMonth, todayDate, 10, 45, 0),
        status: 'Scheduled',
        notes: 'Requested warm toner with balayage.',
      },
      // Today 11:30 AM - Therapist Chloe (Studio)
      {
        client: createdClients[5]._id,
        service: createdServices[4]._id,
        staffName: 'Chloe Bennett',
        appointmentDate: new Date(todayYear, todayMonth, todayDate, 11, 30, 0),
        endTime: new Date(todayYear, todayMonth, todayDate, 12, 30, 0),
        status: 'Scheduled',
        notes: 'Shoulder tension relief focus.',
      },
      // Today 02:00 PM - Dr. Sarah (Dental Clinic)
      {
        client: createdClients[1]._id,
        service: createdServices[1]._id,
        staffName: 'Dr. Sarah Sterling',
        appointmentDate: new Date(todayYear, todayMonth, todayDate, 14, 0, 0),
        endTime: new Date(todayYear, todayMonth, todayDate, 14, 45, 0),
        status: 'Scheduled',
        notes: 'Routine deep polish and scaling.',
      },
      // Today 03:30 PM - Stylist Marcus (Salon)
      {
        client: createdClients[4]._id,
        service: createdServices[6]._id,
        staffName: 'Marcus Rivera',
        appointmentDate: new Date(todayYear, todayMonth, todayDate, 15, 30, 0),
        endTime: new Date(todayYear, todayMonth, todayDate, 16, 20, 0),
        status: 'Scheduled',
        notes: 'Sensitive skin serum test before facial.',
      },
      // Tomorrow 10:00 AM - Chloe (Studio)
      {
        client: createdClients[3]._id,
        service: createdServices[5]._id,
        staffName: 'Chloe Bennett',
        appointmentDate: new Date(todayYear, todayMonth, todayDate + 1, 10, 0, 0),
        endTime: new Date(todayYear, todayMonth, todayDate + 1, 11, 0, 0),
        status: 'Scheduled',
        notes: 'Core strength session.',
      },
      // Yesterday - Dr. Elena (Clinic) - Completed
      {
        client: createdClients[3]._id,
        service: createdServices[0]._id,
        staffName: 'Dr. Elena Rostova',
        appointmentDate: new Date(todayYear, todayMonth, todayDate - 1, 11, 0, 0),
        endTime: new Date(todayYear, todayMonth, todayDate - 1, 11, 30, 0),
        status: 'Completed',
        notes: 'Annual physical examination completed successfully.',
      },
      // 2 days ago - Cancelled
      {
        client: createdClients[1]._id,
        service: createdServices[2]._id,
        staffName: 'Marcus Rivera',
        appointmentDate: new Date(todayYear, todayMonth, todayDate - 2, 14, 0, 0),
        endTime: new Date(todayYear, todayMonth, todayDate - 2, 14, 45, 0),
        status: 'Cancelled',
        notes: 'Client had flight delay and notified 24h prior.',
      },
    ];

    const createdAppointments = await Appointment.insertMany(sampleAppointments);
    console.log(`Successfully seeded ${createdAppointments.length} sample appointments!`);
    console.log('Seeding completed successfully.');
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Error during seeding:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seedDatabase();
