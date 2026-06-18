const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes         = require('./routes/auth');
const patientRoutes      = require('./routes/patients');
const doctorRoutes       = require('./routes/doctors');
const appointmentRoutes  = require('./routes/appointments');
const medicalRecordRoutes = require('./routes/medicalRecords');
const prescriptionRoutes = require('./routes/prescriptions');
const billingRoutes      = require('./routes/billing');
const reportRoutes       = require('./routes/reports');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/auth',        authRoutes);
app.use('/api/patients',    patientRoutes);
app.use('/api/doctors',     doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/medical-records', medicalRecordRoutes);
app.use('/api/prescriptions',   prescriptionRoutes);
app.use('/api/billing',     billingRoutes);
app.use('/api/reports',     reportRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Hospital Management API is running' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
