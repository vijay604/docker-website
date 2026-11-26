const Appointment = require('../models/Appointment');
const Client = require('../models/Client');
const Service = require('../models/Service');

// GET /api/dashboard/stats
const getDashboardStats = async (req, res, next) => {
  try {
    // Determine today's local boundaries
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    const [
      todayCount,
      scheduledCount,
      completedCount,
      cancelledCount,
      noShowCount,
      totalClients,
      totalServices,
      completedAppointments,
      todayAppointments,
    ] = await Promise.all([
      Appointment.countDocuments({
        appointmentDate: { $gte: startOfToday, $lte: endOfToday },
      }),
      Appointment.countDocuments({ status: 'Scheduled' }),
      Appointment.countDocuments({ status: 'Completed' }),
      Appointment.countDocuments({ status: 'Cancelled' }),
      Appointment.countDocuments({ status: 'No-Show' }),
      Client.countDocuments(),
      Service.countDocuments({ isActive: true }),
      Appointment.find({ status: 'Completed' }).populate('service', 'price'),
      Appointment.find({
        appointmentDate: { $gte: startOfToday, $lte: endOfToday },
      })
        .populate('client', 'fullName email phone')
        .populate('service', 'name category durationMinutes price')
        .sort({ appointmentDate: 1 })
        .limit(10),
    ]);

    // Calculate revenue from completed appointments
    const completedRevenue = completedAppointments.reduce((acc, appt) => {
      return acc + (appt.service?.price || 0);
    }, 0);

    // Calculate projected scheduled revenue
    const scheduledAppointments = await Appointment.find({ status: 'Scheduled' }).populate('service', 'price');
    const projectedRevenue = scheduledAppointments.reduce((acc, appt) => {
      return acc + (appt.service?.price || 0);
    }, 0);

    res.json({
      success: true,
      data: {
        todayAppointmentsCount: todayCount,
        scheduledCount,
        completedCount,
        cancelledCount,
        noShowCount,
        totalClients,
        totalServices,
        estimatedRevenue: completedRevenue,
        projectedRevenue,
        todaySchedule: todayAppointments,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
