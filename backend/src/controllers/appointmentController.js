const Appointment = require('../models/Appointment');
const Service = require('../models/Service');
const Client = require('../models/Client');
const { checkSlotOverlap } = require('../utils/overlapChecker');

// Helper to format ISO date nicely
const formatSlot = (d) => new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

// GET /api/appointments
const getAllAppointments = async (req, res, next) => {
  try {
    const { date, status, staffName, clientId } = req.query;
    const filter = {};

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      filter.appointmentDate = { $gte: startOfDay, $lte: endOfDay };
    }

    if (status) {
      filter.status = status;
    }

    if (staffName) {
      filter.staffName = new RegExp(`^${staffName.trim()}$`, 'i');
    }

    if (clientId) {
      filter.client = clientId;
    }

    const appointments = await Appointment.find(filter)
      .populate('client', 'fullName email phone')
      .populate('service', 'name category durationMinutes price')
      .sort({ appointmentDate: 1 });

    res.json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/appointments/:id
const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('client', 'fullName email phone notes')
      .populate('service', 'name category durationMinutes price');

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    res.json({ success: true, data: appointment });
  } catch (error) {
    next(error);
  }
};

// POST /api/appointments
const createAppointment = async (req, res, next) => {
  try {
    const { client, service, staffName, appointmentDate, notes, status } = req.body;

    // Validate client exists
    const existingClient = await Client.findById(client);
    if (!existingClient) {
      return res.status(404).json({ success: false, message: 'Specified client does not exist' });
    }

    // Validate service exists to calculate duration
    const existingService = await Service.findById(service);
    if (!existingService) {
      return res.status(404).json({ success: false, message: 'Specified service does not exist' });
    }

    const startDate = new Date(appointmentDate);
    const endDate = new Date(startDate.getTime() + existingService.durationMinutes * 60 * 1000);
    const assignedStaff = (staffName && staffName.trim()) || 'General Staff';
    const appointmentStatus = status || 'Scheduled';

    // Only check overlap if status is Scheduled
    if (appointmentStatus === 'Scheduled') {
      const { hasConflict, conflictingAppointment } = await checkSlotOverlap({
        staffName: assignedStaff,
        appointmentDate: startDate,
        endTime: endDate,
      });

      if (hasConflict) {
        const conflictClient = conflictingAppointment.client?.fullName || 'another client';
        return res.status(409).json({
          success: false,
          code: 'SLOT_CONFLICT',
          message: `Slot Conflict: Staff member "${assignedStaff}" is already booked for ${conflictClient} from ${formatSlot(
            conflictingAppointment.appointmentDate
          )} to ${formatSlot(conflictingAppointment.endTime)}. Please select another time or staff.`,
          conflictingAppointment,
        });
      }
    }

    const newAppointment = await Appointment.create({
      client,
      service,
      staffName: assignedStaff,
      appointmentDate: startDate,
      endTime: endDate,
      status: appointmentStatus,
      notes: notes ? notes.trim() : '',
    });

    const populatedAppointment = await Appointment.findById(newAppointment._id)
      .populate('client', 'fullName email phone')
      .populate('service', 'name category durationMinutes price');

    res.status(201).json({
      success: true,
      data: populatedAppointment,
      message: 'Appointment successfully scheduled',
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/appointments/:id
const updateAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const currentAppointment = await Appointment.findById(id);
    if (!currentAppointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    const { client, service, staffName, appointmentDate, notes, status } = req.body;

    const targetServiceId = service || currentAppointment.service;
    const existingService = await Service.findById(targetServiceId);
    if (!existingService) {
      return res.status(404).json({ success: false, message: 'Specified service does not exist' });
    }

    const startDate = appointmentDate ? new Date(appointmentDate) : currentAppointment.appointmentDate;
    const endDate = new Date(startDate.getTime() + existingService.durationMinutes * 60 * 1000);
    const assignedStaff = staffName ? staffName.trim() : currentAppointment.staffName;
    const targetStatus = status || currentAppointment.status;

    if (targetStatus === 'Scheduled') {
      const { hasConflict, conflictingAppointment } = await checkSlotOverlap({
        staffName: assignedStaff,
        appointmentDate: startDate,
        endTime: endDate,
        excludeAppointmentId: id,
      });

      if (hasConflict) {
        const conflictClient = conflictingAppointment.client?.fullName || 'another client';
        return res.status(409).json({
          success: false,
          code: 'SLOT_CONFLICT',
          message: `Slot Conflict: Staff member "${assignedStaff}" is already booked for ${conflictClient} from ${formatSlot(
            conflictingAppointment.appointmentDate
          )} to ${formatSlot(conflictingAppointment.endTime)}.`,
          conflictingAppointment,
        });
      }
    }

    currentAppointment.client = client || currentAppointment.client;
    currentAppointment.service = targetServiceId;
    currentAppointment.staffName = assignedStaff;
    currentAppointment.appointmentDate = startDate;
    currentAppointment.endTime = endDate;
    currentAppointment.status = targetStatus;
    if (notes !== undefined) currentAppointment.notes = notes.trim();

    await currentAppointment.save();

    const populatedAppointment = await Appointment.findById(currentAppointment._id)
      .populate('client', 'fullName email phone')
      .populate('service', 'name category durationMinutes price');

    res.json({
      success: true,
      data: populatedAppointment,
      message: 'Appointment updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/appointments/:id/status
const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = ['Scheduled', 'Completed', 'Cancelled', 'No-Show'];
    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values are: ${allowedStatuses.join(', ')}`,
      });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    // If reopening to 'Scheduled', ensure slot is not currently occupied
    if (status === 'Scheduled' && appointment.status !== 'Scheduled') {
      const { hasConflict, conflictingAppointment } = await checkSlotOverlap({
        staffName: appointment.staffName,
        appointmentDate: appointment.appointmentDate,
        endTime: appointment.endTime,
        excludeAppointmentId: id,
      });

      if (hasConflict) {
        return res.status(409).json({
          success: false,
          code: 'SLOT_CONFLICT',
          message: `Cannot reopen: Staff member "${appointment.staffName}" already has an overlapping appointment in this slot.`,
          conflictingAppointment,
        });
      }
    }

    appointment.status = status;
    await appointment.save();

    const populated = await Appointment.findById(id)
      .populate('client', 'fullName email phone')
      .populate('service', 'name category durationMinutes price');

    res.json({
      success: true,
      data: populated,
      message: `Appointment status updated to ${status}`,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/appointments/:id
const deleteAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    res.json({ success: true, message: 'Appointment cancelled & removed successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  updateAppointmentStatus,
  deleteAppointment,
};
