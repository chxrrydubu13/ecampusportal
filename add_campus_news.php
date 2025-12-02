<?php
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id']) || ($_SESSION['user_role'] !== 'admin' && $_SESSION['user_role'] !== 'faculty')) {
    echo json_encode(['success' => false, 'message' => 'Access denied']);
    exit();
}

$input = json_decode(file_get_contents('php://input'), true);
$action = $input['action'] ?? '';

$conn = getDBConnection();
if ($conn === false) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit();
}

if ($action === 'add') {
    $title = $input['title'] ?? '';
    $summary = $input['summary'] ?? '';
    $content = $input['content'] ?? '';
    $image = $input['image'] ?? 'https://placehold.co/600x400/3B82F6/FFFFFF?text=Campus+News';
    
    if (empty($title) || empty($summary)) {
        echo json_encode(['success' => false, 'message' => 'Title and summary are required']);
        exit();
    }
    
    $date_published = date('Y-m-d');
    $created_by = $_SESSION['user_id'];
    
    $stmt = $conn->prepare("INSERT INTO campus_news (title, summary, image, content, date_published, created_by) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("ssssss", $title, $summary, $image, $content, $date_published, $created_by);
    
    if ($stmt->execute()) {
        // Create notification for all users
        createNewsNotification($conn, $title);
        
        echo json_encode(['success' => true, 'message' => 'Campus news added successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to add campus news: ' . $conn->error]);
    }
    
    $stmt->close();
} elseif ($action === 'update') {
    $id = $input['id'] ?? '';
    $title = $input['title'] ?? '';
    $summary = $input['summary'] ?? '';
    $content = $input['content'] ?? '';
    $image = $input['image'] ?? '';
    
    if (empty($id) || empty($title) || empty($summary)) {
        echo json_encode(['success' => false, 'message' => 'All fields are required']);
        exit();
    }
    
    $stmt = $conn->prepare("UPDATE campus_news SET title = ?, summary = ?, image = ?, content = ? WHERE id = ?");
    $stmt->bind_param("ssssi", $title, $summary, $image, $content, $id);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Campus news updated successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to update campus news: ' . $conn->error]);
    }
    
    $stmt->close();
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid action']);
}

$conn->close();

function createNewsNotification($conn, $title) {
    // Get all students, faculty, deans, and program chairs
    $result = $conn->query("SELECT id FROM users WHERE role IN ('student', 'faculty', 'dean', 'programChair') AND status = 'Active'");
    
    while ($user = $result->fetch_assoc()) {
        $notification_text = "New campus news: " . $title;
        $stmt = $conn->prepare("INSERT INTO notifications (user_id, text) VALUES (?, ?)");
        $stmt->bind_param("ss", $user['id'], $notification_text);
        $stmt->execute();
        $stmt->close();
    }
}
?>