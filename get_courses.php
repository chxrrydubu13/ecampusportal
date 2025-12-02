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
// requireLogin();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        exit;
    }
    
    // Get all courses with current enrollment count and faculty names
    $stmt = $conn->prepare("
        SELECT c.*, 
               u.name as faculty_name,
               COUNT(e.id) as current_enrollment
        FROM courses c 
        LEFT JOIN users u ON c.faculty = u.id
        LEFT JOIN enrollments e ON c.id = e.course_id AND e.academic_year = '2023-2024' AND e.semester = '2' AND e.status = 'enrolled'
        GROUP BY c.id
        ORDER BY c.id
    ");
    
    $stmt->execute();
    $result = $stmt->get_result();
    
    $courses = [];
    while ($row = $result->fetch_assoc()) {
        $courses[] = [
            'id' => $row['id'],
            'title' => $row['title'],
            'units' => (int)$row['units'],
            'description' => $row['description'],
            'schedule' => $row['schedule'],
            'room' => $row['room'],
            'faculty' => $row['faculty_name'], // Now using faculty name instead of ID
            'current_slots' => (int)$row['current_enrollment'],
            'max_slots' => (int)$row['max_slots'],
            'image' => $row['image']
        ];
    }
    
    echo json_encode(['success' => true, 'courses' => $courses]);
    
    $stmt->close();
    $conn->close();
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
}
?>