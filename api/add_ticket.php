<?php
// api/add_ticket.php
header('Content-Type: application/json');

require 'db.php';

// Allow both JSON payload and form-data payload
$data = json_decode(file_get_contents('php://input'), true);
if (!$data) {
  $data = $_POST;
}

$email = trim($data['email'] ?? '');
$category = trim($data['category'] ?? '');
$desc = trim($data['description'] ?? '');

if (empty($email) || empty($category) || empty($desc)) {
  echo json_encode(['success' => false, 'error' => 'Missing required fields']);
  exit();
}

$title = $category . (strlen($desc) > 20 ? ' - ' . substr($desc, 0, 20) . '...' : '');
$ticketId = 'TKT-' . rand(1000, 9999);

try {
  $stmt = $pdo->prepare("INSERT INTO tickets (id, email, title, description, status) VALUES (?, ?, ?, ?, 'Open')");
  $stmt->execute([$ticketId, $email, $title, $desc]);

  echo json_encode(['success' => true, 'id' => $ticketId, 'title' => $title]);
} catch (PDOException $e) {
  echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>