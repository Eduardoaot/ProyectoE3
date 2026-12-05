-- TillfAIlure database (MySQL 8). Run: mysql -u root -p < server/db/schema.sql
-- Run it once on an empty server. To start over: DROP DATABASE tillfailure; then run it again.
CREATE DATABASE IF NOT EXISTS tillfailure CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE tillfailure;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  birth_date DATE NOT NULL,
  role ENUM('user','trainer','admin') NOT NULL DEFAULT 'user',
  accepted_terms_at DATETIME NOT NULL,
  accepted_privacy_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE consents (
  user_id INT PRIMARY KEY,
  suit_data TINYINT(1) NOT NULL DEFAULT 0,
  health_data TINYINT(1) NOT NULL DEFAULT 0,
  share_trainer TINYINT(1) NOT NULL DEFAULT 0,
  model_improvement TINYINT(1) NOT NULL DEFAULT 0,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  short_text VARCHAR(300) NOT NULL,
  long_text TEXT,
  price_mxn INT NOT NULL,
  type ENUM('hardware','subscription','business','service') NOT NULL,
  badge VARCHAR(40)
);

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(20) NOT NULL UNIQUE,
  user_id INT NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  street VARCHAR(160) NOT NULL,
  ext_number VARCHAR(20) NOT NULL,
  neighborhood VARCHAR(120) NOT NULL,
  city VARCHAR(80) NOT NULL,
  state VARCHAR(80) NOT NULL,
  zip VARCHAR(10) NOT NULL,
  notes VARCHAR(300),
  delivery ENUM('standard','express','pickup_gym') NOT NULL,
  payment_method ENUM('on_delivery','bank_transfer','at_gym') NOT NULL,
  subtotal_mxn INT NOT NULL,
  shipping_mxn INT NOT NULL,
  total_mxn INT NOT NULL,
  status ENUM('SIMULATED') NOT NULL DEFAULT 'SIMULATED',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  size VARCHAR(20),
  quantity INT NOT NULL,
  unit_price_mxn INT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE academy_programs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(80) NOT NULL UNIQUE,
  title VARCHAR(140) NOT NULL,
  audience VARCHAR(120) NOT NULL,
  duration VARCHAR(60) NOT NULL,
  description TEXT NOT NULL,
  price_label VARCHAR(80) NOT NULL
);

CREATE TABLE enrollments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  program_id INT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_enroll (user_id, program_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (program_id) REFERENCES academy_programs(id)
);

CREATE TABLE problem_reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  category ENUM('wrong_advice','sensor','privacy','order','other') NOT NULL,
  description TEXT NOT NULL,
  contact_email VARCHAR(160),
  status ENUM('open','reviewed') NOT NULL DEFAULT 'open',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Product texts follow section 6 of the content pack.
INSERT INTO products (slug,name,short_text,long_text,price_mxn,type,badge) VALUES
('smart-suit-kit','Smart Suit Kit','Shirt, leggings, 6 sensor pods, Core Pod and charging dock. Includes 3 months of Coach Plus.','The full TillfAIlure experience. Real-time vibration alerts, technique scoring for squat, deadlift and bench press, and reports you can share with your trainer only if you want. Washable fabric made in Nuevo León.',6499,'hardware','Best seller'),
('sensor-bands-lite','Sensor Bands Lite','4 adjustable bands with pods and a Core Pod. A lighter, lower-cost way to start.','Designed for people who want to try AI coaching without the full suit. Same alerts and reports for the three main lifts, with fewer muscle readings.',2999,'hardware','New'),
('coach-plus-monthly','Coach Plus (monthly)','Full reports, "Why am I seeing this?" explanations, progress history and safe load suggestions.','The basic app (rep counting and alerts) is free with any suit.',149,'subscription',NULL),
('trainer-mode-monthly','Trainer Mode (monthly)','For certified trainers. Follow up to 30 clients who give consent, review and override AI advice.',NULL,299,'subscription','For pros'),
('gym-package-monthly','Gym Package (monthly)','10 suits on loan, 3 Trainer Mode seats and Coach Academy onboarding for your staff.',NULL,9900,'business','For gyms'),
('core-pod-takeback','Core Pod Take-Back','Return your old pod for recycling and get 15% off your next pod.',NULL,0,'service','Circular');

INSERT INTO academy_programs (slug,title,audience,duration,description,price_label) VALUES
('ai-assisted-trainer','AI-Assisted Trainer Certification','Personal trainers','6 weeks, hybrid','Learn to read AI reports, spot model errors, override advice and protect client data.','$1,500 MXN, full scholarships available'),
('safe-strength-basics','Safe Strength Basics','Gym beginners','4 online lessons','Technique for squat, deadlift and bench press, how to read your report and when to stop.','Free'),
('smart-garment-production','Smart Garment Production','Garment and assembly workers in Nuevo León','8 weeks','Paid stipend and a hiring commitment from our manufacturing partners.','Free with stipend'),
('ethical-fitness-sales','Ethical Fitness Sales','Gym sales staff','2 weeks','How to explain the product honestly: no medical claims, no guaranteed results, consent first.','Free for partner gyms'),
('community-clinics','Community Technique Clinics','Anyone without a gym membership','Ongoing','Free sessions in municipal sports centers in Monterrey.','Free');

-- Demo user. Email: demo@tillfailure.example  Password: Demo2026!
INSERT INTO users (name,email,password_hash,birth_date,role,accepted_terms_at,accepted_privacy_at) VALUES
('Demo User','demo@tillfailure.example','$2b$12$91kcBtDhracHO1mGrHMUAORfDl9ctj8cR5l3BFqF.Aq0scttdkkaS','2000-01-15','user',NOW(),NOW());
INSERT INTO consents (user_id) VALUES (1);
