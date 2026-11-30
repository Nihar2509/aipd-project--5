const pool = require('../config/db');
const XLSX = require('xlsx');

const validateFacultyRows = (rows) => {
  const valid = [];
  const errors = [];
  const seenEmails = new Set();

  rows.forEach((row, index) => {
    const rowNumber = index + 2;

    const normalizedRow = {};

    Object.keys(row).forEach((key) => {
      normalizedRow[key.trim().toLowerCase()] = row[key];
    });

    const name =
      normalizedRow.name ||
      normalizedRow['faculty name'];

    const email =
      normalizedRow.email ||
      normalizedRow['email address'];

    const department =
      normalizedRow.department ||
      normalizedRow.dept;

    const designation =
      normalizedRow.designation ||
      normalizedRow.position;

    if (!name || !email || !department || !designation) {
      errors.push({
        row: rowNumber,
        message: 'Missing required fields'
      });
      return;
    }

    const cleanEmail = String(email).trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      errors.push({
        row: rowNumber,
        message: 'Invalid email address'
      });
      return;
    }

    if (seenEmails.has(cleanEmail)) {
      errors.push({
        row: rowNumber,
        message: 'Duplicate email in Excel file'
      });
      return;
    }

    seenEmails.add(cleanEmail);

    valid.push({
      name: String(name).trim(),
      email: cleanEmail,
      department: String(department).trim(),
      designation: String(designation).trim()
    });
  });

  return { valid, errors };
};

const readExcelFile = (file) => {
  if (!file) {
    throw new Error('Please upload an Excel file');
  }

  const workbook = XLSX.read(file.buffer, {
    type: 'buffer'
  });

  const sheetName = workbook.SheetNames[0];

  if (!sheetName) {
    throw new Error('Excel file contains no sheets');
  }

  const worksheet = workbook.Sheets[sheetName];

  return XLSX.utils.sheet_to_json(worksheet);
};

const previewFacultyExcel = async (req, res) => {
  try {
    const rows = readExcelFile(req.file);
    const { valid, errors } = validateFacultyRows(rows);

    res.json({
      success: true,
      summary: {
        totalRows: rows.length,
        validRows: valid.length,
        invalidRows: errors.length
      },
      validData: valid,
      errors
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

const importFacultyExcel = async (req, res) => {
  const client = await pool.connect();

  try {
    const rows = readExcelFile(req.file);
    const { valid, errors } = validateFacultyRows(rows);

    await client.query('BEGIN');

    let inserted = 0;
    let updated = 0;

    for (const faculty of valid) {
      const existing = await client.query(
        'SELECT id FROM faculty WHERE email = $1',
        [faculty.email]
      );

      if (existing.rows.length > 0) {
        await client.query(
          `UPDATE faculty
           SET name = $1, department = $2, designation = $3
           WHERE email = $4`,
          [
            faculty.name,
            faculty.department,
            faculty.designation,
            faculty.email
          ]
        );

        updated++;
      } else {
        await client.query(
          `INSERT INTO faculty
           (name, email, department, designation)
           VALUES ($1, $2, $3, $4)`,
          [
            faculty.name,
            faculty.email,
            faculty.department,
            faculty.designation
          ]
        );

        inserted++;
      }
    }

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Faculty Excel import completed',
      summary: {
        inserted,
        updated,
        invalid: errors.length
      },
      errors
    });
  } catch (error) {
    await client.query('ROLLBACK');

    console.error(error.message);

    res.status(500).json({
      success: false,
      message: 'Faculty Excel import failed'
    });
  } finally {
    client.release();
  }
};

module.exports = {
  previewFacultyExcel,
  importFacultyExcel
};