-- ============================================================
-- Seed data for hospital_db
-- ============================================================

USE hospital_db;

-- Departments
INSERT INTO departments (dept_name, description) VALUES
('Cardiology', 'Heart and cardiovascular system'),
('Pediatrics', 'Medical care for infants, children, and adolescents'),
('Orthopedics', 'Musculoskeletal system'),
('Neurology', 'Nervous system disorders'),
('General Medicine', 'General health and primary care'),
('Emergency', 'Emergency medical services'),
('Radiology', 'Medical imaging and diagnostics'),
('Pharmacy', 'Medication dispensing and management');

-- Users (passwords: use bcrypt hashes in production; here plain placeholder)
-- Password for all sample users: "password123" (bcrypt hash)
INSERT INTO users (username, password_hash, email, full_name, role) VALUES
('dr.smith',  '$2a$10$3OKvL9Po5tB2BtF5I5w4S.GWU2C59h27YgGdNJ4AwkI.W2cprylXe', 'dr.smith@hospital.com',  'Dr. John Smith',    'doctor'),
('dr.jones',  '$2a$10$3OKvL9Po5tB2BtF5I5w4S.GWU2C59h27YgGdNJ4AwkI.W2cprylXe', 'dr.jones@hospital.com',  'Dr. Sarah Jones',   'doctor'),
('reception', '$2a$10$3OKvL9Po5tB2BtF5I5w4S.GWU2C59h27YgGdNJ4AwkI.W2cprylXe', 'reception@hospital.com', 'Emily Clark',       'receptionist'),
('pharma',    '$2a$10$3OKvL9Po5tB2BtF5I5w4S.GWU2C59h27YgGdNJ4AwkI.W2cprylXe', 'pharma@hospital.com',    'Michael Brown',     'pharmacist'),
('billing',   '$2a$10$3OKvL9Po5tB2BtF5I5w4S.GWU2C59h27YgGdNJ4AwkI.W2cprylXe', 'billing@hospital.com',   'Anna White',        'billing');

-- Doctors
INSERT INTO doctors (user_id, dept_id, license_number, qualification, specialization, phone, consultation_fee, available_days) VALUES
(2, 1, 'LIC-1001', 'MD, DM Cardiology',      'Interventional Cardiologist',   '555-0101', 500.00, 'Mon,Wed,Fri'),
(3, 5, 'LIC-1002', 'MD Internal Medicine',   'General Physician',            '555-0102', 300.00, 'Mon,Tue,Thu,Fri');

-- Patients
INSERT INTO patients (first_name, last_name, date_of_birth, gender, phone, email, address, blood_group, emergency_contact_name, emergency_contact_phone, registered_by) VALUES
('Alice',     'Johnson',  '1990-05-12', 'Female', '555-1001', 'alice.j@email.com',    '123 Main St, City',   'A+', 'Bob Johnson',   '555-9001', 4),
('Robert',    'Williams', '1985-08-22', 'Male',   '555-1002', 'robert.w@email.com',   '456 Oak Ave, Town',   'B+', 'Sarah Williams','555-9002', 4),
('Catherine', 'Davis',    '1975-11-02', 'Female', '555-1003', 'catherine.d@email.com','789 Pine Rd, Village', 'O+', 'Tom Davis',     '555-9003', 4);

-- Appointments
INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, status, reason, created_by) VALUES
(1, 1, CURDATE(), '09:00:00', 'scheduled', 'Chest pain and palpitations', 4),
(2, 2, CURDATE(), '10:30:00', 'scheduled', 'Annual health checkup', 4),
(3, 1, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '11:00:00', 'scheduled', 'Heart murmur follow-up', 4);

-- Medical Records
INSERT INTO medical_records (patient_id, doctor_id, appointment_id, diagnosis, symptoms, notes, record_date) VALUES
(1, 1, 1, 'Mild hypertension', 'Chest pain, palpitations, shortness of breath', 'BP 140/90. Prescribed lisinopril. Follow-up in 2 weeks.', CURDATE()),
(2, 2, 2, 'No major issues detected', 'Routine checkup', 'All vitals normal. Recommended balanced diet and exercise.', CURDATE());

-- Prescriptions
INSERT INTO prescriptions (patient_id, doctor_id, appointment_id, diagnosis_ref, issued_date, valid_until) VALUES
(1, 1, 1, 'Mild hypertension', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 30 DAY));

-- Prescription Items
INSERT INTO prescription_items (prescription_id, medicine_name, dosage, frequency, duration, instructions) VALUES
(1, 'Lisinopril', '10 mg', 'Once daily', '30 days', 'Take in the morning with food'),
(1, 'Aspirin',     '75 mg', 'Once daily', '30 days', 'Take after dinner');

-- Bills
INSERT INTO bills (patient_id, appointment_id, bill_date, subtotal, tax, discount, total_amount, paid_amount, payment_status, created_by) VALUES
(1, 1, CURDATE(), 500.00, 50.00, 0.00, 550.00, 550.00, 'paid', 5),
(2, 2, CURDATE(), 300.00, 30.00, 0.00, 330.00, 0.00, 'unpaid', 5);

-- Bill Items
INSERT INTO bill_items (bill_id, description, quantity, unit_price, total_price) VALUES
(1, 'Consultation Fee - Cardiology', 1, 500.00, 500.00),
(1, 'Service Tax',                   1,  50.00,  50.00),
(2, 'Consultation Fee - General Medicine', 1, 300.00, 300.00),
(2, 'Service Tax',                         1,  30.00,  30.00);
