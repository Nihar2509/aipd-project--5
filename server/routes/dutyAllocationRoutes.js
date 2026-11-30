const express = require('express');
const router = express.Router();

const {
  generateDutyAllocation,
  getDutyAllocations
} = require('../controllers/dutyAllocationController');

const {
  sendDutyEmails,
  previewDutyEmails
} = require('../controllers/dutyEmailController');

router.post('/:examinationId/generate', generateDutyAllocation);

router.get('/:examinationId', getDutyAllocations);

// Send personalized duty emails to assigned faculty
router.post('/:examinationId/send-emails', sendDutyEmails);
router.get('/:examinationId/email-preview', previewDutyEmails);

module.exports = router;