-- ============================================================
-- Hospital Patient Record and Appointment Database System
-- Schema: All tables, indexes, roles, and security setup
-- ============================================================

CREATE DATABASE IF NOT EXISTS hospital_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE hospital_db;

-- -----------------------------------------------------------
-- 1. USERS (system login accounts with role-based access)
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  user_id       INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  email         VARCHAR(100) NOT NULL UNIQUE,
  full_name     VARCHAR(100) NOT NULL,
  role          ENUM('admin','doctor','receptionist','pharmacist','billing') NOT NULL,
  is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- -----------------------------------------------------------
-- 2. DEPARTMENTS
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS departments (
  dept_id      INT AUTO_INCREMENT PRIMARY KEY,
  dept_name    VARCHAR(100) NOT NULL UNIQUE,
  description  TEXT,
  is_active    BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB;

-- -----------------------------------------------------------
-- 3. DOCTORS
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS doctors (
  doctor_id      INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT          NOT NULL UNIQUE,
  dept_id        INT          NOT NULL,
  license_number VARCHAR(50)  NOT NULL UNIQUE,
  qualification  VARCHAR(255) NOT NULL,
  specialization VARCHAR(100) NOT NULL,
  phone          VARCHAR(20),
  consultation_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  available_days VARCHAR(100),  -- e.g. "Mon,Wed,Fri"
  is_active      BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -----------------------------------------------------------
-- 4. PATIENTS
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS patients (
  patient_id    INT AUTO_INCREMENT PRIMARY KEY,
  first_name    VARCHAR(50)  NOT NULL,
  last_name     VARCHAR(50)  NOT NULL,
  date_of_birth DATE         NOT NULL,
  gender        ENUM('Male','Female','Other') NOT NULL,
  phone         VARCHAR(20),
  email         VARCHAR(100),
  address       TEXT,
  blood_group   VARCHAR(5),
  emergency_contact_name   VARCHAR(100),
  emergency_contact_phone  VARCHAR(20),
  registered_by  INT,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (registered_by) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- -----------------------------------------------------------
-- 5. APPOINTMENTS
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS appointments (
  appointment_id  INT AUTO_INCREMENT PRIMARY KEY,
  patient_id      INT       NOT NULL,
  doctor_id       INT       NOT NULL,
  appointment_date DATE     NOT NULL,
  appointment_time TIME     NOT NULL,
  status          ENUM('scheduled','checked_in','in_progress','completed','cancelled','no_show')
                  NOT NULL DEFAULT 'scheduled',
  reason          TEXT,
  notes           TEXT,
  created_by      INT,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE,
  FOREIGN KEY (doctor_id)  REFERENCES doctors(doctor_id)  ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(user_id)      ON DELETE SET NULL
) ENGINE=InnoDB;

-- -----------------------------------------------------------
-- 6. MEDICAL RECORDS
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS medical_records (
  record_id     INT AUTO_INCREMENT PRIMARY KEY,
  patient_id    INT       NOT NULL,
  doctor_id     INT       NOT NULL,
  appointment_id INT,
  diagnosis     TEXT      NOT NULL,
  symptoms      TEXT,
  notes         TEXT,
  record_date   DATE      NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id)    REFERENCES patients(patient_id)    ON DELETE CASCADE,
  FOREIGN KEY (doctor_id)     REFERENCES doctors(doctor_id)      ON DELETE CASCADE,
  FOREIGN KEY (appointment_id) REFERENCES appointments(appointment_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- -----------------------------------------------------------
-- 7. PRESCRIPTIONS
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS prescriptions (
  prescription_id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id      INT       NOT NULL,
  doctor_id       INT       NOT NULL,
  appointment_id  INT,
  diagnosis_ref   TEXT,
  issued_date     DATE      NOT NULL,
  valid_until     DATE,
  notes           TEXT,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id)    REFERENCES patients(patient_id)    ON DELETE CASCADE,
  FOREIGN KEY (doctor_id)     REFERENCES doctors(doctor_id)      ON DELETE CASCADE,
  FOREIGN KEY (appointment_id) REFERENCES appointments(appointment_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- -----------------------------------------------------------
-- 8. PRESCRIPTION ITEMS
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS prescription_items (
  item_id        INT AUTO_INCREMENT PRIMARY KEY,
  prescription_id INT NOT NULL,
  medicine_name  VARCHAR(150) NOT NULL,
  dosage         VARCHAR(100) NOT NULL,
  frequency      VARCHAR(100) NOT NULL,
  duration       VARCHAR(100),
  instructions   TEXT,
  FOREIGN KEY (prescription_id) REFERENCES prescriptions(prescription_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -----------------------------------------------------------
-- 9. BILLS
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS bills (
  bill_id        INT AUTO_INCREMENT PRIMARY KEY,
  patient_id     INT           NOT NULL,
  appointment_id INT,
  bill_date      DATE          NOT NULL,
  subtotal       DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  tax            DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  discount       DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  total_amount   DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  paid_amount    DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  payment_status ENUM('unpaid','partial','paid','refunded') NOT NULL DEFAULT 'unpaid',
  payment_method ENUM('cash','card','insurance','online') DEFAULT NULL,
  payment_date   DATETIME,
  notes          TEXT,
  created_by     INT,
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id)     REFERENCES patients(patient_id) ON DELETE CASCADE,
  FOREIGN KEY (appointment_id) REFERENCES appointments(appointment_id) ON DELETE SET NULL,
  FOREIGN KEY (created_by)     REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- -----------------------------------------------------------
-- 10. BILL ITEMS
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS bill_items (
  bill_item_id  INT AUTO_INCREMENT PRIMARY KEY,
  bill_id       INT           NOT NULL,
  description   VARCHAR(255)  NOT NULL,
  quantity      INT           NOT NULL DEFAULT 1,
  unit_price    DECIMAL(10,2) NOT NULL,
  total_price   DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (bill_id) REFERENCES bills(bill_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -----------------------------------------------------------
-- INDEXES for performance optimisation
-- -----------------------------------------------------------
CREATE INDEX idx_appointments_date   ON appointments(appointment_date);
CREATE INDEX idx_appointments_status ON appointments(status);
CREATE INDEX idx_appointments_patient ON appointments(patient_id);
CREATE INDEX idx_appointments_doctor  ON appointments(doctor_id);
CREATE INDEX idx_medical_records_patient ON medical_records(patient_id);
CREATE INDEX idx_prescriptions_patient    ON prescriptions(patient_id);
CREATE INDEX idx_bills_patient       ON bills(patient_id);
CREATE INDEX idx_bills_status        ON bills(payment_status);
CREATE INDEX idx_patients_name       ON patients(last_name, first_name);
CREATE INDEX idx_users_role          ON users(role);

-- -----------------------------------------------------------
-- ROLE-BASED ACCESS CONTROL (application-level enforced)
-- Pre-defined roles: admin, doctor, receptionist, pharmacist, billing
-- -----------------------------------------------------------
INSERT IGNORE INTO users (username, password_hash, email, full_name, role)
VALUES ('admin', '$2a$10$3OKvL9Po5tB2BtF5I5w4S.GWU2C59h27YgGdNJ4AwkI.W2cprylXe', 'admin@hospital.com', 'System Administrator', 'admin');

-- -----------------------------------------------------------
-- BACKUP & RECOVERY commands (to be run manually or via cron)
-- -----------------------------------------------------------
-- Full backup:
--   mysqldump -u root -p hospital_db > hospital_db_backup_$(date +%Y%m%d).sql
-- Restore:
--   mysql -u root -p hospital_db < hospital_db_backup_YYYYMMDD.sql
--
-- For routine backups, consider using MySQL Events:
-- CREATE EVENT IF NOT EXISTS weekly_backup
--   ON SCHEDULE EVERY 1 WEEK
--   DO
--     mysqldump ...
