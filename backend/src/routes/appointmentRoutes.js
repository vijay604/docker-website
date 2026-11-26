const express = require('express');
const router = express.Router();
const {
  getAllAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  updateAppointmentStatus,
  deleteAppointment,
} = require('../controllers/appointmentController');
const { validateObjectId, validateAppointmentInput } = require('../middleware/validator');

router.get('/', getAllAppointments);
router.get('/:id', validateObjectId('id'), getAppointmentById);
router.post('/', validateAppointmentInput, createAppointment);
router.put('/:id', validateObjectId('id'), validateAppointmentInput, updateAppointment);
router.patch('/:id/status', validateObjectId('id'), updateAppointmentStatus);
router.delete('/:id', validateObjectId('id'), deleteAppointment);

module.exports = router;
