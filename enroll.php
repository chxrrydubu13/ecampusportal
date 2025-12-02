<?php
require_once 'config.php';

// Set proper headers FIRST - before any output
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

// Start fresh output buffer to prevent any accidental output
ob_start();

try {
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        // Get raw input
        $json_input = file_get_contents('php://input');
        error_log("Raw input received: " . $json_input);
        
        $input = json_decode($json_input, true);
        
        if ($input === null && json_last_error() !== JSON_ERROR_NONE) {
            throw new Exception('Invalid JSON input: ' . json_last_error_msg());
        }
        
        $student_id = $input['student_id'] ?? '';
        $course_ids = $input['course_ids'] ?? []; // Now accepts array of course IDs
        $academic_year = $input['academic_year'] ?? '2023-2024';
        $semester = $input['semester'] ?? '2';
        
        // Validate input
        if (empty($student_id) || empty($course_ids)) {
            throw new Exception('Missing required fields: student_id or course_ids');
        }
        
        // Ensure course_ids is an array
        if (!is_array($course_ids)) {
            $course_ids = [$course_ids];
        }
        
        $conn = getDBConnection();
        
        if ($conn === false) {
            throw new Exception('Database connection failed');
        }
        
        $enrollment_results = [];
        $successful_enrollments = [];
        $failed_enrollments = [];
        
        // Check total units first
        $current_units = getCurrentUnits($conn, $student_id, $academic_year, $semester);
        $new_courses_units = 0;
        
        // Get unit information for all courses
        $course_units_info = [];
        foreach ($course_ids as $course_id) {
            $course_data = getCourseData($conn, $course_id);
            if ($course_data) {
                $course_units_info[$course_id] = $course_data;
                $new_courses_units += $course_data['units'];
            }
        }
        
        // Check unit limit
        $MAX_UNITS = 24;
        $new_total_units = $current_units + $new_courses_units;
        
        if ($new_total_units > $MAX_UNITS) {
            throw new Exception("Cannot enroll in selected courses. You would exceed the maximum {$MAX_UNITS} units. (Current: {$current_units} + New: {$new_courses_units} = {$new_total_units} units)");
        }
        
        // Process each course enrollment
foreach ($course_ids as $course_id) {
    try {
        // Check if already enrolled
        $check_stmt = $conn->prepare("SELECT * FROM enrollments WHERE student_id = ? AND course_id = ? AND academic_year = ? AND semester = ?");
        if (!$check_stmt) {
            throw new Exception('Database prepare failed: ' . $conn->error);
        }
        
        $check_stmt->bind_param("ssss", $student_id, $course_id, $academic_year, $semester);
        $check_stmt->execute();
        $check_result = $check_stmt->get_result();
        
        if ($check_result->num_rows > 0) {
            $failed_enrollments[] = [
                'course_id' => $course_id,
                'error' => 'Already enrolled in this course'
            ];
            $check_stmt->close();
            continue;
        }
        $check_stmt->close();
        
        // STRICT PREREQUISITE CHECK - BLOCK ENROLLMENT IF FAILED
        if (hasFailedPrerequisites($conn, $student_id, $course_id, $academic_year, $semester)) {
            $failed_enrollments[] = [
                'course_id' => $course_id,
                'error' => 'Cannot enroll due to failed prerequisites. Please retake the failed prerequisite courses first.'
            ];
            continue;
        }
        
        // Additional prerequisite checking
        $prerequisite_errors = checkPrerequisites($conn, $student_id, $course_id, $academic_year, $semester, $course_ids);
        if (!empty($prerequisite_errors)) {
            $error_message = "Cannot enroll in {$course_id}. Requirements not met:\n" . implode("\n", $prerequisite_errors);
            $failed_enrollments[] = [
                'course_id' => $course_id,
                'error' => $error_message
            ];
            continue;
        }
        
        
                
                // Enroll student with initial status as 'enrolled'
                $stmt = $conn->prepare("INSERT INTO enrollments (student_id, course_id, academic_year, semester, status) VALUES (?, ?, ?, ?, 'enrolled')");
                
                if (!$stmt) {
                    throw new Exception('Database prepare failed: ' . $conn->error);
                }
                
                $stmt->bind_param("ssss", $student_id, $course_id, $academic_year, $semester);
                
                if ($stmt->execute()) {
                    $course_title = $course_units_info[$course_id]['title'] ?? $course_id;
                    $successful_enrollments[] = [
                        'course_id' => $course_id,
                        'course_title' => $course_title,
                        'units' => $course_units_info[$course_id]['units'] ?? 0
                    ];
                } else {
                    $failed_enrollments[] = [
                        'course_id' => $course_id,
                        'error' => 'Database insert failed: ' . $stmt->error
                    ];
                }
                
                $stmt->close();
                
            } catch (Exception $e) {
                $failed_enrollments[] = [
                    'course_id' => $course_id,
                    'error' => $e->getMessage()
                ];
            }
        }
        
        // AUTO-ASSESS STUDENT STATUS AFTER SUCCESSFUL ENROLLMENTS
        $assessment_result = null;
        if (!empty($successful_enrollments)) {
            $assessment_result = assessStudentStatus($student_id, $academic_year, $semester);
        }
        
        $conn->close();
        
        $response = [
            'success' => true,
            'message' => 'Enrollment process completed',
            'successful_enrollments' => $successful_enrollments,
            'failed_enrollments' => $failed_enrollments,
            'current_units' => $current_units,
            'new_units' => $new_courses_units,
            'new_total_units' => $new_total_units,
            'status_assessment' => $assessment_result,
            'student_status' => $assessment_result['status'] ?? 'Regular'
        ];
        
        if (!empty($failed_enrollments)) {
            $response['partial_success'] = true;
        }
        
        // Clear any output buffer and send JSON
        ob_end_clean();
        echo json_encode($response);
        exit;
        
    } else {
        throw new Exception('Invalid request method. Only POST allowed.');
    }
    
} catch (Exception $e) {
    // Clear output buffer and send error
    ob_end_clean();
    error_log("Enrollment error: " . $e->getMessage());
    echo json_encode([
        'success' => false, 
        'message' => $e->getMessage()
    ]);
    exit;
}

/**
 * Get current units for student
 */
function getCurrentUnits($conn, $student_id, $academic_year, $semester) {
    $unit_check_stmt = $conn->prepare("
        SELECT SUM(c.units) as total_units 
        FROM enrollments e 
        JOIN courses c ON e.course_id = c.id 
        WHERE e.student_id = ? AND e.academic_year = ? AND e.semester = ? AND e.status = 'enrolled'
    ");
    
    if (!$unit_check_stmt) {
        return 0;
    }
    
    $unit_check_stmt->bind_param("sss", $student_id, $academic_year, $semester);
    $unit_check_stmt->execute();
    $unit_result = $unit_check_stmt->get_result();
    $unit_data = $unit_result->fetch_assoc();
    $current_units = (float)($unit_data['total_units'] ?? 0);
    $unit_check_stmt->close();
    
    return $current_units;
}

/**
 * Get course data
 */
function getCourseData($conn, $course_id) {
    $course_stmt = $conn->prepare("SELECT id, title, units FROM courses WHERE id = ?");
    if (!$course_stmt) {
        return null;
    }
    
    $course_stmt->bind_param("s", $course_id);
    $course_stmt->execute();
    $course_result = $course_stmt->get_result();
    $course_data = $course_result->fetch_assoc();
    $course_stmt->close();
    
    return $course_data;
}

/**
 * Check if student has failed prerequisites for a course
 */
function hasFailedPrerequisites($conn, $student_id, $course_id, $academic_year, $semester) {
    // Get requirements for this course
    $req_stmt = $conn->prepare("
        SELECT required_course_id, requirement_type, min_grade 
        FROM course_requirements 
        WHERE course_id = ? AND requirement_type = 'prerequisite'
    ");
    
    if (!$req_stmt) {
        return false;
    }
    
    $req_stmt->bind_param("s", $course_id);
    $req_stmt->execute();
    $req_result = $req_stmt->get_result();
    
    while ($requirement = $req_result->fetch_assoc()) {
        $required_course_id = $requirement['required_course_id'];
        $min_grade = floatval($requirement['min_grade']);
        
        // Check if required course was taken and grade is available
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
                // If grade is worse than minimum required (higher number = worse grade)
                // 5.0 is failing, 3.0 is passing, so > min_grade means failed
                if ($actual_grade > $min_grade) {
                    error_log("Failed prerequisite: {$required_course_id} - Grade: {$actual_grade}, Required: ≤{$min_grade}");
                    $grade_stmt->close();
                    $req_stmt->close();
                    return true; // Has failed prerequisites
                }
            }
            $grade_stmt->close();
        }
    }
    
    $req_stmt->close();
    return false; // No failed prerequisites
}

/**
 * NEW FUNCTION: Check prerequisites before allowing enrollment
 * Now accepts $selected_courses to check corequisites among selected courses
 */
function checkPrerequisites($conn, $student_id, $course_id, $academic_year, $semester, $selected_courses = []) {
    $errors = [];
    
    // Check if course_requirements table exists
    $table_check = $conn->query("SHOW TABLES LIKE 'course_requirements'");
    if ($table_check->num_rows == 0) {
        return $errors; // No prerequisites defined
    }
    
    // Get requirements for this course
    $req_stmt = $conn->prepare("
        SELECT required_course_id, requirement_type, min_grade 
        FROM course_requirements 
        WHERE course_id = ?
    ");
    
    if (!$req_stmt) {
        return $errors;
    }
    
    $req_stmt->bind_param("s", $course_id);
    $req_stmt->execute();
    $req_result = $req_stmt->get_result();
    
    while ($requirement = $req_result->fetch_assoc()) {
        $required_course_id = $requirement['required_course_id'];
        $requirement_type = $requirement['requirement_type'];
        $min_grade = floatval($requirement['min_grade']);
        
        // For prerequisites, check any previous semesters
        if ($requirement_type === 'prerequisite') {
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
                        $errors[] = "Failed prerequisite: {$required_course_id} (Grade: {$actual_grade}, Required: ≤{$min_grade})";
                    }
                } else {
                    $errors[] = "Missing prerequisite: {$required_course_id} not taken in any previous semester";
                }
                $grade_stmt->close();
            }
        }
        
        // For corequisites, check current semester enrollment OR if it's in selected courses
        if ($requirement_type === 'corequisite') {
            $coreq_stmt = $conn->prepare("
                SELECT course_id FROM enrollments 
                WHERE student_id = ? AND course_id = ? AND academic_year = ? AND semester = ?
            ");
            
            if ($coreq_stmt) {
                $coreq_stmt->bind_param("ssss", $student_id, $required_course_id, $academic_year, $semester);
                $coreq_stmt->execute();
                $coreq_result = $coreq_stmt->get_result();
                
                // Check if already enrolled OR if it's in the current selection
                $is_enrolled = $coreq_result->num_rows > 0;
                $is_selected = in_array($required_course_id, $selected_courses);
                
                if (!$is_enrolled && !$is_selected) {
                    $errors[] = "Missing corequisite: {$required_course_id} - must be enrolled simultaneously";
                }
                $coreq_stmt->close();
            }
        }
    }
    
    $req_stmt->close();
    return $errors;
}

/**
 * Assess student status based on prerequisites and corequisites
 */
function assessStudentStatus($student_id, $academic_year, $semester) {
    try {
        $conn = getDBConnection();
        
        if ($conn === false) {
            error_log("Database connection failed for status assessment");
            return null;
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
        $updated_count = 0;
        foreach ($current_enrollments as $course_id => $current_status) {
            if ($current_status === 'enrolled') {
                $update_stmt = $conn->prepare("
                    UPDATE enrollments 
                    SET status = ? 
                    WHERE student_id = ? AND course_id = ? AND academic_year = ? AND semester = ?
                ");
                
                if ($update_stmt) {
                    $update_stmt->bind_param("sssss", $new_status, $student_id, $course_id, $academic_year, $semester);
                    $update_stmt->execute();
                    $update_stmt->close();
                    $updated_count++;
                }
            }
        }
        
        $conn->close();
        
        error_log("Status assessment: {$student_id} classified as {$new_status}, updated {$updated_count} enrollments");
        
        return [
            'status' => $new_status,
            'is_irregular' => $is_irregular,
            'failed_requirements' => $failed_requirements,
            'updated_enrollments' => $updated_count,
            'message' => $is_irregular ? 
                "Student classified as Irregular due to failed prerequisites/corequisites" :
                "Student classified as Regular"
        ];
        
    } catch (Exception $e) {
        error_log("Status assessment error: " . $e->getMessage());
        return null;
    }
}

/**
 * Check for failed prerequisites and corequisites
 */
function checkFailedRequirements($conn, $student_id, $academic_year, $semester, $current_enrollments) {
    $failed_requirements = [];
    
    // Get grades from previous semester
    $grades_stmt = $conn->prepare("
        SELECT course_id, prelim, midterm, finals 
        FROM grades 
        WHERE student_id = ? AND academic_year = ? AND semester = ?
    ");
    
    if (!$grades_stmt) {
        return $failed_requirements;
    }
    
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
    
    // Check if course_requirements table exists
    $table_check = $conn->query("SHOW TABLES LIKE 'course_requirements'");
    if ($table_check->num_rows == 0) {
        return $failed_requirements;
    }
    
    // Check each currently enrolled course for requirements
    foreach ($current_enrollments as $course_id => $status) {
        $requirements_stmt = $conn->prepare("
            SELECT cr.required_course_id, cr.requirement_type, cr.min_grade
            FROM course_requirements cr
            WHERE cr.course_id = ?
        ");
        
        if (!$requirements_stmt) {
            continue;
        }
        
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
                
                // Check if grade meets minimum requirement (grades are 1.0-5.0, where 1.0 is highest)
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