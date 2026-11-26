const express = require('express');
const router = express.Router();
const {
  getAllClients,
  getClientById,
  getClientAppointments,
  createClient,
  updateClient,
  deleteClient,
} = require('../controllers/clientController');
const { validateObjectId, validateClientInput } = require('../middleware/validator');

router.get('/', getAllClients);
router.get('/:id', validateObjectId('id'), getClientById);
router.get('/:id/appointments', validateObjectId('id'), getClientAppointments);
router.post('/', validateClientInput, createClient);
router.put('/:id', validateObjectId('id'), validateClientInput, updateClient);
router.delete('/:id', validateObjectId('id'), deleteClient);

module.exports = router;
