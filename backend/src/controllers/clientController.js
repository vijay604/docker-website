const Client = require('../models/Client');
const Appointment = require('../models/Appointment');

// GET /api/clients (with search)
const getAllClients = async (req, res, next) => {
  try {
    const { search } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { fullName: regex },
        { email: regex },
        { phone: regex },
      ];
    }

    const clients = await Client.find(filter).sort({ createdAt: -1 });
    res.json({
      success: true,
      count: clients.length,
      data: clients,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/clients/:id
const getClientById = async (req, res, next) => {
  try {
    const client = await Client.findById(req.params.id);
    if (!client) {
      return res.status(404).json({ success: false, message: 'Client not found' });
    }
    res.json({ success: true, data: client });
  } catch (error) {
    next(error);
  }
};

// GET /api/clients/:id/appointments (Booking history)
const getClientAppointments = async (req, res, next) => {
  try {
    const client = await Client.findById(req.params.id);
    if (!client) {
      return res.status(404).json({ success: false, message: 'Client not found' });
    }

    const appointments = await Appointment.find({ client: req.params.id })
      .populate('service', 'name category durationMinutes price')
      .sort({ appointmentDate: -1 });

    res.json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/clients
const createClient = async (req, res, next) => {
  try {
    const { fullName, email, phone, notes } = req.body;
    const client = await Client.create({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      notes: notes ? notes.trim() : '',
    });
    res.status(201).json({ success: true, data: client, message: 'Client created successfully' });
  } catch (error) {
    next(error);
  }
};

// PUT /api/clients/:id
const updateClient = async (req, res, next) => {
  try {
    const { fullName, email, phone, notes } = req.body;
    const client = await Client.findByIdAndUpdate(
      req.params.id,
      {
        ...(fullName && { fullName: fullName.trim() }),
        ...(email && { email: email.trim().toLowerCase() }),
        ...(phone && { phone: phone.trim() }),
        ...(notes !== undefined && { notes: notes.trim() }),
      },
      { new: true, runValidators: true }
    );

    if (!client) {
      return res.status(404).json({ success: false, message: 'Client not found' });
    }
    res.json({ success: true, data: client, message: 'Client updated successfully' });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/clients/:id
const deleteClient = async (req, res, next) => {
  try {
    const client = await Client.findByIdAndDelete(req.params.id);
    if (!client) {
      return res.status(404).json({ success: false, message: 'Client not found' });
    }

    // Also remove or unlink associated appointments
    await Appointment.deleteMany({ client: req.params.id });

    res.json({
      success: true,
      message: 'Client and associated appointments deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllClients,
  getClientById,
  getClientAppointments,
  createClient,
  updateClient,
  deleteClient,
};
