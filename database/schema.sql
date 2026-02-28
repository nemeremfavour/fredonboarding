CREATE DATABASE IF NOT EXISTS usefred_db;
USE usefred_db;

CREATE TABLE IF NOT EXISTS lecturers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(50) NOT NULL,
    department VARCHAR(100) NOT NULL,
    join_date DATE NOT NULL,
    status ENUM('active', 'inactive', 'closed') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tickets (
    id VARCHAR(20) PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    status ENUM('Open', 'Closed', 'Pending') DEFAULT 'Open',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample data
INSERT IGNORE INTO lecturers (name, email, phone, department, join_date, status) VALUES 
('Dr. Sarah Johnson', 's.johnson@usefred.xyz', '08012345678', 'Computer Science', '2025-08-15', 'active'),
('Prof. Michael Chen', 'm.chen@usefred.xyz', '08087654321', 'Mathematics', '2025-09-01', 'active');

INSERT IGNORE INTO tickets (id, email, title, description, status) VALUES 
('TKT-9284', 'lecturer12@univ.edu', 'Login Issue', 'Cannot log into the portal since yesterday', 'Open'),
('TKT-4710', 'student89@univ.edu', 'Course Material Not Loading', 'The PDF for week 3 is blank', 'Closed');
