const express = require('express');
const router = express.Router();
const { saveCompany, getCompany } = require('../controllers/companyController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, saveCompany)
  .get(protect, getCompany);

router.get('/me', protect, getCompany);

module.exports = router;
