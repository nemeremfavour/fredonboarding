<?php
// api/get_students.php
header('Content-Type: application/json');

require 'db.php';

try {
  // 1. Get total students count
  $totalQuery = $pdo->query("SELECT COUNT(*) as count FROM students");
  $totalRegistered = $totalQuery->fetch()['count'];

  // 2. Sample 'Active Users' (let's say recent 3 days)
  $activeQuery = $pdo->query("SELECT COUNT(*) as count FROM students WHERE last_active >= DATE_SUB(NOW(), INTERVAL 3 DAY)");
  $activeUsers = $activeQuery->fetch()['count'];

  // 3. Get recent registrations (e.g., top 10)
  $recentQuery = $pdo->query("SELECT * FROM students ORDER BY join_date DESC LIMIT 10");
  $recentRegistrations = $recentQuery->fetchAll();

  // Calculate a simple 'time ago' for display
  function getTimeAgo($timestamp)
  {
    $time = strtotime($timestamp);
    $diff = time() - $time;
    if ($diff < 60)
      return "Just now";
    if ($diff < 3600)
      return floor($diff / 60) . "m ago";
    if ($diff < 86400)
      return floor($diff / 3600) . "h ago";
    return floor($diff / 86400) . "d ago";
  }

  $formattedRegistrations = array_map(function ($student) {
    return [
      'id' => $student['id'],
      'name' => $student['name'],
      'course' => $student['course'],
      'year' => $student['year'],
      'timeAgo' => getTimeAgo($student['join_date']),
      // Create initials for avatar
      'initials' => strtoupper(substr($student['name'], 0, 2))
    ];
  }, $recentRegistrations);

  echo json_encode([
    'success' => true,
    'data' => [
      'metrics' => [
        'totalRegistered' => $totalRegistered,
        'activeUsers' => $activeUsers,
        'avgSessionTime' => '45m', // Static for now
        'courseCompletion' => '68%' // Static for now
      ],
      'recent' => $formattedRegistrations
    ]
  ]);
} catch (PDOException $e) {
  echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>