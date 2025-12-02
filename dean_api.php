<?php
require_once 'config.php';

header('Content-Type: application/json');

// Check if user is dean
if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'dean') {
    echo json_encode(['success' => false, 'message' => 'Access denied']);
    exit();
}

$action = $_GET['action'] ?? '';

try {
    switch ($action) {
        case 'get_data':
            getDeanData();
            break;
        case 'get_submissions':
            getSubmissions();
            break;
        case 'get_submission':
            getSubmissionById();
            break;
        case 'update_submission_decision':
            updateSubmissionDecision();
            break;
        case 'update_submission_remarks':
            updateSubmissionRemarks();
            break;    
        case 'get_notifications':
            getNotifications();
            break;
        case 'mark_notification_read':
            markNotificationRead();
            break;
        default:
            echo json_encode(['success' => false, 'message' => 'Invalid action']);
            break;
    }
} catch (Exception $e) {
    error_log("Dean API Error: " . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'Server error: ' . $e->getMessage()]);
}

function getDeanData() {
    $conn = getDBConnection();
    
    if ($conn === false) {
        throw new Exception('Database connection failed');
    }
    
    $data = [
        'submissions' => [],
        'notifications' => [],
        'stats' => []
    ];
    
    // Get submissions for dean approval
    $result = $conn->query("
        SELECT s.*, u.name as from_name, u.email as from_email
        FROM submissions s 
        LEFT JOIN users u ON s.from_id = u.id 
        WHERE s.status = 'Pending Dean Approval'
        ORDER BY s.date DESC
    ");
    
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $data['submissions'][] = $row;
        }
    }
    
    // Get approval history
    $result = $conn->query("
        SELECT s.*, u.name as from_name 
        FROM submissions s 
        LEFT JOIN users u ON s.from_id = u.id 
        WHERE s.status IN ('Approved', 'Rejected', 'Returned for Revision')
        ORDER BY s.date DESC 
        LIMIT 50
    ");
    
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $data['approvalHistory'][] = $row;
        }
    }
    
    // Get notifications
    $userId = $_SESSION['user_id'];
    $result = $conn->query("
        SELECT * FROM notifications 
        WHERE user_id = '$userId' 
        ORDER BY created_at DESC 
        LIMIT 10
    ");
    
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $data['notifications'][] = $row;
        }
    }
    
    // Get stats
    $result = $conn->query("SELECT COUNT(*) as pending FROM submissions WHERE status = 'Pending Dean Approval'");
    $data['stats']['pending'] = $result->fetch_assoc()['pending'] ?? 0;
    
    $result = $conn->query("SELECT COUNT(*) as approved FROM submissions WHERE status = 'Approved'");
    $data['stats']['approved'] = $result->fetch_assoc()['approved'] ?? 0;
    
    $result = $conn->query("SELECT COUNT(*) as revision FROM submissions WHERE status = 'Returned for Revision'");
    $data['stats']['revision'] = $result->fetch_assoc()['revision'] ?? 0;
    
    $conn->close();
    echo json_encode(['success' => true, 'data' => $data]);
}

function getSubmissions() {
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    $status = $_GET['status'] ?? 'Pending Dean Approval';
    
    $query = "SELECT s.*, u.name as from_name FROM submissions s LEFT JOIN users u ON s.from_id = u.id";
    
    if ($status !== 'all') {
        // Fixed: Proper status filtering
        if ($status === 'Returned for Revision') {
            $query .= " WHERE s.status = 'Returned for Revision'";
        } else {
            $query .= " WHERE s.status = '$status'";
        }
    }
    
    $query .= " ORDER BY s.date DESC";
    
    $result = $conn->query($query);
    $submissions = [];
    
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $submissions[] = $row;
        }
    }
    
    $conn->close();
    
    echo json_encode([
        'success' => true, 
        'submissions' => $submissions,
        'count' => count($submissions)
    ]);
}

function getSubmissionById() {
    $submissionId = $_GET['submission_id'] ?? '';
    
    if (empty($submissionId)) {
        echo json_encode(['success' => false, 'message' => 'Submission ID required']);
        return;
    }
    
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    $stmt = $conn->prepare("SELECT s.*, u.name as from_name FROM submissions s LEFT JOIN users u ON s.from_id = u.id WHERE s.id = ?");
    $stmt->bind_param("s", $submissionId);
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
}

function updateSubmissionRemarks() {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        echo json_encode(['success' => false, 'message' => 'Invalid JSON data']);
        return;
    }
    
    $submissionId = $input['submission_id'] ?? '';
    $comment = $input['comment'] ?? '';
    $decision = $input['decision'] ?? ''; // Add this to handle decisions
    
    if (empty($submissionId)) {
        echo json_encode(['success' => false, 'message' => 'Submission ID is required']);
        return;
    }
    
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    // Check current status of the submission
    $statusCheck = $conn->query("SELECT status FROM submissions WHERE id = '$submissionId'");
    if ($statusCheck && $currentStatus = $statusCheck->fetch_assoc()) {
        $currentStatus = $currentStatus['status'];
        
        if ($currentStatus === 'Pending Dean Approval' && !empty($decision)) {
            // This is a new decision - update status and remarks
            if (($decision === 'Rejected' || $decision === 'Returned for Revision') && empty($comment)) {
                echo json_encode(['success' => false, 'message' => 'Comment is required for rejection or revision']);
                $conn->close();
                return;
            }
            
            $stmt = $conn->prepare("UPDATE submissions SET status = ?, dean_decision = ?, dean_comment = ? WHERE id = ?");
            $stmt->bind_param("ssss", $decision, $decision, $comment, $submissionId);
            
            if ($stmt->execute()) {
                // Create notification for the submitter
                $submitterResult = $conn->query("SELECT from_id FROM submissions WHERE id = '$submissionId'");
                if ($submitterResult && $submitterRow = $submitterResult->fetch_assoc()) {
                    $submitterId = $submitterRow['from_id'];
                    $notificationText = "Your submission has been $decision by the Dean";
                    $conn->query("INSERT INTO notifications (user_id, text) VALUES ('$submitterId', '$notificationText')");
                }
                
                echo json_encode(['success' => true, 'message' => 'Decision updated successfully']);
            } else {
                echo json_encode(['success' => false, 'message' => 'Failed to update decision: ' . $conn->error]);
            }
        } else {
            // This is just updating remarks for an already decided submission
            $stmt = $conn->prepare("UPDATE submissions SET dean_comment = ? WHERE id = ?");
            $stmt->bind_param("ss", $comment, $submissionId);
            
            if ($stmt->execute()) {
                echo json_encode(['success' => true, 'message' => 'Remarks updated successfully']);
            } else {
                echo json_encode(['success' => false, 'message' => 'Failed to update remarks: ' . $conn->error]);
            }
        }
        
        if (isset($stmt)) {
            $stmt->close();
        }
    }
    
    $conn->close();
}

function updateSubmissionDecision() {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        echo json_encode(['success' => false, 'message' => 'Invalid JSON data']);
        return;
    }
    
    $submissionId = $input['submission_id'] ?? '';
    $decision = $input['decision'] ?? '';
    $comment = $input['comment'] ?? '';
    
    if (empty($submissionId) || empty($decision)) {
        echo json_encode(['success' => false, 'message' => 'Submission ID and decision are required']);
        return;
    }
    
    if (($decision === 'Rejected' || $decision === 'Returned for Revision') && empty($comment)) {
        echo json_encode(['success' => false, 'message' => 'Comment is required for rejection or revision']);
        return;
    }
    
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    // Map decision to status
    $statusMap = [
        'Approved' => 'Approved',
        'Rejected' => 'Rejected', 
        'Returned for Revision' => 'Returned for Revision'
    ];
    
    $newStatus = $statusMap[$decision] ?? $decision;
    
    $stmt = $conn->prepare("UPDATE submissions SET status = ?, dean_decision = ?, dean_comment = ? WHERE id = ?");
    $stmt->bind_param("ssss", $newStatus, $decision, $comment, $submissionId);
    
    if ($stmt->execute()) {
        // Create notification for the submitter
        $submitterResult = $conn->query("SELECT from_id FROM submissions WHERE id = '$submissionId'");
        if ($submitterResult && $submitterRow = $submitterResult->fetch_assoc()) {
            $submitterId = $submitterRow['from_id'];
            $notificationText = "Your submission has been $decision by the Dean";
            $conn->query("INSERT INTO notifications (user_id, text) VALUES ('$submitterId', '$notificationText')");
        }
        
        echo json_encode(['success' => true, 'message' => 'Decision updated successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to update decision: ' . $conn->error]);
    }
    
    $stmt->close();
    $conn->close();
}

function getNotifications() {
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    $userId = $_SESSION['user_id'];
    $result = $conn->query("
        SELECT * FROM notifications 
        WHERE user_id = '$userId' 
        ORDER BY created_at DESC
    ");
    
    $notifications = [];
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $notifications[] = $row;
        }
    }
    
    $conn->close();
    echo json_encode(['success' => true, 'notifications' => $notifications]);
}

function markNotificationRead() {
    $input = json_decode(file_get_contents('php://input'), true);
    $notificationId = $input['notification_id'] ?? '';
    
    if (empty($notificationId)) {
        echo json_encode(['success' => false, 'message' => 'Notification ID is required']);
        return;
    }
    
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    $stmt = $conn->prepare("UPDATE notifications SET is_read = 1 WHERE id = ?");
    $stmt->bind_param("i", $notificationId);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Notification marked as read']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to mark notification as read']);
    }
    
    $stmt->close();
    $conn->close();
}
?>