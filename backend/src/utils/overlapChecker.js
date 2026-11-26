const Appointment = require('../models/Appointment');

/**
 * Checks if a proposed appointment time overlaps with an existing Scheduled appointment for the given staff.
 *
 * @param {Object} params
 * @param {string} params.staffName - The staff member assigned
 * @param {Date} params.appointmentDate - Start time
 * @param {Date} params.endTime - End time
 * @param {string} [params.excludeAppointmentId] - ID of appointment being updated to exclude
 * @returns {Promise<{ hasConflict: boolean, conflictingAppointment?: Object }>}
 */
const checkSlotOverlap = async ({
  staffName,
  appointmentDate,
  endTime,
  excludeAppointmentId = null,
}) => {
  const query = {
    staffName: new RegExp(`^${staffName.trim()}$`, 'i'),
    status: 'Scheduled',
    appointmentDate: { $lt: endTime },
    endTime: { $gt: appointmentDate },
  };

  if (excludeAppointmentId) {
    query._id = { $ne: excludeAppointmentId };
  }

  const conflictingAppointment = await Appointment.findOne(query)
    .populate('client', 'fullName email phone')
    .populate('service', 'name durationMinutes price');

  return {
    hasConflict: !!conflictingAppointment,
    conflictingAppointment,
  };
};

module.exports = { checkSlotOverlap };
