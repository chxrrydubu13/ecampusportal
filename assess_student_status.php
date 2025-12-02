<?php
require_once 'config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

try {
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $json_input = file_get_contents('php://input');
        $input = json_decode($json_input, true);
        
        $student_id = $input['student_id'] ?? '';
        $academic_year = $input['academic_year'] ?? '2023-2024';
        $semester = $input['semester'] ?? '2';
        
        if (empty($student_id)) {
            throw new Exception('Missing student ID');
        }
        
        $conn = getDBConnection();
        
        if ($conn === false) {
            throw new Exception('Database connection failed');
        }
        
        // Get student's current enrollments
        $enrollment_stmt = $conn->prepare("
            SELECT course_id, status 
            FROM enrollments 
            WHERE student_id = ? AND academic_year = ? AND semester = ?
        ");
        $enrollment_stmt->bind_param("sss", $student_id, $academic_year, $semester);
        $enrollment_stmt->execute();
        $enrollment_result = $enrollment_stmt->get_result();
        
        $current_enrollments = [];
        while ($row = $enrollment_result->fetch_assoc()) {
            $current_enrollments[$row['course_id']] = $row['status'];
        }
        $enrollment_stmt->close();
        
        // Check for failed prerequisites/corequisites from previous semester
        $previous_semester = ($semester == '2') ? '1' : '2';
        $previous_year = ($semester == '1') ? (intval(explode('-', $academic_year)[0]) - 1) . '-' . (intval(explode('-', $academic_year)[1]) - 1) : $academic_year;
        
        $failed_requirements = checkFailedRequirements($conn, $student_id, $previous_year, $previous_semester, $current_enrollments);
        
        // Determine student status
        $is_irregular = count($failed_requirements) > 0;
        $new_status = $is_irregular ? 'Irregular' : 'Regular';
        
        // Update enrollment statuses
        foreach ($current_enrollments as $course_id => $current_status) {
            if ($current_status === 'enrolled') {
                $update_stmt = $conn->prepare("
                    UPDATE enrollments 
                    SET status = ? 
                    WHERE student_id = ? AND course_id = ? AND academic_year = ? AND semester = ?
                ");
                $update_stmt->bind_param("sssss", $new_status, $student_id, $course_id, $academic_year, $semester);
                $update_stmt->execute();
                $update_stmt->close();
            }
        }
        
        $conn->close();
        
        echo json_encode([
            'success' => true,
            'status' => $new_status,
            'is_irregular' => $is_irregular,
            'failed_requirements' => $failed_requirements,
            'message' => $is_irregular ? 
                "Student classified as Irregular due to failed prerequisites/corequisites" :
                "Student classified as Regular"
        ]);
        
    } else {
        throw new Exception('Invalid request method. Only POST allowed.');
    }
    
} catch (Exception $e) {
    error_log("Status assessment error: " . $e->getMessage());
    echo json_encode([
        'success' => false, 
        'message' => $e->getMessage()
    ]);
}

function checkFailedRequirements($conn, $student_id, $academic_year, $semester, $current_enrollments) {
    $failed_requirements = [];
    
    // Get grades from previous semester
    $grades_stmt = $conn->prepare("
        SELECT course_id, prelim, midterm, finals 
        FROM grades 
        WHERE student_id = ? AND academic_year = ? AND semester = ?
    ");
    $grades_stmt->bind_param("sss", $student_id, $academic_year, $semester);
    $grades_stmt->execute();
    $grades_result = $grades_stmt->get_result();
    
    $previous_grades = [];
    while ($row = $grades_result->fetch_assoc()) {
        // Use finals grade if available, otherwise midterm, otherwise prelim
        $final_grade = $row['finals'] ?? $row['midterm'] ?? $row['prelim'] ?? null;
        if ($final_grade !== null) {
            $previous_grades[$row['course_id']] = floatval($final_grade);
        }
    }
    $grades_stmt->close();
    
    // Check each currently enrolled course for requirements
    foreach ($current_enrollments as $course_id => $status) {
        $requirements_stmt = $conn->prepare("
            SELECT cr.required_course_id, cr.requirement_type, cr.min_grade
            FROM course_requirements cr
            WHERE cr.course_id = ?
        ");
        $requirements_stmt->bind_param("s", $course_id);
        $requirements_stmt->execute();
        $requirements_result = $requirements_stmt->get_result();
        
        while ($requirement = $requirements_result->fetch_assoc()) {
            $required_course_id = $requirement['required_course_id'];
            $requirement_type = $requirement['requirement_type'];
            $min_grade = floatval($requirement['min_grade']);
            
            // Check if required course was taken and grade is available
            if (isset($previous_grades[$required_course_id])) {
                $actual_grade = $previous_grades[$required_course_id];
                
                // Check if grade meets minimum requirement
                if ($actual_grade > $min_grade) {
                    // Student failed this requirement
                    $failed_requirements[] = [
                        'current_course' => $course_id,
                        'required_course' => $required_course_id,
                        'requirement_type' => $requirement_type,
                        'min_grade_required' => $min_grade,
                        'actual_grade' => $actual_grade,
                        'reason' => "Failed $requirement_type: $required_course_id (Grade: $actual_grade, Required: ≤$min_grade)"
                    ];
                }
            } else {
                // Required course not found in previous grades
                // For corequisites, check if it's enrolled in current semester
                if ($requirement_type === 'corequisite') {
                    if (!isset($current_enrollments[$required_course_id])) {
                        $failed_requirements[] = [
                            'current_course' => $course_id,
                            'required_course' => $required_course_id,
                            'requirement_type' => $requirement_type,
                            'reason' => "Missing corequisite: $required_course_id not enrolled in current semester"
                        ];
                    }
                } else {
                    // Prerequisite not taken in previous semester
                    $failed_requirements[] = [
                        'current_course' => $course_id,
                        'required_course' => $required_course_id,
                        'requirement_type' => $requirement_type,
                        'reason' => "Missing prerequisite: $required_course_id not taken in previous semester"
                    ];
                }
            }
        }
        $requirements_stmt->close();
    }
    
    return $failed_requirements;
}
?>