<?php
require_once 'config.php';

$conn = getDBConnection();

// Reset all course slots to 0 for testing
$reset_stmt = $conn->prepare("UPDATE courses SET current_slots = 0");
$reset_stmt->execute();
$reset_stmt->close();

// Set reasonable max slots
$update_max_stmt = $conn->prepare("UPDATE courses SET max_slots = 40 WHERE max_slots <= current_slots");
$update_max_stmt->execute();
$update_max_stmt->close();

echo "Course slots reset successfully!";
$conn->close();
?>