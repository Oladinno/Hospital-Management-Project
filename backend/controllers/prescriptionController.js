const pool = require('../config/db');

const getAll = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT pr.*,
              CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
              u.full_name AS doctor_name
       FROM prescriptions pr
       JOIN patients p ON pr.patient_id = p.patient_id
       JOIN doctors d ON pr.doctor_id = d.doctor_id
       JOIN users u ON d.user_id = u.user_id
       ORDER BY pr.issued_date DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch prescriptions.' });
  }
};

const getById = async (req, res) => {
  try {
    const [prescription] = await pool.query(
      `SELECT pr.*,
              CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
              u.full_name AS doctor_name
       FROM prescriptions pr
       JOIN patients p ON pr.patient_id = p.patient_id
       JOIN doctors d ON pr.doctor_id = d.doctor_id
       JOIN users u ON d.user_id = u.user_id
       WHERE pr.prescription_id = ?`,
      [req.params.id]
    );
    if (prescription.length === 0) return res.status(404).json({ error: 'Prescription not found.' });
    const [items] = await pool.query(
      'SELECT * FROM prescription_items WHERE prescription_id = ?',
      [req.params.id]
    );
    res.json({ ...prescription[0], items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch prescription.' });
  }
};

const create = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const { patient_id, doctor_id, appointment_id, diagnosis_ref, issued_date, valid_until, notes, items } = req.body;
    const [presResult] = await connection.query(
      'INSERT INTO prescriptions (patient_id, doctor_id, appointment_id, diagnosis_ref, issued_date, valid_until, notes) VALUES (?,?,?,?,?,?,?)',
      [patient_id, doctor_id, appointment_id || null, diagnosis_ref, issued_date, valid_until, notes]
    );
    const prescriptionId = presResult.insertId;
    if (items && items.length > 0) {
      const values = items.map(item => [prescriptionId, item.medicine_name, item.dosage, item.frequency, item.duration, item.instructions]);
      await connection.query(
        'INSERT INTO prescription_items (prescription_id, medicine_name, dosage, frequency, duration, instructions) VALUES ?',
        [values]
      );
    }
    await connection.commit();
    res.status(201).json({ prescription_id: prescriptionId, message: 'Prescription created successfully.' });
  } catch (err) {
    await connection.rollback();
    console.error(err);
    res.status(500).json({ error: 'Failed to create prescription.' });
  } finally {
    connection.release();
  }
};

const remove = async (req, res) => {
  try {
    await pool.query('DELETE FROM prescriptions WHERE prescription_id = ?', [req.params.id]);
    res.json({ message: 'Prescription deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete prescription.' });
  }
};

module.exports = { getAll, getById, create, remove };
