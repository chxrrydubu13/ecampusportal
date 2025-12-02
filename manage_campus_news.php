<?php
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'admin') {
    echo json_encode(['success' => false, 'message' => 'Access denied']);
    exit();
}

$input = json_decode(file_get_contents('php://input'), true);
$action = $input['action'] ?? '';
$id = $input['id'] ?? '';

if (empty($action) || empty($id)) {
    echo json_encode(['success' => false, 'message' => 'Action and ID are required']);
    exit();
}

$conn = getDBConnection();
if ($conn === false) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit();
}

if ($action === 'archive') {
    $stmt = $conn->prepare("UPDATE campus_news SET is_active = 0 WHERE id = ?");
    $stmt->bind_param("i", $id);
} elseif ($action === 'restore') {
    $stmt = $conn->prepare("UPDATE campus_news SET is_active = 1 WHERE id = ?");
    $stmt->bind_param("i", $id);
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