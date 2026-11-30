const pool = require('../config/db');
const { sendEmail } = require('../config/email');
const createDutyEmail = require('../config/dutyEmailTemplate');

const sendDutyEmails = async (req, res) => {
  try {
    const { examinationId } = req.params;

    // Fetch only assigned duties with valid faculty email addresses
    const result = await pool.query(
      `SELECT
         f.id AS faculty_id,
         f.name AS faculty_name,
         f.email,
         d.duty_date,
         d.duty_start,
         d.duty_end,
         r.room_number,
         e.exam_name AS examination_name
       FROM duty_assignments da
       JOIN faculty f ON da.faculty_id = f.id
       JOIN exam_duties d ON da.duty_id = d.id
       JOIN rooms r ON d.room_id = r.id
       JOIN examinations e ON d.examination_id = e.id
       WHERE d.examination_id = $1
         AND d.status = 'Assigned'
         AND f.email IS NOT NULL
         AND f.email <> ''
       ORDER BY f.id, d.duty_date, d.duty_start`,
      [examinationId]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No assigned faculty duties with valid email addresses found'
      });
    }

    // Group duties by faculty
    const facultyMap = new Map();

    for (const duty of result.rows) {
      if (!facultyMap.has(duty.faculty_id)) {
        facultyMap.set(duty.faculty_id, {
          name: duty.faculty_name,
          email: duty.email,
          duties: []
        });
      }

      facultyMap.get(duty.faculty_id).duties.push(duty);
    }

    const emailResults = [];

    // Send one personalized email per faculty member
    for (const faculty of facultyMap.values()) {
      try {
        const emailContent = createDutyEmail(
          faculty.name,
          faculty.duties
        );

        await sendEmail({
          to: faculty.email,
          subject: emailContent.subject,
          text: emailContent.text,
          html: emailContent.html
        });

        emailResults.push({
          facultyName: faculty.name,
          email: faculty.email,
          status: 'sent'
        });
      } catch (emailError) {
        console.error(
          `Failed to send email to ${faculty.email}:`,
          emailError.message
        );

        emailResults.push({
          facultyName: faculty.name,
          email: faculty.email,
          status: 'failed',
          reason: emailError.message
        });
      }
    }

    const sentCount = emailResults.filter(
      result => result.status === 'sent'
    ).length;

    const failedCount = emailResults.filter(
      result => result.status === 'failed'
    ).length;

    res.json({
      success: true,
      message: 'Duty email sending completed',
      summary: {
        totalFaculty: emailResults.length,
        sent: sentCount,
        failed: failedCount
      },
      data: emailResults
    });

  } catch (error) {
    console.error('Duty email controller error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to send duty emails',
      error: error.message
    });
  }
};


const previewDutyEmails = async (req, res) => {
  try {
    const { examinationId } = req.params;

    const result = await pool.query(
      `SELECT
         f.id AS faculty_id,
         f.name AS faculty_name,
         f.email,
         d.duty_date,
         d.duty_start,
         d.duty_end,
         r.room_number,
         e.exam_name AS examination_name
       FROM duty_assignments da
       JOIN faculty f ON da.faculty_id = f.id
       JOIN exam_duties d ON da.duty_id = d.id
       JOIN rooms r ON d.room_id = r.id
       JOIN examinations e ON d.examination_id = e.id
       WHERE d.examination_id = $1
         AND d.status = 'Assigned'
         AND f.email IS NOT NULL
         AND f.email <> ''
       ORDER BY f.id, d.duty_date, d.duty_start`,
      [examinationId]
    );

    // Group duties by faculty
    const facultyMap = new Map();

    for (const duty of result.rows) {
      if (!facultyMap.has(duty.faculty_id)) {
        facultyMap.set(duty.faculty_id, {
          facultyName: duty.faculty_name,
          email: duty.email,
          duties: []
        });
      }

      facultyMap.get(duty.faculty_id).duties.push({
        date: duty.duty_date,
        startTime: duty.duty_start,
        endTime: duty.duty_end,
        room: duty.room_number,
        examination: duty.examination_name
      });
    }

    res.json({
      success: true,
      message: 'Email preview generated. No emails were sent.',
      totalFaculty: facultyMap.size,
      data: Array.from(facultyMap.values())
    });

  } catch (error) {
    console.error('Email preview error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to generate email preview',
      error: error.message
    });
  }
};


module.exports = {
  sendDutyEmails,
  previewDutyEmails
};