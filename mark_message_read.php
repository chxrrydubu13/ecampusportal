<?php
require_once 'config.php';
header('Content-Type: application/json');

// Temporarily disable authentication for testing
// if (!isset($_SESSION['user_id'])) {
//     echo json_encode(['success' => false, 'message' => 'Not authenticated']);
//     exit();
// }

$input = json_decode(file_get_contents('php://input'), true);
$message_id = $input['message_id'] ?? '';

if (empty($message_id)) {
    echo json_encode(['success' => false, 'message' => 'Message ID is required']);
    exit();
}

$conn = getDBConnection();
if ($conn === false) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit();
}

$stmt = $conn->prepare("UPDATE messages SET is_read = 1 WHERE id = ?");
$stmt->bind_param("i", $message_id);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Message marked as read']);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to mark message as read']);
}

$stmt->close();
$conn->close();
?>