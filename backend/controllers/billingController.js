const pool = require('../config/db');

const getAll = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT b.*,
              CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
              u.full_name AS created_by_name
       FROM bills b
       JOIN patients p ON b.patient_id = p.patient_id
       LEFT JOIN users u ON b.created_by = u.user_id
       ORDER BY b.bill_date DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch bills.' });
  }
};

const getById = async (req, res) => {
  try {
    const [bill] = await pool.query(
      `SELECT b.*,
              CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
              u.full_name AS created_by_name
       FROM bills b
       JOIN patients p ON b.patient_id = p.patient_id
       LEFT JOIN users u ON b.created_by = u.user_id
       WHERE b.bill_id = ?`,
      [req.params.id]
    );
    if (bill.length === 0) return res.status(404).json({ error: 'Bill not found.' });
    const [items] = await pool.query('SELECT * FROM bill_items WHERE bill_id = ?', [req.params.id]);
    res.json({ ...bill[0], items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch bill.' });
  }
};

const create = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const { patient_id, appointment_id, bill_date, items, discount, notes } = req.body;
    let subtotal = 0;
    const billItems = items.map(item => {
      const total = parseFloat(item.quantity) * parseFloat(item.unit_price);
      subtotal += total;
      return { ...item, total_price: total };
    });
    const taxRate = 0.10;
    const tax = subtotal * taxRate;
    const disc = parseFloat(discount) || 0;
    const total = subtotal + tax - disc;
    const [billResult] = await connection.query(
      'INSERT INTO bills (patient_id, appointment_id, bill_date, subtotal, tax, discount, total_amount, notes, created_by) VALUES (?,?,?,?,?,?,?,?,?)',
      [patient_id, appointment_id || null, bill_date, subtotal, tax, disc, total, notes, req.user.id]
    );
    const billId = billResult.insertId;
    const values = billItems.map(item => [billId, item.description, item.quantity, item.unit_price, item.total_price]);
    await connection.query(
      'INSERT INTO bill_items (bill_id, description, quantity, unit_price, total_price) VALUES ?',
      [values]
    );
    await connection.commit();
    res.status(201).json({ bill_id: billId, total_amount: total, message: 'Bill created successfully.' });
  } catch (err) {
    await connection.rollback();
    console.error(err);
    res.status(500).json({ error: 'Failed to create bill.' });
  } finally {
    connection.release();
  }
};

const recordPayment = async (req, res) => {
  try {
    const { paid_amount, payment_method, payment_date } = req.body;
    const [bill] = await pool.query('SELECT * FROM bills WHERE bill_id = ?', [req.params.id]);
    if (bill.length === 0) return res.status(404).json({ error: 'Bill not found.' });
    const b = bill[0];
    const newPaid = parseFloat(b.paid_amount) + parseFloat(paid_amount);
    let status = 'partial';
    if (newPaid >= parseFloat(b.total_amount)) status = 'paid';
    else status = 'partial';
    await pool.query(
      'UPDATE bills SET paid_amount=?, payment_status=?, payment_method=?, payment_date=? WHERE bill_id=?',
      [newPaid, status, payment_method, payment_date, req.params.id]
    );
    res.json({ message: 'Payment recorded successfully.', payment_status: status });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to record payment.' });
  }
};

const remove = async (req, res) => {
  try {
    await pool.query('DELETE FROM bills WHERE bill_id = ?', [req.params.id]);
    res.json({ message: 'Bill deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete bill.' });
  }
};

module.exports = { getAll, getById, create, recordPayment, remove };
