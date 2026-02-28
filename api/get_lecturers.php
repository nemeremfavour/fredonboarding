<?php
// api/get_lecturers.php
header('Content-Type: application/json');

require 'db.php';

try {
  $stmt = $pdo->query("SELECT * FROM lecturers ORDER BY created_at DESC");
  $lecturers = $stmt->fetchAll();

  // Map db results to the frontend's expected format if necessary
  $output = array_map(function ($lecturer) {
    return [
      'id' => $lecturer['id'],
      'name' => $lecturer['name'],
      'email' => $lecturer['email'],
      'phone' => $lecturer['phone'], // Added
      'dept' => $lecturer['department'],
      'joinDate' => $lecturer['join_date'],
      'status' => $lecturer['status']
    ];
  }, $lecturers);

  echo json_encode(['success' => true, 'data' => $output]);
} catch (PDOException $e) {
  echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>