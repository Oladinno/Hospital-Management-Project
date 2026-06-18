const pool = require('../config/db');

const getAll = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT mr.*,
              CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
              u.full_name AS doctor_name
       FROM medical_records mr
       JOIN patients p ON mr.patient_id = p.patient_id
       JOIN doctors d ON mr.doctor_id = d.doctor_id
       JOIN users u ON d.user_id = u.user_id
       ORDER BY mr.record_date DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch medical records.' });
  }
};

const getById = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT mr.*,
              CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
              u.full_name AS doctor_name
       FROM medical_records mr
       JOIN patients p ON mr.patient_id = p.patient_id
       JOIN doctors d ON mr.doctor_id = d.doctor_id
       JOIN users u ON d.user_id = u.user_id
       WHERE mr.record_id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Record not found.' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch record.' });
  }
};

const create = async (req, res) => {
  try {
    const { patient_id, doctor_id, appointment_id, diagnosis, symptoms, notes, record_date } = req.body;
    const [result] = await pool.query(
      'INSERT INTO medical_records (patient_id, doctor_id, appointment_id, diagnosis, symptoms, notes, record_date) VALUES (?,?,?,?,?,?,?)',
      [patient_id, doctor_id, appointment_id || null, diagnosis, symptoms, notes, record_date]
    );
    res.status(201).json({ record_id: result.insertId, message: 'Medical record created successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create medical record.' });
  }
};

const update = async (req, res) => {
  try {
    const { diagnosis, symptoms, notes } = req.body;
    await pool.query(
      'UPDATE medical_records SET diagnosis=?, symptoms=?, notes=? WHERE record_id=?',
      [diagnosis, symptoms, notes, req.params.id]
    );
    res.json({ message: 'Medical record updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update record.' });
  }
};

const remove = async (req, res) => {
  try {
    await pool.query('DELETE FROM medical_records WHERE record_id = ?', [req.params.id]);
    res.json({ message: 'Medical record deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete record.' });
  }
};

module.exports = { getAll, getById, create, update, remove };
