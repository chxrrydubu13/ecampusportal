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

// Temporarily disable authentication for testing
// requireLogin('programChair');

$conn = getDBConnection();
if ($conn === false) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

$action = $_GET['action'] ?? '';

try {
    switch ($action) {
        case 'get_program_chair_data':
            getProgramChairData($conn);
            break;
            
        case 'get_submissions':
            getSubmissions($conn);
            break;
            
        case 'update_submission_decision':
            updateSubmissionDecision($conn);
            break;
            
        case 'get_faculty_list':
            getFacultyList($conn);
            break;
            
        case 'get_courses':
            getCourses($conn);
            break;
            
        case 'save_course':
            saveCourse($conn);
            break;
            
        case 'delete_course':
            deleteCourse($conn);
            break;
            
        default:
            echo json_encode(['success' => false, 'message' => 'Invalid action']);
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'Server error: ' . $e->getMessage()]);
} finally {
    $conn->close();
}

function getProgramChairData($conn) {
    // Get course count
    $result = $conn->query("SELECT COUNT(*) as course_count FROM courses");
    $courseCount = $result->fetch_assoc()['course_count'];
    
    // Get pending submissions count
    $stmt = $conn->prepare("SELECT COUNT(*) as pending_count FROM submissions WHERE status = 'Pending PC Review'");
    $stmt->execute();
    $pendingCount = $stmt->get_result()->fetch_assoc()['pending_count'];
    $stmt->close();
    
    echo json_encode([
        'success' => true,
        'stats' => [
            'course_count' => $courseCount,
            'pending_count' => $pendingCount
        ]
    ]);
}

function getSubmissions($conn) {
    $status = $_GET['status'] ?? '';
    
    $sql = "SELECT * FROM submissions WHERE 1=1";
    
    if ($status === 'pending') {
        $sql .= " AND status = 'Pending PC Review'";
    } elseif ($status === 'recommended') {
        $sql .= " AND pc_decision = 'Recommended' AND status IN ('Pending Dean Approval', 'Approved', 'Rejected')";
    } elseif ($status === 'returned') {
        // Fixed: Only show submissions that are currently in "Returned for Revision" status
        // and NOT in final states (Approved/Rejected)
        $sql .= " AND status = 'Returned for Revision'";
    }
    
    $sql .= " ORDER BY date DESC";
    
    $result = $conn->query($sql);
    $submissions = [];
    
    while ($row = $result->fetch_assoc()) {
        $submissions[] = $row;
    }
    
    echo json_encode(['success' => true, 'submissions' => $submissions]);
}

function updateSubmissionDecision($conn) {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $submissionId = $input['submission_id'] ?? '';
    $decision = $input['decision'] ?? '';
    $comment = $input['comment'] ?? '';
    
    if (empty($submissionId) || empty($decision)) {
        echo json_encode(['success' => false, 'message' => 'Missing required fields']);
        return;
    }
    
    // Determine new status and pc_decision based on decision
    if ($decision === 'Recommended') {
        $newStatus = 'Pending Dean Approval';
        $pcDecision = 'Recommended';
    } else {
        $newStatus = 'Returned for Revision';
        $pcDecision = 'Returned for Revision'; // Make sure this is set
    }
    
    $stmt = $conn->prepare("UPDATE submissions SET pc_decision = ?, pc_comment = ?, status = ? WHERE id = ?");
    $stmt->bind_param("ssss", $pcDecision, $comment, $newStatus, $submissionId);
    $success = $stmt->execute();
    $stmt->close();
    
    if ($success) {
        // Create notification for the submitter
        $stmt = $conn->prepare("SELECT from_id FROM submissions WHERE id = ?");
        $stmt->bind_param("s", $submissionId);
        $stmt->execute();
        $result = $stmt->get_result();
        $submission = $result->fetch_assoc();
        $stmt->close();
        
        if ($submission) {
            $notificationText = "Your submission has been " . ($decision === 'Recommended' ? "recommended to the Dean" : "returned for revision");
            $stmt = $conn->prepare("INSERT INTO notifications (user_id, text, is_read) VALUES (?, ?, 0)");
            $stmt->bind_param("ss", $submission['from_id'], $notificationText);
            $stmt->execute();
            $stmt->close();
        }
        
        echo json_encode(['success' => true, 'message' => 'Submission updated successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to update submission']);
    }
}

function getFacultyList($conn) {
    $stmt = $conn->prepare("SELECT id, name, email FROM users WHERE role = 'faculty' AND status = 'Active'");
    $stmt->execute();
    $result = $stmt->get_result();
    
    $faculty = [];
    while ($row = $result->fetch_assoc()) {
        $faculty[] = $row;
    }
    $stmt->close();
    
    echo json_encode(['success' => true, 'faculty' => $faculty]);
}

function getCourses($conn) {
    $result = $conn->query("
        SELECT c.*, u.name as faculty_name 
        FROM courses c 
        LEFT JOIN users u ON c.faculty = u.id 
        ORDER BY c.id
    ");
    
    $courses = [];
    while ($row = $result->fetch_assoc()) {
        $courses[] = [
            'id' => $row['id'],
            'title' => $row['title'],
            'units' => $row['units'],
            'description' => $row['description'],
            'schedule' => $row['schedule'],
            'room' => $row['room'],
            'faculty' => $row['faculty_name'] ?: $row['faculty'],
            'slots' => [
                'current' => $row['current_slots'],
                'max' => $row['max_slots']
            ],
            'image' => $row['image']
        ];
    }
    
    echo json_encode(['success' => true, 'courses' => $courses]);
}

function saveCourse($conn) {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $courseId = $input['id'] ?? '';
    $title = $input['title'] ?? '';
    $units = $input['units'] ?? 0;
    $description = $input['description'] ?? '';
    $schedule = $input['schedule'] ?? '';
    $room = $input['room'] ?? '';
    $faculty = $input['faculty'] ?? '';
    $maxSlots = $input['max_slots'] ?? 50;
    
    if (empty($courseId) || empty($title) || empty($units)) {
        echo json_encode(['success' => false, 'message' => 'Missing required fields']);
        return;
    }
    
    // Check if course exists (update) or new (insert)
    $stmt = $conn->prepare("SELECT id FROM courses WHERE id = ?");
    $stmt->bind_param("s", $courseId);
    $stmt->execute();
    $result = $stmt->get_result();
    $existingCourse = $result->fetch_assoc();
    $stmt->close();
    
    if ($existingCourse) {
        // Update existing course
        $stmt = $conn->prepare("
            UPDATE courses 
            SET title = ?, units = ?, description = ?, schedule = ?, room = ?, faculty = ?, max_slots = ?
            WHERE id = ?
        ");
        $stmt->bind_param("sissssis", $title, $units, $description, $schedule, $room, $faculty, $maxSlots, $courseId);
        $success = $stmt->execute();
        $stmt->close();
    } else {
        // Insert new course
        $stmt = $conn->prepare("
            INSERT INTO courses (id, title, units, description, schedule, room, faculty, max_slots, current_slots)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)
        ");
        $stmt->bind_param("ssissssi", $courseId, $title, $units, $description, $schedule, $room, $faculty, $maxSlots);
        $success = $stmt->execute();
        $stmt->close();
    }
    
    if ($success) {
        echo json_encode(['success' => true, 'message' => 'Course saved successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to save course']);
    }
}

function deleteCourse($conn) {
    $courseId = $_GET['course_id'] ?? '';
    
    if (empty($courseId)) {
        echo json_encode(['success' => false, 'message' => 'Missing course ID']);
        return;
    }
    
    // Check if course has enrollments
    $stmt = $conn->prepare("SELECT COUNT(*) as enrollment_count FROM enrollments WHERE course_id = ?");
    $stmt->bind_param("s", $courseId);
    $stmt->execute();
    $result = $stmt->get_result();
    $enrollmentCount = $result->fetch_assoc()['enrollment_count'];
    $stmt->close();
    
    if ($enrollmentCount > 0) {
        echo json_encode(['success' => false, 'message' => 'Cannot delete course with existing enrollments']);
        return;
    }
    
    $stmt = $conn->prepare("DELETE FROM courses WHERE id = ?");
    $stmt->bind_param("s", $courseId);
    $success = $stmt->execute();
    $stmt->close();
    
    if ($success) {
        echo json_encode(['success' => true, 'message' => 'Course deleted successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to delete course']);
    }
}
?>