const express = require('express');
const router = express.Router();
const {
  getAllServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} = require('../controllers/serviceController');
const { validateObjectId, validateServiceInput } = require('../middleware/validator');

router.get('/', getAllServices);
router.get('/:id', validateObjectId('id'), getServiceById);
router.post('/', validateServiceInput, createService);
router.put('/:id', validateObjectId('id'), validateServiceInput, updateService);
router.delete('/:id', validateObjectId('id'), deleteService);

module.exports = router;
