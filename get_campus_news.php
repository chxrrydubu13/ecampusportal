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
    
    $result = $conn->query("
        SELECT id, title, summary, image, date_published, is_active 
        FROM campus_news 
        ORDER BY date_published DESC, created_at DESC
    ");
    
    $news = [];
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $news[] = $row;
        }
        echo json_encode(['success' => true, 'news' => $news]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to fetch news']);
    }
    
    $conn->close();
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
}
?>