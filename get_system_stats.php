<?php
require_once 'config.php';
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        exit;
    }
    
    $stats = [];
    
    // Total users
    $result = $conn->query("SELECT COUNT(*) as total FROM users WHERE id NOT LIKE '%_archived'");
    $stats['totalUsers'] = $result->fetch_assoc()['total'];
    
    // Active users
    $result = $conn->query("SELECT COUNT(*) as active FROM users WHERE id NOT LIKE '%_archived' AND status = 'Active'");
    $stats['activeUsers'] = $result->fetch_assoc()['active'];
    
    // Total announcements
    $result = $conn->query("SELECT COUNT(*) as total FROM announcements WHERE archived = 0");
    $stats['totalAnnouncements'] = $result->fetch_assoc()['total'];
    
    // Unread messages (for current admin)
    if (isset($_SESSION['user_id'])) {
        $user_id = $_SESSION['user_id'];
        $result = $conn->query("SELECT COUNT(*) as unread FROM messages WHERE to_id = '$user_id' AND is_read = 0");
        $stats['unreadMessages'] = $result->fetch_assoc()['unread'];
    } else {
        $stats['unreadMessages'] = 0;
    }
    
    // Unread notifications (for current admin)
    if (isset($_SESSION['user_id'])) {
        $user_id = $_SESSION['user_id'];
        $result = $conn->query("SELECT COUNT(*) as unread FROM notifications WHERE user_id = '$user_id' AND is_read = 0");
        $stats['unreadNotifications'] = $result->fetch_assoc()['unread'];
    } else {
        $stats['unreadNotifications'] = 0;
    }
    
    // System health
    $stats['systemHealth'] = 'Good';
    
    $conn->close();
    echo json_encode(['success' => true, 'stats' => $stats]);
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
}
?>