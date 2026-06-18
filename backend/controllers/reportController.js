const pool = require('../config/db');

const patientReport = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    let query = `
      SELECT
        COUNT(*) AS total_patients,
        SUM(CASE WHEN gender = 'Male' THEN 1 ELSE 0 END) AS male_count,
        SUM(CASE WHEN gender = 'Female' THEN 1 ELSE 0 END) AS female_count,
        AVG(TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE())) AS avg_age
      FROM patients
    `;
    const params = [];
    if (start_date && end_date) {
      query += ' WHERE created_at BETWEEN ? AND ?';
      params.push(start_date, end_date);
    }
    const [summary] = await pool.query(query, params);
    const [recent] = await pool.query(
      'SELECT patient_id, first_name, last_name, gender, phone, created_at FROM patients ORDER BY created_at DESC LIMIT 20'
    );
    res.json({ summary: summary[0], recent });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate patient report.' });
  }
};

const appointmentReport = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    let query = `
      SELECT
        COUNT(*) AS total_appointments,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled,
        SUM(CASE WHEN status = 'no_show' THEN 1 ELSE 0 END) AS no_show,
        SUM(CASE WHEN status IN ('scheduled','checked_in','in_progress') THEN 1 ELSE 0 END) AS pending
      FROM appointments
    `;
    const params = [];
    if (start_date && end_date) {
      query += ' WHERE appointment_date BETWEEN ? AND ?';
      params.push(start_date, end_date);
    }
    const [summary] = await pool.query(query, params);
    const [daily] = await pool.query(
      `SELECT appointment_date, COUNT(*) AS count
       FROM appointments
       GROUP BY appointment_date
       ORDER BY appointment_date DESC
       LIMIT 30`
    );
    res.json({ summary: summary[0], daily });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate appointment report.' });
  }
};

const revenueReport = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    let query = `
      SELECT
        COUNT(*) AS total_bills,
        COALESCE(SUM(total_amount), 0) AS total_revenue,
        COALESCE(SUM(paid_amount), 0) AS total_collected,
        COALESCE(SUM(total_amount - paid_amount), 0) AS outstanding
      FROM bills
    `;
    const params = [];
    if (start_date && end_date) {
      query += ' WHERE bill_date BETWEEN ? AND ?';
      params.push(start_date, end_date);
    }
    const [summary] = await pool.query(query, params);
    const [monthly] = await pool.query(
      `SELECT DATE_FORMAT(bill_date, '%Y-%m') AS month,
              COUNT(*) AS bill_count,
              COALESCE(SUM(total_amount), 0) AS revenue
       FROM bills
       GROUP BY DATE_FORMAT(bill_date, '%Y-%m')
       ORDER BY month DESC
       LIMIT 12`
    );
    res.json({ summary: summary[0], monthly });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate revenue report.' });
  }
};

const prescriptionReport = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    let query = `
      SELECT
        COUNT(*) AS total_prescriptions,
        COUNT(DISTINCT patient_id) AS unique_patients,
        COUNT(DISTINCT doctor_id) AS unique_doctors
      FROM prescriptions
    `;
    const params = [];
    if (start_date && end_date) {
      query += ' WHERE issued_date BETWEEN ? AND ?';
      params.push(start_date, end_date);
    }
    const [summary] = await pool.query(query, params);
    const [topMedicines] = await pool.query(
      `SELECT pi.medicine_name, COUNT(*) AS times_prescribed
       FROM prescription_items pi
       JOIN prescriptions pr ON pi.prescription_id = pr.prescription_id
       GROUP BY pi.medicine_name
       ORDER BY times_prescribed DESC
       LIMIT 10`
    );
    res.json({ summary: summary[0], top_medicines: topMedicines });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate prescription report.' });
  }
};

module.exports = { patientReport, appointmentReport, revenueReport, prescriptionReport };
