const pool = require('../config/db');

const getAll = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT a.*, 
              CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
              u.full_name AS doctor_name,
              dept.dept_name
       FROM appointments a
       JOIN patients p ON a.patient_id = p.patient_id
       JOIN doctors d ON a.doctor_id = d.doctor_id
       JOIN users u ON d.user_id = u.user_id
       JOIN departments dept ON d.dept_id = dept.dept_id
       ORDER BY a.appointment_date DESC, a.appointment_time DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch appointments.' });
  }
};

const getById = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT a.*,
              CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
              u.full_name AS doctor_name,
              dept.dept_name
       FROM appointments a
       JOIN patients p ON a.patient_id = p.patient_id
       JOIN doctors d ON a.doctor_id = d.doctor_id
       JOIN users u ON d.user_id = u.user_id
       JOIN departments dept ON d.dept_id = dept.dept_id
       WHERE a.appointment_id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Appointment not found.' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch appointment.' });
  }
};

const create = async (req, res) => {
  try {
    const { patient_id, doctor_id, appointment_date, appointment_time, reason } = req.body;
    const [result] = await pool.query(
      'INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, reason, created_by) VALUES (?,?,?,?,?,?)',
      [patient_id, doctor_id, appointment_date, appointment_time, reason, req.user.id]
    );
    res.status(201).json({ appointment_id: result.insertId, message: 'Appointment scheduled successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create appointment.' });
  }
};

const update = async (req, res) => {
  try {
    const { patient_id, doctor_id, appointment_date, appointment_time, status, reason, notes } = req.body;
    await pool.query(
      'UPDATE appointments SET patient_id=?, doctor_id=?, appointment_date=?, appointment_time=?, status=?, reason=?, notes=? WHERE appointment_id=?',
      [patient_id, doctor_id, appointment_date, appointment_time, status, reason, notes, req.params.id]
    );
    res.json({ message: 'Appointment updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update appointment.' });
  }
};

const remove = async (req, res) => {
  try {
    await pool.query('DELETE FROM appointments WHERE appointment_id = ?', [req.params.id]);
    res.json({ message: 'Appointment cancelled successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete appointment.' });
  }
};

module.exports = { getAll, getById, create, update, remove };
