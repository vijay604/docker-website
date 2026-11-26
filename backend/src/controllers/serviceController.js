const Service = require('../models/Service');

// GET /api/services
const getAllServices = async (req, res, next) => {
  try {
    const { activeOnly } = req.query;
    const filter = {};
    if (activeOnly === 'true') {
      filter.isActive = true;
    }
    const services = await Service.find(filter).sort({ category: 1, name: 1 });
    res.json({
      success: true,
      count: services.length,
      data: services,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/services/:id
const getServiceById = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }
    res.json({ success: true, data: service });
  } catch (error) {
    next(error);
  }
};

// POST /api/services
const createService = async (req, res, next) => {
  try {
    const { name, category, durationMinutes, price, isActive } = req.body;
    const service = await Service.create({
      name,
      category,
      durationMinutes: Number(durationMinutes),
      price: Number(price),
      isActive: isActive !== undefined ? isActive : true,
    });
    res.status(201).json({ success: true, data: service, message: 'Service created successfully' });
  } catch (error) {
    next(error);
  }
};

// PUT /api/services/:id
const updateService = async (req, res, next) => {
  try {
    const { name, category, durationMinutes, price, isActive } = req.body;
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      {
        ...(name && { name }),
        ...(category && { category }),
        ...(durationMinutes !== undefined && { durationMinutes: Number(durationMinutes) }),
        ...(price !== undefined && { price: Number(price) }),
        ...(isActive !== undefined && { isActive }),
      },
      { new: true, runValidators: true }
    );
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }
    res.json({ success: true, data: service, message: 'Service updated successfully' });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/services/:id
const deleteService = async (req, res, next) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }
    res.json({ success: true, message: 'Service deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
};
