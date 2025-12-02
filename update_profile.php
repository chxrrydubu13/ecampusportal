<?php
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not authenticated']);
    exit();
}

$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    echo json_encode(['success' => false, 'message' => 'Invalid JSON data']);
    exit();
}

$user_id = $_SESSION['user_id'];
$name = $input['name'] ?? '';
$email = $input['email'] ?? '';
$title = $input['title'] ?? '';
$college = $input['college'] ?? '';

$conn = getDBConnection();
if ($conn === false) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit();
}

$stmt = $conn->prepare("UPDATE users SET name = ?, email = ?, title = ?, college = ? WHERE id = ?");
$stmt->bind_param("sssss", $name, $email, $title, $college, $user_id);

if ($stmt->execute()) {
    // Update session data
    $_SESSION['user_name'] = $name;
    $_SESSION['user_email'] = $email;
    $_SESSION['title'] = $title;
    $_SESSION['college'] = $college;
    
    echo json_encode(['success' => true, 'message' => 'Profile updated successfully']);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to update profile: ' . $conn->error]);
}

$stmt->close();
$conn->close();
?>