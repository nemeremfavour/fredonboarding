<?php
// api/add_lecturer.php
header('Content-Type: application/json');

require 'db.php';

// Get POST data (since frontend will probably send JSON)
$data = json_decode(file_get_contents('php://input'), true);

if (!$data) {
  // Fallback for form-data
  $data = $_POST;
}

$name = trim($data['name'] ?? '');
$email = trim($data['email'] ?? '');
$phone = trim($data['phone'] ?? '');
$department = trim($data['department'] ?? '');

if (empty($name) || empty($email) || empty($department)) {
  echo json_encode(['success' => false, 'error' => 'Missing required fields']);
  exit();
}

try {
  $stmt = $pdo->prepare("INSERT INTO lecturers (name, email, phone, department, join_date, status) VALUES (?, ?, ?, ?, CURDATE(), 'active')");
  $stmt->execute([$name, $email, $phone, $department]);

  $newId = $pdo->lastInsertId();
  echo json_encode(['success' => true, 'id' => $newId]);
} catch (PDOException $e) {
  echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>