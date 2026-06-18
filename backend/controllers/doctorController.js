const pool = require('../config/db');
const bcrypt = require('bcryptjs');

const getAll = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT d.*, u.full_name, u.email, u.username, dept.dept_name
       FROM doctors d
       JOIN users u ON d.user_id = u.user_id
       JOIN departments dept ON d.dept_id = dept.dept_id
       ORDER BY u.full_name`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch doctors.' });
  }
};

const getById = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT d.*, u.full_name, u.email, u.username, dept.dept_name
       FROM doctors d
       JOIN users u ON d.user_id = u.user_id
       JOIN departments dept ON d.dept_id = dept.dept_id
       WHERE d.doctor_id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Doctor not found.' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch doctor.' });
  }
};

const create = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const { username, password, email, full_name, dept_id, license_number, qualification, specialization, phone, consultation_fee, available_days } = req.body;
    const password_hash = await bcrypt.hash(password, 10);
    const [userResult] = await connection.query(
      'INSERT INTO users (username, password_hash, email, full_name, role) VALUES (?,?,?,?,"doctor")',
      [username, password_hash, email, full_name]
    );
    const [docResult] = await connection.query(
      'INSERT INTO doctors (user_id, dept_id, license_number, qualification, specialization, phone, consultation_fee, available_days) VALUES (?,?,?,?,?,?,?,?)',
      [userResult.insertId, dept_id, license_number, qualification, specialization, phone, consultation_fee, available_days]
    );
    await connection.commit();
    res.status(201).json({ doctor_id: docResult.insertId, message: 'Doctor added successfully.' });
  } catch (err) {
    await connection.rollback();
    console.error(err);
    res.status(500).json({ error: 'Failed to create doctor.' });
  } finally {
    connection.release();
  }
};

const update = async (req, res) => {
  try {
    const { dept_id, license_number, qualification, specialization, phone, consultation_fee, available_days } = req.body;
    await pool.query(
      'UPDATE doctors SET dept_id=?, license_number=?, qualification=?, specialization=?, phone=?, consultation_fee=?, available_days=? WHERE doctor_id=?',
      [dept_id, license_number, qualification, specialization, phone, consultation_fee, available_days, req.params.id]
    );
    res.json({ message: 'Doctor updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update doctor.' });
  }
};

const remove = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [doc] = await connection.query('SELECT user_id FROM doctors WHERE doctor_id = ?', [req.params.id]);
    if (doc.length === 0) return res.status(404).json({ error: 'Doctor not found.' });
    await connection.query('DELETE FROM doctors WHERE doctor_id = ?', [req.params.id]);
    await connection.query('DELETE FROM users WHERE user_id = ?', [doc[0].user_id]);
    await connection.commit();
    res.json({ message: 'Doctor deleted successfully.' });
  } catch (err) {
    await connection.rollback();
    console.error(err);
    res.status(500).json({ error: 'Failed to delete doctor.' });
  } finally {
    connection.release();
  }
};

module.exports = { getAll, getById, create, update, remove };
