const mongoose = require('mongoose');

const validateObjectId = (paramName = 'id') => (req, res, next) => {
  const id = req.params[paramName];
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: `Invalid identifier: ${id}`,
    });
  }
  next();
};

const validateServiceInput = (req, res, next) => {
  const { name, category, durationMinutes, price } = req.body;
  const errors = [];

  if (!name || typeof name !== 'string' || !name.trim()) {
    errors.push('Name is required and must be a non-empty string');
  }
  if (!category || typeof category !== 'string' || !category.trim()) {
    errors.push('Category is required and must be a non-empty string');
  }
  if (durationMinutes === undefined || typeof Number(durationMinutes) !== 'number' || Number(durationMinutes) <= 0) {
    errors.push('Duration must be a positive number in minutes');
  }
  if (price === undefined || typeof Number(price) !== 'number' || Number(price) < 0) {
    errors.push('Price must be a valid non-negative number');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors, message: errors.join('. ') });
  }
  next();
};

const validateClientInput = (req, res, next) => {
  const { fullName, email, phone } = req.body;
  const errors = [];

  if (!fullName || typeof fullName !== 'string' || !fullName.trim()) {
    errors.push('Full name is required');
  }
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    errors.push('A valid email address is required');
  }
  if (!phone || typeof phone !== 'string' || !phone.trim()) {
    errors.push('Phone number is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors, message: errors.join('. ') });
  }
  next();
};

const validateAppointmentInput = (req, res, next) => {
  const { client, service, appointmentDate, staffName } = req.body;
  const errors = [];

  if (!client || !mongoose.Types.ObjectId.isValid(client)) {
    errors.push('Valid Client ID is required');
  }
  if (!service || !mongoose.Types.ObjectId.isValid(service)) {
    errors.push('Valid Service ID is required');
  }
  if (!appointmentDate || isNaN(new Date(appointmentDate).getTime())) {
    errors.push('Valid appointment start date/time is required');
  }
  if (staffName && typeof staffName !== 'string') {
    errors.push('Staff name must be a valid string');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors, message: errors.join('. ') });
  }
  next();
};

module.exports = {
  validateObjectId,
  validateServiceInput,
  validateClientInput,
  validateAppointmentInput,
};
