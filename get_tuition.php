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
    
    // Get tuition assessment
    $stmt = $conn->prepare("
        SELECT assessment_per_unit, miscellaneous 
        FROM tuition 
        WHERE student_id = ? AND academic_year = ? AND semester = ?
    ");
    
    $stmt->bind_param("sss", $student_id, $academic_year, $semester);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $tuition_data = $result->fetch_assoc();
    
    if (!$tuition_data) {
        // Return default values if no specific tuition record found
        $tuition_data = [
            'assessment_per_unit' => 500.00,
            'miscellaneous' => 3500.00
        ];
    }
    
    echo json_encode(['success' => true, 'tuition' => $tuition_data]);
    
    $stmt->close();
    $conn->close();
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
}
?>