<?php
require_once 'config.php';
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

// Temporarily disable authentication for testing
// if (!isset($_SESSION['user_id'])) {
//     echo json_encode(['success' => false, 'message' => 'Not authenticated']);
//     exit();
// }

$input = json_decode(file_get_contents('php://input'), true);
$notification_id = $input['notification_id'] ?? '';

if (empty($notification_id)) {
    echo json_encode(['success' => false, 'message' => 'Notification ID is required']);
    exit();
}

$conn = getDBConnection();
if ($conn === false) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit();
}

$stmt = $conn->prepare("UPDATE notifications SET is_read = 1 WHERE id = ?");
$stmt->bind_param("i", $notification_id);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Notification marked as read']);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to mark notification as read: ' . $conn->error]);
}

$stmt->close();
$conn->close();
?>