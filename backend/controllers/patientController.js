const pool = require('../config/db');

const getAll = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT p.*, u.full_name AS registered_by_name FROM patients p LEFT JOIN users u ON p.registered_by = u.user_id ORDER BY p.created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch patients.' });
  }
};

const getById = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT p.*, u.full_name AS registered_by_name FROM patients p LEFT JOIN users u ON p.registered_by = u.user_id WHERE p.patient_id = ?',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Patient not found.' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch patient.' });
  }
};

const create = async (req, res) => {
  try {
    const {
      first_name, last_name, date_of_birth, gender, phone, email,
      address, blood_group, emergency_contact_name, emergency_contact_phone
    } = req.body;
    if (!first_name || !last_name || !date_of_birth || !gender) {
      return res.status(400).json({ error: 'First name, last name, date of birth, and gender are required.' });
    }
    const [result] = await pool.query(
      `INSERT INTO patients (first_name, last_name, date_of_birth, gender, phone, email, address, blood_group, emergency_contact_name, emergency_contact_phone, registered_by)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [first_name, last_name, date_of_birth, gender, phone, email, address, blood_group, emergency_contact_name, emergency_contact_phone, req.user.id]
    );
    res.status(201).json({ patient_id: result.insertId, message: 'Patient registered successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create patient.' });
  }
};

const update = async (req, res) => {
  try {
    const {
      first_name, last_name, date_of_birth, gender, phone, email,
      address, blood_group, emergency_contact_name, emergency_contact_phone
    } = req.body;
    if (!first_name || !last_name || !date_of_birth || !gender) {
      return res.status(400).json({ error: 'First name, last name, date of birth, and gender are required.' });
    }
    await pool.query(
      `UPDATE patients SET first_name=?, last_name=?, date_of_birth=?, gender=?, phone=?, email=?, address=?, blood_group=?, emergency_contact_name=?, emergency_contact_phone=?
       WHERE patient_id=?`,
      [first_name, last_name, date_of_birth, gender, phone, email, address, blood_group, emergency_contact_name, emergency_contact_phone, req.params.id]
    );
    res.json({ message: 'Patient updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update patient.' });
  }
};

const remove = async (req, res) => {
  try {
    await pool.query('DELETE FROM patients WHERE patient_id = ?', [req.params.id]);
    res.json({ message: 'Patient deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete patient.' });
  }
};

module.exports = { getAll, getById, create, update, remove };
