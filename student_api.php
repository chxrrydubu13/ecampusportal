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

// Enable authentication for production
// requireLogin('student');

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $action = $_GET['action'] ?? '';
    
    switch ($action) {
        case 'get_grades':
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
            
            // Get grades for this student with proper null handling
            $stmt = $conn->prepare("
                SELECT g.course_id, 
                       COALESCE(g.prelim, NULL) as prelim,
                       COALESCE(g.midterm, NULL) as midterm, 
                       COALESCE(g.finals, NULL) as finals,
                       g.last_updated
                FROM grades g 
                WHERE g.student_id = ? AND g.academic_year = ? AND g.semester = ?
                ORDER BY g.course_id
            ");
            $stmt->bind_param("sss", $student_id, $academic_year, $semester);
            $stmt->execute();
            $result = $stmt->get_result();
            
            $grades = [];
            while ($row = $result->fetch_assoc()) {
                $grades[] = [
                    'course_id' => $row['course_id'],
                    'prelim' => $row['prelim'],
                    'midterm' => $row['midterm'],
                    'finals' => $row['finals'],
                    'last_updated' => $row['last_updated']
                ];
            }
            
            echo json_encode(['success' => true, 'grades' => $grades]);
            
            $stmt->close();
            $conn->close();
            break;
            
        default:
            echo json_encode(['success' => false, 'message' => 'Invalid action']);
            break;
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
}
?>