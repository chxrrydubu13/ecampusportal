<?php
require_once 'config.php';

// Test the messages API directly
$user_id = '200922331'; // Dean user ID

$conn = getDBConnection();
$stmt = $conn->prepare("SELECT COUNT(*) as count FROM messages WHERE to_id = ? AND folder = 'inbox'");
$stmt->bind_param("s", $user_id);
$stmt->execute();
$result = $stmt->get_result();
$count = $result->fetch_assoc()['count'];

echo "Messages in inbox for user $user_id: $count\n";

$stmt = $conn->prepare("SELECT m.*, u.name as from_name FROM messages m JOIN users u ON m.from_id = u.id WHERE m.to_id = ? AND m.folder = 'inbox' ORDER BY m.created_at DESC");
$stmt->bind_param("s", $user_id);
$stmt->execute();
$result = $stmt->get_result();

echo "Messages:\n";
while ($row = $result->fetch_assoc()) {
    echo "- {$row['subject']} (from: {$row['from_name']}, read: {$row['is_read']})\n";
}

$stmt->close();
$conn->close();
?>