<?php
// api/update_ticket.php
header('Content-Type: application/json');

require 'db.php';

$data = json_decode(file_get_contents('php://input'), true);
if (!$data) {
  $data = $_POST;
}

$id = trim($data['id'] ?? '');
$status = trim($data['status'] ?? 'Closed'); // Default to closed

if (empty($id)) {
  echo json_encode(['success' => false, 'error' => 'Missing ticket ID']);
  exit();
}

try {
  $stmt = $pdo->prepare("UPDATE tickets SET status = ? WHERE id = ?");
  $stmt->execute([$status, $id]);

  // Check if row actually updated
  if ($stmt->rowCount() > 0) {
    echo json_encode(['success' => true]);
  } else {
    echo json_encode(['success' => false, 'error' => 'Ticket not found or no change made']);
  }

} catch (PDOException $e) {
  echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>