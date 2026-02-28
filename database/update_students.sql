USE usefred_db;

CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    course VARCHAR(255) NOT NULL,
    year VARCHAR(50) NOT NULL,
    join_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_active TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert sample data reflecting Nigerian student context
INSERT IGNORE INTO students (name, email, course, year, join_date) VALUES 
('John Smith', 'jsmith@univ.edu', 'Computer Science', 'Year 1', DATE_SUB(NOW(), INTERVAL 2 MINUTE)),
('Mary Adebayo', 'madebayo@univ.edu', 'Business Admin', 'Year 3', DATE_SUB(NOW(), INTERVAL 15 MINUTE)),
('Chukwudi Obi', 'cobi@univ.edu', 'Engineering', 'Year 2', DATE_SUB(NOW(), INTERVAL 1 HOUR)),
('Fatima Tariq', 'ftariq@univ.edu', 'Physics', 'Year 4', DATE_SUB(NOW(), INTERVAL 3 HOUR)),
('David Eze', 'deze@univ.edu', 'Mathematics', 'Year 1', DATE_SUB(NOW(), INTERVAL 1 DAY)),
('Aisha Bello', 'abello@univ.edu', 'Biology', 'Year 2', DATE_SUB(NOW(), INTERVAL 2 DAY));
