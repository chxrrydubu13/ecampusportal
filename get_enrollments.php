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

// Temporarily bypass authentication for testing
// requireLogin('student');

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $student_id = $_GET['student_id'] ?? '';
    $academic_year = $_GET['academic_year'] ?? '2023-2024';
    $semester = $_GET['semester'] ?? '2';
    
    if (empty($student_id)) {
        echo json_encode(['success' => false, 'message' => 'Missing student ID']);
        exit;
    }
    
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        exit;
    }
    
    // Get enrolled courses for this student with faculty names for specific AY and semester
    $stmt = $conn->prepare("
        SELECT e.course_id, c.title, c.units, c.schedule, c.room, u.name as faculty_name 
        FROM enrollments e 
        JOIN courses c ON e.course_id = c.id 
        LEFT JOIN users u ON c.faculty = u.id
        WHERE e.student_id = ? AND e.academic_year = ? AND e.semester = ?
    ");
    $stmt->bind_param("sss", $student_id, $academic_year, $semester);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $enrolled_courses = [];
    while ($row = $result->fetch_assoc()) {
        $enrolled_courses[] = $row['course_id'];
    }
    
    echo json_encode(['success' => true, 'enrolled_courses' => $enrolled_courses]);
    
    $stmt->close();
    $conn->close();
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
}
?>