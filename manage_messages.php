<?php
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not authenticated']);
    exit();
}

$input = json_decode(file_get_contents('php://input'), true);
$action = $input['action'] ?? '';
$message_id = $input['message_id'] ?? '';

if (empty($action) || empty($message_id)) {
    echo json_encode(['success' => false, 'message' => 'Action and Message ID are required']);
    exit();
}

$conn = getDBConnection();
if ($conn === false) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit();
}

if ($action === 'archive') {
    $stmt = $conn->prepare("UPDATE messages SET folder = 'archive' WHERE id = ?");
    $stmt->bind_param("i", $message_id);
} elseif ($action === 'delete') {
    $stmt = $conn->prepare("DELETE FROM messages WHERE id = ?");
    $stmt->bind_param("i", $message_id);
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid action']);
    $conn->close();
    exit();
}

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Operation completed successfully']);
} else {
    echo json_encode(['success' => false, 'message' => 'Operation failed: ' . $conn->error]);
}

$stmt->close();
$conn->close();
?>