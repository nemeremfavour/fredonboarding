<?php
// api/get_tickets.php
header('Content-Type: application/json');

require 'db.php';

try {
  $stmt = $pdo->query("SELECT * FROM tickets ORDER BY created_at DESC");
  $tickets = $stmt->fetchAll();

  // Map db results to frontend
  $output = array_map(function ($ticket) {
    return [
      'id' => $ticket['id'],
      'email' => $ticket['email'],
      'title' => $ticket['title'],
      'desc' => $ticket['description'],
      'status' => $ticket['status'],
      'date' => explode(' ', $ticket['created_at'])[0] // Return just YYYY-MM-DD
    ];
  }, $tickets);

  echo json_encode(['success' => true, 'data' => $output]);
} catch (PDOException $e) {
  echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>