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

// Temporarily disable authentication
// requireLogin('student');

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $user_id = $_GET['user_id'] ?? '';
    
    if (empty($user_id)) {
        echo json_encode(['success' => false, 'message' => 'Missing user ID']);
        exit;
    }
    
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        exit;
    }
    
    // Get notifications for user
    $stmt = $conn->prepare("
        SELECT id, user_id, text, is_read, created_at 
        FROM notifications 
        WHERE user_id = ? 
        ORDER BY created_at DESC
        LIMIT 50
    ");
    
    $stmt->bind_param("s", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $notifications = [];
    while ($row = $result->fetch_assoc()) {
        $notifications[] = [
            'id' => $row['id'],
            'text' => $row['text'],
            'read' => (bool)$row['is_read'],
            'created_at' => $row['created_at'],
            'time' => getTimeAgo($row['created_at'])
        ];
    }
    
    echo json_encode(['success' => true, 'notifications' => $notifications]);
    
    $stmt->close();
    $conn->close();
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
}

function getTimeAgo($datetime) {
    $time = strtotime($datetime);
    $time_diff = time() - $time;
    
    if ($time_diff < 60) return 'just now';
    if ($time_diff < 3600) return floor($time_diff / 60) . 'm ago';
    if ($time_diff < 86400) return floor($time_diff / 3600) . 'h ago';
    return floor($time_diff / 86400) . 'd ago';
}
?>