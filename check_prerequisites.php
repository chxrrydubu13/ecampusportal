<?php
require_once 'config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

try {
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $json_input = file_get_contents('php://input');
        $input = json_decode($json_input, true);
        
        $student_id = $input['student_id'] ?? '';
        $course_id = $input['course_id'] ?? '';
        $academic_year = $input['academic_year'] ?? '2023-2024';
        $semester = $input['semester'] ?? '2';
        
        if (empty($student_id) || empty($course_id)) {
            throw new Exception('Missing required fields');
        }
        
        $conn = getDBConnection();
        
        if ($conn === false) {
            throw new Exception('Database connection failed');
        }
        
        // Check prerequisites
        $canEnroll = true;
        $failedPrerequisites = [];
        
        $req_stmt = $conn->prepare("
            SELECT required_course_id, requirement_type, min_grade 
            FROM course_requirements 
            WHERE course_id = ? AND requirement_type = 'prerequisite'
        ");
        
        if ($req_stmt) {
            $req_stmt->bind_param("s", $course_id);
            $req_stmt->execute();
            $req_result = $req_stmt->get_result();
            
            while ($requirement = $req_result->fetch_assoc()) {
                $required_course_id = $requirement['required_course_id'];
                $min_grade = floatval($requirement['min_grade']);
                
                // Check previous semester grades
                $grade_stmt = $conn->prepare("
                    SELECT finals FROM grades 
                    WHERE student_id = ? AND course_id = ? 
                    AND (
                        (academic_year = ? AND semester < ?) 
                        OR academic_year < ?
                    )
                    ORDER BY academic_year DESC, semester DESC 
                    LIMIT 1
                ");
                
                if ($grade_stmt) {
                    $current_year = $academic_year;
                    $current_sem = $semester;
                    $grade_stmt->bind_param("sssss", $student_id, $required_course_id, $current_year, $current_sem, $current_year);
                    $grade_stmt->execute();
                    $grade_result = $grade_stmt->get_result();
                    
                    if ($grade_row = $grade_result->fetch_assoc()) {
                        $actual_grade = floatval($grade_row['finals']);
                        if ($actual_grade > $min_grade) {
                            $canEnroll = false;
                            $failedPrerequisites[] = [
                                'course_id' => $required_course_id,
                                'required_grade' => $min_grade,
                                'actual_grade' => $actual_grade,
                                'message' => "Failed prerequisite: {$required_course_id} (Grade: {$actual_grade}, Required: ≤{$min_grade})"
                            ];
                        }
                    }
                    $grade_stmt->close();
                }
            }
            $req_stmt->close();
        }
        
        $conn->close();
        
        echo json_encode([
            'success' => true,
            'canEnroll' => $canEnroll,
            'failedPrerequisites' => $failedPrerequisites,
            'message' => $canEnroll ? 'Can enroll' : 'Cannot enroll due to failed prerequisites'
        ]);
        
    } else {
        throw new Exception('Invalid request method');
    }
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'canEnroll' => true, // Default to allowing enrollment on error
        'failedPrerequisites' => [],
        'message' => $e->getMessage()
    ]);
}
?>