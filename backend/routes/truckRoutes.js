const express = require('express');
const router = express.Router();
const { addTruck, getTrucks, deleteTruck } = require('../controllers/truckController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, addTruck)
  .get(protect, getTrucks);

router.route('/:id')
  .delete(protect, deleteTruck);

module.exports = router;
