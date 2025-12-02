<?php
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not authenticated']);
    exit();
}

$input = json_decode(file_get_contents('php://input'), true);
$to_email = $input['to_email'] ?? '';
$subject = $input['subject'] ?? '';
$body = $input['body'] ?? '';

if (empty($to_email) || empty($subject) || empty($body)) {
    echo json_encode(['success' => false, 'message' => 'All fields are required']);
    exit();
}

$conn = getDBConnection();
if ($conn === false) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit();
}

// Find user by email to get their ID
$stmt = $conn->prepare("SELECT id FROM users WHERE email = ?");
$stmt->bind_param("s", $to_email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode(['success' => false, 'message' => 'Recipient not found']);
    $stmt->close();
    $conn->close();
    exit();
}

$to_user = $result->fetch_assoc();
$to_id = $to_user['id'];
$from_id = $_SESSION['user_id'];

$stmt->close();

// Insert message - TWO records: one for sender (sent folder), one for recipient (inbox folder)
try {
    $conn->begin_transaction();
    
    // Message for recipient (inbox)
    $stmt1 = $conn->prepare("INSERT INTO messages (from_id, to_id, subject, body, folder) VALUES (?, ?, ?, ?, 'inbox')");
    $stmt1->bind_param("iiss", $from_id, $to_id, $subject, $body);
    $stmt1->execute();
    
    // Message for sender (sent folder)
    $stmt2 = $conn->prepare("INSERT INTO messages (from_id, to_id, subject, body, folder) VALUES (?, ?, ?, ?, 'sent')");
    $stmt2->bind_param("iiss", $from_id, $to_id, $subject, $body);
    $stmt2->execute();
    
    $conn->commit();
    
    echo json_encode(['success' => true, 'message' => 'Message sent successfully']);
} catch (Exception $e) {
    $conn->rollback();
    echo json_encode(['success' => false, 'message' => 'Failed to send message: ' . $e->getMessage()]);
}

$stmt1->close();
$stmt2->close();
$conn->close();
?>