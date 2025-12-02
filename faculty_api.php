<?php
require_once 'config.php';
ini_set('display_errors', 0);
ini_set('log_errors', 1);
error_reporting(E_ALL);
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

// Debug: Log the request
error_log("Faculty API called: " . $_SERVER['REQUEST_METHOD'] . " - Action: " . ($_GET['action'] ?? 'none'));

// Get the request method
$method = $_SERVER['REQUEST_METHOD'];


if ($method === 'GET') {
    $action = $_GET['action'] ?? '';

    // Debug the specific action we're looking for
    if ($action === 'create_submission') {
        error_log("Create submission called with: " . print_r($_GET, true));
    }
    
    switch ($action) {

        case 'create_submission':
            $faculty_id = $_GET['faculty_id'] ?? '';
            $type = $_GET['type'] ?? '';
            $title = $_GET['title'] ?? '';
            $body = $_GET['body'] ?? '';
            
            error_log("Processing submission: faculty=$faculty_id, type=$type, title=$title");
            
            if (empty($faculty_id) || empty($type) || empty($title) || empty($body)) {
                $response = ['success' => false, 'message' => 'Missing required parameters'];
                error_log("Missing parameters");
                echo json_encode($response);
                exit;
            }
            
            $conn = getDBConnection();
            
            if ($conn === false) {
                $response = ['success' => false, 'message' => 'Database connection failed'];
                error_log("DB connection failed");
                echo json_encode($response);
                exit;
            }
            
            // Get faculty name
            $faculty_stmt = $conn->prepare("SELECT name FROM users WHERE id = ?");
            $faculty_stmt->bind_param("s", $faculty_id);
            $faculty_stmt->execute();
            $faculty_result = $faculty_stmt->get_result();
            $faculty = $faculty_result->fetch_assoc();
            $faculty_stmt->close();
            
            if (!$faculty) {
                $response = ['success' => false, 'message' => 'Faculty not found'];
                error_log("Faculty not found: $faculty_id");
                echo json_encode($response);
                $conn->close();
                exit;
            }
            
            // Generate submission ID
            $submissionId = 'SUB' . date('YmdHis') . rand(100, 999);
            error_log("Generated submission ID: $submissionId");
            
            $stmt = $conn->prepare("
                INSERT INTO submissions (id, from_id, from_name, title, type, body, date, status, pc_decision, dean_decision, created_at) 
                VALUES (?, ?, ?, ?, ?, ?, CURDATE(), 'Pending PC Review', NULL, NULL, NOW())
            ");
            
            if (!$stmt) {
                $response = ['success' => false, 'message' => 'Prepare failed: ' . $conn->error];
                error_log("Prepare failed: " . $conn->error);
                echo json_encode($response);
                $conn->close();
                exit;
            }
            
            $stmt->bind_param("ssssss", $submissionId, $faculty_id, $faculty['name'], $title, $type, $body);
            
            if ($stmt->execute()) {
                // Create notification for program chairs
                $programChairs = $conn->query("SELECT id FROM users WHERE role = 'programChair'");
                if ($programChairs) {
                    while ($pc = $programChairs->fetch_assoc()) {
                        $notificationText = "New submission from " . $faculty['name'] . ": " . $title;
                        $conn->query("INSERT INTO notifications (user_id, text, type) VALUES ('{$pc['id']}', '$notificationText', 'submission')");
                    }
                }
                
                $response = ['success' => true, 'message' => 'Submission created successfully'];
                error_log("Submission created successfully: $submissionId");
                echo json_encode($response);
            } else {
                $response = ['success' => false, 'message' => 'Failed to create submission: ' . $conn->error];
                error_log("Execute failed: " . $conn->error);
                echo json_encode($response);
            }
            
            $stmt->close();
            $conn->close();
            break;
            case 'revise_submission':
    try {
        $submission_id = $_GET['submission_id'] ?? '';
        $faculty_id = $_GET['faculty_id'] ?? '';
        $title = $_GET['title'] ?? '';
        $body = $_GET['body'] ?? '';
        
        error_log("Revision attempt: submission_id=$submission_id, faculty_id=$faculty_id");
        
        if (empty($submission_id) || empty($faculty_id) || empty($title) || empty($body)) {
            echo json_encode(['success' => false, 'message' => 'Missing required parameters']);
            exit;
        }
        
        $conn = getDBConnection();
        
        if ($conn === false) {
            echo json_encode(['success' => false, 'message' => 'Database connection failed']);
            exit;
        }
        
        // Get faculty name first
        $faculty_stmt = $conn->prepare("SELECT name FROM users WHERE id = ?");
        $faculty_stmt->bind_param("s", $faculty_id);
        $faculty_stmt->execute();
        $faculty_result = $faculty_stmt->get_result();
        $faculty = $faculty_result->fetch_assoc();
        $faculty_stmt->close();
        
        if (!$faculty) {
            echo json_encode(['success' => false, 'message' => 'Faculty not found']);
            $conn->close();
            exit;
        }
        
        // Verify the submission belongs to this faculty and is in "Returned for Revision" status
        $check_stmt = $conn->prepare("SELECT id, from_id, status FROM submissions WHERE id = ? AND from_id = ? AND status = 'Returned for Revision'");
        $check_stmt->bind_param("ss", $submission_id, $faculty_id);
        $check_stmt->execute();
        $check_result = $check_stmt->get_result();
        $existing_submission = $check_result->fetch_assoc();
        $check_stmt->close();
        
        if (!$existing_submission) {
            echo json_encode(['success' => false, 'message' => 'Submission not found or not eligible for revision']);
            $conn->close();
            exit;
        }
        
        // Update the existing submission instead of creating a new one
        $update_stmt = $conn->prepare("
            UPDATE submissions 
            SET title = ?, body = ?, status = 'Pending PC Review', 
                pc_decision = NULL, pc_comment = NULL, 
                dean_decision = NULL, dean_comment = NULL,
                created_at = NOW()
            WHERE id = ?
        ");
        
        if (!$update_stmt) {
            echo json_encode(['success' => false, 'message' => 'Prepare failed: ' . $conn->error]);
            $conn->close();
            exit;
        }
        
        $update_stmt->bind_param("sss", $title, $body, $submission_id);
        
        if ($update_stmt->execute()) {
            // Create notification for program chairs
            $programChairs = $conn->query("SELECT id FROM users WHERE role = 'programChair'");
            if ($programChairs) {
                while ($pc = $programChairs->fetch_assoc()) {
                    $notificationText = "Revised submission from " . $faculty['name'] . ": " . $title;
                    $conn->query("INSERT INTO notifications (user_id, text, type) VALUES ('{$pc['id']}', '$notificationText', 'submission')");
                }
            }
            
            echo json_encode(['success' => true, 'message' => 'Submission revised successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Failed to revise submission: ' . $conn->error]);
        }
        
        $update_stmt->close();
        $conn->close();
        
    } catch (Exception $e) {
        error_log("Revision error: " . $e->getMessage());
        echo json_encode(['success' => false, 'message' => 'Server error: ' . $e->getMessage()]);
    }
    break;
        case 'update_profile':
            $faculty_id = $_GET['faculty_id'] ?? '';
            $name = $_GET['name'] ?? '';
            $email = $_GET['email'] ?? '';
            
            if (empty($faculty_id) || empty($name) || empty($email)) {
                echo json_encode(['success' => false, 'message' => 'Missing required parameters']);
                exit;
            }
            
            $conn = getDBConnection();
            
            if ($conn === false) {
                echo json_encode(['success' => false, 'message' => 'Database connection failed']);
                exit;
            }
            
            $update_stmt = $conn->prepare("
                UPDATE users 
                SET name = ?, email = ? 
                WHERE id = ?
            ");
            $update_stmt->bind_param("sss", $name, $email, $faculty_id);
            $result = $update_stmt->execute();
            
            $update_stmt->close();
            $conn->close();
            
            if ($result) {
                echo json_encode(['success' => true, 'message' => 'Profile updated successfully']);
            } else {
                echo json_encode(['success' => false, 'message' => 'Failed to update profile']);
            }
            break;

        case 'mark_notification_read':
            $notification_id = $_GET['notification_id'] ?? '';
            
            if (empty($notification_id)) {
                echo json_encode(['success' => false, 'message' => 'Notification ID required']);
                exit;
            }
            
            $conn = getDBConnection();
            
            if ($conn === false) {
                echo json_encode(['success' => false, 'message' => 'Database connection failed']);
                exit;
            }
            
            $update_stmt = $conn->prepare("
                UPDATE notifications 
                SET is_read = 1 
                WHERE id = ?
            ");
            $update_stmt->bind_param("i", $notification_id);
            $result = $update_stmt->execute();
            
            $update_stmt->close();
            $conn->close();
            
            if ($result) {
                echo json_encode(['success' => true, 'message' => 'Notification marked as read']);
            } else {
                echo json_encode(['success' => false, 'message' => 'Failed to mark notification as read']);
            }
            break;

        case 'get_faculty_data_filtered':
            $faculty_id = $_GET['faculty_id'] ?? '';
            $academic_year = $_GET['academic_year'] ?? '2023-2024';
            $semester = $_GET['semester'] ?? '2';
            
            if (empty($faculty_id)) {
                echo json_encode(['success' => false, 'message' => 'Missing faculty ID']);
                exit;
            }
            
            $conn = getDBConnection();
            
            if ($conn === false) {
                echo json_encode(['success' => false, 'message' => 'Database connection failed']);
                exit;
            }
            
            // Get courses handled by this faculty
            $courses_stmt = $conn->prepare("
                SELECT id, title, units, schedule, room, faculty, current_slots, max_slots
                FROM courses 
                WHERE faculty = ?
            ");
            $courses_stmt->bind_param("s", $faculty_id);
            $courses_stmt->execute();
            $courses_result = $courses_stmt->get_result();
            
            $handled_courses = [];
            while ($course = $courses_result->fetch_assoc()) {
                $handled_courses[] = $course['id'];
            }
            $courses_stmt->close();
            
            // Get schedule with filtering
            $schedule_stmt = $conn->prepare("
                SELECT c.id as code, c.title, c.schedule, c.room, 
                       c.current_slots, c.max_slots
                FROM courses c
                WHERE c.faculty = ?
                ORDER BY c.schedule
            ");
            $schedule_stmt->bind_param("s", $faculty_id);
            $schedule_stmt->execute();
            $schedule_result = $schedule_stmt->get_result();
            
            $schedule = [];
            while ($row = $schedule_result->fetch_assoc()) {
                // Parse schedule to extract day and time
                $schedule_parts = explode(' ', $row['schedule']);
                $schedule[] = [
                    'code' => $row['code'],
                    'title' => $row['title'],
                    'room' => $row['room'],
                    'day' => $schedule_parts[0] ?? '',
                    'time' => $schedule_parts[1] ?? '',
                    'slots' => [
                        'current' => $row['current_slots'],
                        'max' => $row['max_slots']
                    ]
                ];
            }
            $schedule_stmt->close();
            
            // Get student grades for each course with filtering
            $student_grades = [];
            foreach ($handled_courses as $course_id) {
                // First, get all enrolled students for this course with filters
                $enrolled_stmt = $conn->prepare("
                    SELECT e.student_id, u.name, e.status
                    FROM enrollments e 
                    JOIN users u ON e.student_id = u.id
                    WHERE e.course_id = ? AND e.academic_year = ? AND e.semester = ?
                    ORDER BY u.name
                ");
                $enrolled_stmt->bind_param("sss", $course_id, $academic_year, $semester);
                $enrolled_stmt->execute();
                $enrolled_result = $enrolled_stmt->get_result();
                
                $course_students = [];
                while ($enrolled = $enrolled_result->fetch_assoc()) {
                    $course_students[] = [
                        'id' => $enrolled['student_id'],
                        'name' => $enrolled['name'],
                        'status' => $enrolled['status']
                    ];
                }
                $enrolled_stmt->close();
                
                // Now get grades for these students with filters
                $course_grades = [];
                foreach ($course_students as $student) {
                    $grades_stmt = $conn->prepare("
                        SELECT prelim, midterm, finals, last_updated
                        FROM grades 
                        WHERE student_id = ? AND course_id = ? AND academic_year = ? AND semester = ?
                    ");
                    $grades_stmt->bind_param("ssss", $student['id'], $course_id, $academic_year, $semester);
                    $grades_stmt->execute();
                    $grades_result = $grades_stmt->get_result();
                    $grade_data = $grades_result->fetch_assoc();
                    $grades_stmt->close();
                    
                    $course_grades[] = [
                        'id' => $student['id'],
                        'name' => $student['name'],
                        'status' => $student['status'],
                        'prelim' => $grade_data['prelim'] ?? null,
                        'midterm' => $grade_data['midterm'] ?? null,
                        'finals' => $grade_data['finals'] ?? null,
                        'lastUpdate' => $grade_data['last_updated'] ?? null
                    ];
                }
                $student_grades[$course_id] = $course_grades;
            }
            
            echo json_encode([
                'success' => true,
                'faculty_data' => [
                    'handles' => $handled_courses,
                    'schedule' => $schedule,
                    'student_grades' => $student_grades,
                    'academic_year' => $academic_year,
                    'semester' => $semester
                ]
            ]);
            
            $conn->close();
            break;
            
        case 'get_campus_news':
            $conn = getDBConnection();
            
            if ($conn === false) {
                echo json_encode(['success' => false, 'message' => 'Database connection failed']);
                exit;
            }
            
            $news_stmt = $conn->prepare("
                SELECT id, title, summary, image, date_published
                FROM campus_news 
                WHERE is_active = 1
                ORDER BY date_published DESC 
                LIMIT 4
            ");
            $news_stmt->execute();
            $news_result = $news_stmt->get_result();
            
            $news = [];
            while ($row = $news_result->fetch_assoc()) {
                $news[] = [
                    'id' => $row['id'],
                    'title' => $row['title'],
                    'summary' => $row['summary'],
                    'image' => $row['image'],
                    'date' => $row['date_published']
                ];
            }
            $news_stmt->close();
            $conn->close();
            
            echo json_encode(['success' => true, 'news' => $news]);
            break;
            
        case 'get_weather_data':
            $conn = getDBConnection();
            
            if ($conn === false) {
                echo json_encode(['success' => false, 'message' => 'Database connection failed']);
                exit;
            }
            
            $weather_stmt = $conn->prepare("
                SELECT temperature, condition, location, updated_at
                FROM weather_data 
                ORDER BY updated_at DESC 
                LIMIT 1
            ");
            $weather_stmt->execute();
            $weather_result = $weather_stmt->get_result();
            $weather = $weather_result->fetch_assoc();
            
            $weather_stmt->close();
            $conn->close();
            
            if ($weather) {
                echo json_encode(['success' => true, 'weather' => $weather]);
            } else {
                // Default fallback
                echo json_encode([
                    'success' => true, 
                    'weather' => [
                        'temperature' => 29.0,
                        'condition' => 'Sunny',
                        'location' => 'Manila, PH',
                        'updated_at' => date('Y-m-d H:i:s')
                    ]
                ]);
            }
            break;
            
        case 'update_grades':
            $faculty_id = $_GET['faculty_id'] ?? '';
            $course_id = $_GET['course_id'] ?? '';
            $student_id = $_GET['student_id'] ?? '';
            $grade_type = $_GET['grade_type'] ?? '';
            $grade_value = $_GET['grade_value'] ?? '';
            $academic_year = $_GET['academic_year'] ?? '2023-2024';
            $semester = $_GET['semester'] ?? '2';
            
            if (empty($faculty_id) || empty($course_id) || empty($student_id) || empty($grade_type)) {
                echo json_encode(['success' => false, 'message' => 'Missing required parameters']);
                exit;
            }
            
            $conn = getDBConnection();
            
            if ($conn === false) {
                echo json_encode(['success' => false, 'message' => 'Database connection failed']);
                exit;
            }
            
            // Use the provided academic year and semester
            // Check if grade record exists
            $check_stmt = $conn->prepare("
                SELECT id FROM grades 
                WHERE student_id = ? AND course_id = ? AND academic_year = ? AND semester = ?
            ");
            $check_stmt->bind_param("ssss", $student_id, $course_id, $academic_year, $semester);
            $check_stmt->execute();
            $check_result = $check_stmt->get_result();
            
            if ($check_result->num_rows > 0) {
                // Update existing grade
                $update_stmt = $conn->prepare("
                    UPDATE grades 
                    SET $grade_type = ?, last_updated = NOW(), updated_by = ?
                    WHERE student_id = ? AND course_id = ? AND academic_year = ? AND semester = ?
                ");
                $update_stmt->bind_param("dsssss", $grade_value, $faculty_id, $student_id, $course_id, $academic_year, $semester);
                $result = $update_stmt->execute();
                $update_stmt->close();
            } else {
                // Insert new grade record
                $insert_stmt = $conn->prepare("
                    INSERT INTO grades (student_id, course_id, academic_year, semester, $grade_type, updated_by)
                    VALUES (?, ?, ?, ?, ?, ?)
                ");
                $insert_stmt->bind_param("ssssds", $student_id, $course_id, $academic_year, $semester, $grade_value, $faculty_id);
                $result = $insert_stmt->execute();
                $insert_stmt->close();
            }
            
            $check_stmt->close();
            $conn->close();
            
            if ($result) {
                echo json_encode(['success' => true, 'message' => 'Grade updated successfully']);
            } else {
                echo json_encode(['success' => false, 'message' => 'Failed to update grade']);
            }
            break;

        case 'get_my_submissions':
            $faculty_id = $_GET['faculty_id'] ?? '';
            
            if (empty($faculty_id)) {
                echo json_encode(['success' => false, 'message' => 'Faculty ID required']);
                exit;
            }
            
            $conn = getDBConnection();
            
            if ($conn === false) {
                echo json_encode(['success' => false, 'message' => 'Database connection failed']);
                exit;
            }
            
            $stmt = $conn->prepare("
                SELECT s.*, u.name as from_name 
                FROM submissions s 
                JOIN users u ON s.from_id = u.id 
                WHERE s.from_id = ? 
                ORDER BY s.created_at DESC
            ");
            $stmt->bind_param("s", $faculty_id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            $submissions = [];
            while ($row = $result->fetch_assoc()) {
                $submissions[] = [
                    'id' => $row['id'],
                    'from_id' => $row['from_id'],
                    'from_name' => $row['from_name'],
                    'title' => $row['title'],
                    'type' => $row['type'],
                    'date' => $row['date'],
                    'status' => $row['status'],
                    'body' => $row['body'],
                    'pc_comment' => $row['pc_comment'],
                    'pc_decision' => $row['pc_decision'],
                    'dean_comment' => $row['dean_comment'],
                    'dean_decision' => $row['dean_decision'],
                    'created_at' => $row['created_at']
                ];
            }
            
            $stmt->close();
            $conn->close();
            
            echo json_encode(['success' => true, 'submissions' => $submissions]);
            break;

        case 'get_submission':
            $submission_id = $_GET['submission_id'] ?? '';
            
            if (empty($submission_id)) {
                echo json_encode(['success' => false, 'message' => 'Submission ID required']);
                exit;
            }
            
            $conn = getDBConnection();
            
            if ($conn === false) {
                echo json_encode(['success' => false, 'message' => 'Database connection failed']);
                exit;
            }
            
            $stmt = $conn->prepare("
                SELECT s.*, u.name as from_name 
                FROM submissions s 
                JOIN users u ON s.from_id = u.id 
                WHERE s.id = ?
            ");
            $stmt->bind_param("s", $submission_id);
            $stmt->execute();
            $result = $stmt->get_result();
            $submission = $result->fetch_assoc();
            
            $stmt->close();
            $conn->close();
            
            if ($submission) {
                echo json_encode(['success' => true, 'submission' => $submission]);
            } else {
                echo json_encode(['success' => false, 'message' => 'Submission not found']);
            }
            break;
            
        default:
            echo json_encode(['success' => false, 'message' => 'Invalid action']);
            break;
    }
    
} else if ($method === 'POST') {
    // Get the raw POST data
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        echo json_encode(['success' => false, 'message' => 'Invalid JSON data']);
        exit;
    }
    
    $action = $input['action'] ?? '';
    
    switch ($action) {
        case 'create_submission':
            $facultyId = $input['faculty_id'] ?? '';
            $type = $input['type'] ?? '';
            $title = $input['title'] ?? '';
            $body = $input['body'] ?? '';
            
            if (empty($facultyId) || empty($type) || empty($title) || empty($body)) {
                echo json_encode(['success' => false, 'message' => 'All fields are required']);
                exit;
            }
            
            $conn = getDBConnection();
            
            if ($conn === false) {
                echo json_encode(['success' => false, 'message' => 'Database connection failed']);
                exit;
            }
            
            // Get faculty name
            $faculty_stmt = $conn->prepare("SELECT name FROM users WHERE id = ?");
            $faculty_stmt->bind_param("s", $facultyId);
            $faculty_stmt->execute();
            $faculty_result = $faculty_stmt->get_result();
            $faculty = $faculty_result->fetch_assoc();
            $faculty_stmt->close();
            
            if (!$faculty) {
                echo json_encode(['success' => false, 'message' => 'Faculty not found']);
                $conn->close();
                exit;
            }
            
            // Generate submission ID
            $submissionId = 'SUB' . date('YmdHis') . rand(100, 999);
            
            $stmt = $conn->prepare("
                INSERT INTO submissions (id, from_id, from_name, title, type, body, date, status, pc_decision, dean_decision, created_at) 
                VALUES (?, ?, ?, ?, ?, ?, CURDATE(), 'Pending PC Review', NULL, NULL, NOW())
            ");
            
            if (!$stmt) {
                echo json_encode(['success' => false, 'message' => 'Prepare failed: ' . $conn->error]);
                $conn->close();
                exit;
            }
            
            $stmt->bind_param("ssssss", $submissionId, $facultyId, $faculty['name'], $title, $type, $body);
            
            if ($stmt->execute()) {
                // Create notification for program chairs
                $programChairs = $conn->query("SELECT id FROM users WHERE role = 'programChair'");
                if ($programChairs) {
                    while ($pc = $programChairs->fetch_assoc()) {
                        $notificationText = "New submission from " . $faculty['name'] . ": " . $title;
                        $conn->query("INSERT INTO notifications (user_id, text, type) VALUES ('{$pc['id']}', '$notificationText', 'submission')");
                    }
                }
                
                echo json_encode(['success' => true, 'message' => 'Submission created successfully']);
            } else {
                echo json_encode(['success' => false, 'message' => 'Failed to create submission: ' . $conn->error]);
            }
            
            $stmt->close();
            $conn->close();
            break;
            
        default:
            $response = ['success' => false, 'message' => 'Invalid action: ' . $action];
            error_log("Invalid action: $action");
            echo json_encode($response);
            break;
    }
} else {
    $response = ['success' => false, 'message' => 'Invalid request method'];
    echo json_encode($response);
}
?>