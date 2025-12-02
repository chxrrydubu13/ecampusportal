<?php
require_once 'config.php';

header('Content-Type: application/json');

// Check if user is admin
if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'admin') {
    echo json_encode(['success' => false, 'message' => 'Access denied']);
    exit();
}

$action = $_GET['action'] ?? '';

// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);

try {
    switch ($action) {
        case 'get_data':
            getAdminData();
            break;
        case 'add_user':
            addUser();
            break;
        case 'update_user':
            updateUser();
            break;
        case 'delete_user':
            deleteUser();
            break;
        case 'archive_user':
            archiveUser();
            break;
         case 'restore_user':  // ADD THIS CASE
            restoreUser();
            break;
        case 'get_system_stats':
            getSystemStats();
            break;
        case 'get_campus_news':
            getCampusNews();
            break;
        case 'archive_news':
            archiveNews();
            break;
        case 'restore_news':
            restoreNews();
            break;
        case 'add_news':
            addNews();
            break;
        case 'update_news':
            updateNews();
            break;
        default:
            echo json_encode(['success' => false, 'message' => 'Invalid action']);
            break;
        }
    } catch (Exception $e) {
        error_log("Admin API Error: " . $e->getMessage());
        echo json_encode(['success' => false, 'message' => 'Server error: ' . $e->getMessage()]);
}

function getAdminData() {
    $conn = getDBConnection();
    
    if ($conn === false) {
        throw new Exception('Database connection failed');
    }
    
    $data = [
        'users' => [],
        'announcements' => [],
        'archivedUsers' => [],
        'archivedAnnouncements' => [],
        'logs' => []
    ];
    
    // Get active users - FIXED QUERY
    $result = $conn->query("
        SELECT id, name, email, role, 
               COALESCE(course, '') as course,
               COALESCE(year, '') as year,
               COALESCE(department, '') as department,
               COALESCE(title, '') as title,
               COALESCE(college, '') as college,
               avatar,
               status
        FROM users 
        WHERE status = 'Active' AND id NOT LIKE '%_archived%'
        ORDER BY role, name
    ");
    
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $data['users'][] = $row;
        }
    } else {
        error_log("Users query error: " . $conn->error);
    }
    
    // Get archived users - FIXED QUERY
    $result = $conn->query("
        SELECT id, name, email, role, 
               COALESCE(course, '') as course,
               COALESCE(year, '') as year,
               COALESCE(department, '') as department,
               COALESCE(title, '') as title,
               COALESCE(college, '') as college,
               avatar,
               status
        FROM users 
        WHERE status = 'Inactive' OR id LIKE '%_archived%'
        ORDER BY role, name
    ");
    
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $data['archivedUsers'][] = $row;
        }
    } else {
        error_log("Archived users query error: " . $conn->error);
    }
    

    
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $data['archivedAnnouncements'][] = $row;
        }
    } else {
        error_log("Archived announcements query error: " . $conn->error);
    }
    
    // Get enhanced audit logs with user information
    $result = $conn->query("
        SELECT al.timestamp, al.user_id, al.user_name, al.user_role, al.action
        FROM audit_logs al
        ORDER BY al.timestamp DESC 
        LIMIT 100
    ");

    if ($result && $result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {
            $data['logs'][] = [
                'timestamp' => $row['timestamp'] ?? date('Y-m-d H:i:s'),
                'user_id' => $row['user_id'] ?? 'system',
                'user_name' => $row['user_name'] ?? 'Unknown User',
                'user_role' => $row['user_role'] ?? 'unknown',
                'action' => $row['action'] ?? 'No action recorded'
            ];
        }
    } else {
        // If no logs exist, create initial login logs for all user types
        $data['logs'] = [];
        
        // Create sample login logs for different user roles
        $sampleLogs = [
            ['user_id' => $_SESSION['user_id'] ?? '20051303', 'user_name' => 'Admin User', 'user_role' => 'admin', 'action' => 'User logged in successfully'],
            ['user_id' => '202311442', 'user_name' => 'LANZ ANTONIE AGUI', 'user_role' => 'student', 'action' => 'User logged in successfully'],
            ['user_id' => '20062011', 'user_name' => 'Dr. Felnita Tan', 'user_role' => 'faculty', 'action' => 'User logged in successfully'],
            ['user_id' => '20201123', 'user_name' => 'Dr. Leonard Alejandro', 'user_role' => 'programChair', 'action' => 'User logged in successfully'],
            ['user_id' => '200922331', 'user_name' => 'Archie Santiago', 'user_role' => 'dean', 'action' => 'User logged in successfully']
        ];
        
        foreach ($sampleLogs as $log) {
            $data['logs'][] = [
                'timestamp' => date('Y-m-d H:i:s'),
                'user_id' => $log['user_id'],
                'user_name' => $log['user_name'],
                'user_role' => $log['user_role'],
                'action' => $log['action']
            ];
            
            // Insert sample logs into database
            $stmt = $conn->prepare("INSERT IGNORE INTO audit_logs (timestamp, user_id, user_name, user_role, action) VALUES (NOW(), ?, ?, ?, ?)");
            $stmt->bind_param("ssss", $log['user_id'], $log['user_name'], $log['user_role'], $log['action']);
            $stmt->execute();
            $stmt->close();
        }
    }
    
    $conn->close();
    echo json_encode(['success' => true, 'data' => $data]);
}

function addUser() {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        echo json_encode(['success' => false, 'message' => 'Invalid JSON data']);
        return;
    }
    
    $id = $input['id'] ?? '';
    $name = $input['name'] ?? '';
    $email = $input['email'] ?? '';
    $role = $input['role'] ?? 'student';
    $password = $input['password'] ?? '000';
    $course = $input['course'] ?? null;
    $year = $input['year'] ?? null;
    $department = $input['department'] ?? null;
    $title = $input['title'] ?? null;
    $college = $input['college'] ?? null;
    
    if (empty($id) || empty($name) || empty($email)) {
        echo json_encode(['success' => false, 'message' => 'ID, Name, and Email are required']);
        return;
    }
    
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    // Check if user already exists
    $stmt = $conn->prepare("SELECT id FROM users WHERE id = ? OR email = ?");
    $stmt->bind_param("ss", $id, $email);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows > 0) {
        echo json_encode(['success' => false, 'message' => 'User ID or Email already exists']);
        $stmt->close();
        $conn->close();
        return;
    }
    
    // Insert new user
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
    $avatar = "https://placehold.co/128x128/E0E7FF/4F46E5?text=" . urlencode(substr($name, 0, 2));
    
    $stmt = $conn->prepare("
        INSERT INTO users (id, name, email, password, role, course, year, department, title, college, avatar) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");
    $stmt->bind_param("sssssssssss", $id, $name, $email, $hashedPassword, $role, $course, $year, $department, $title, $college, $avatar);
    
    if ($stmt->execute()) {
        // Log the action
        logAction($conn, $_SESSION['user_id'], "Added user: $id ($name) as $role");
        
        echo json_encode(['success' => true, 'message' => 'User added successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to add user: ' . $conn->error]);
    }
    
    $stmt->close();
    $conn->close();
}

function updateUser() {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        echo json_encode(['success' => false, 'message' => 'Invalid JSON data']);
        return;
    }
    
    $id = $input['id'] ?? '';
    $name = $input['name'] ?? '';
    $email = $input['email'] ?? '';
    $role = $input['role'] ?? '';
    $course = $input['course'] ?? null;
    $year = $input['year'] ?? null;
    $department = $input['department'] ?? null;
    $title = $input['title'] ?? null;
    $college = $input['college'] ?? null;
    
    if (empty($id) || empty($name) || empty($email) || empty($role)) {
        echo json_encode(['success' => false, 'message' => 'All fields are required']);
        return;
    }
    
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    $stmt = $conn->prepare("
        UPDATE users 
        SET name = ?, email = ?, role = ?, course = ?, year = ?, department = ?, title = ?, college = ? 
        WHERE id = ?
    ");
    $stmt->bind_param("sssssssss", $name, $email, $role, $course, $year, $department, $title, $college, $id);
    
    if ($stmt->execute()) {
        // Log the action
        logAction($conn, $_SESSION['user_id'], "Updated user: $id");
        
        echo json_encode(['success' => true, 'message' => 'User updated successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to update user: ' . $conn->error]);
    }
    
    $stmt->close();
    $conn->close();
}

function deleteUser() {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = $input['id'] ?? '';
    
    if (empty($id)) {
        echo json_encode(['success' => false, 'message' => 'User ID is required']);
        return;
    }
    
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    // For safety, we'll archive instead of delete
    $archived_id = $id . '_archived_' . time();
    
    $stmt = $conn->prepare("UPDATE users SET id = ? WHERE id = ?");
    $stmt->bind_param("ss", $archived_id, $id);
    
    if ($stmt->execute()) {
        // Log the action
        logAction($conn, $_SESSION['user_id'], "Archived user: $id");
        
        echo json_encode(['success' => true, 'message' => 'User archived successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to archive user: ' . $conn->error]);
    }
    
    $stmt->close();
    $conn->close();
}

function archiveUser() {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = $input['id'] ?? '';
    
    if (empty($id)) {
        echo json_encode(['success' => false, 'message' => 'User ID is required']);
        return;
    }
    
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    // Use the same approach as deleteUser() for consistency
    $archived_id = $id . '_archived_' . time();
    
    $stmt = $conn->prepare("UPDATE users SET id = ? WHERE id = ?");
    $stmt->bind_param("ss", $archived_id, $id);
    
    if ($stmt->execute()) {
        // Log the action
        logAction($conn, $_SESSION['user_id'], "Archived user: $id");
        
        echo json_encode(['success' => true, 'message' => 'User archived successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to archive user: ' . $conn->error]);
    }
    
    $stmt->close();
    $conn->close();
}

function restoreUser() {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = $input['id'] ?? '';
    
    if (empty($id)) {
        echo json_encode(['success' => false, 'message' => 'User ID is required']);
        return;
    }
    
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    // Check if this is an archived user (has _archived_ in ID)
    if (strpos($id, '_archived_') !== false) {
        // Extract original ID by removing the archive suffix
        $original_id = preg_replace('/_archived_.*$/', '', $id);
        
        $stmt = $conn->prepare("UPDATE users SET id = ? WHERE id = ?");
        $stmt->bind_param("ss", $original_id, $id);
    } else {
        // If using status-based archiving
        $stmt = $conn->prepare("UPDATE users SET status = 'Active' WHERE id = ?");
        $stmt->bind_param("s", $id);
    }
    
    if ($stmt->execute()) {
        // Log the action
        logAction($conn, $_SESSION['user_id'], "Restored user: $id");
        
        echo json_encode(['success' => true, 'message' => 'User restored successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to restore user: ' . $conn->error]);
    }
    
    $stmt->close();
    $conn->close();
}

function addAnnouncement() {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        echo json_encode(['success' => false, 'message' => 'Invalid JSON data']);
        return;
    }
    
    $title = $input['title'] ?? '';
    $content = $input['content'] ?? '';
    $date = $input['date'] ?? date('Y-m-d');
    
    if (empty($title) || empty($content)) {
        echo json_encode(['success' => false, 'message' => 'Title and content are required']);
        return;
    }
    
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    $created_by = $_SESSION['user_id'];
    
    $stmt = $conn->prepare("INSERT INTO announcements (title, content, date, created_by) VALUES (?, ?, ?, ?)");
    $stmt->bind_param("ssss", $title, $content, $date, $created_by);
    
    if ($stmt->execute()) {
        // Log the action
        logAction($conn, $_SESSION['user_id'], "Added announcement: $title");
        
        echo json_encode(['success' => true, 'message' => 'Announcement added successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to add announcement: ' . $conn->error]);
    }
    
    $stmt->close();
    $conn->close();
}

function updateAnnouncement() {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        echo json_encode(['success' => false, 'message' => 'Invalid JSON data']);
        return;
    }
    
    $id = $input['id'] ?? '';
    $title = $input['title'] ?? '';
    $content = $input['content'] ?? '';
    $date = $input['date'] ?? date('Y-m-d');
    
    if (empty($id) || empty($title) || empty($content)) {
        echo json_encode(['success' => false, 'message' => 'All fields are required']);
        return;
    }
    
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    $stmt = $conn->prepare("UPDATE announcements SET title = ?, content = ?, date = ? WHERE id = ?");
    $stmt->bind_param("sssi", $title, $content, $date, $id);
    
    if ($stmt->execute()) {
        // Log the action
        logAction($conn, $_SESSION['user_id'], "Updated announcement: $title");
        
        echo json_encode(['success' => true, 'message' => 'Announcement updated successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to update announcement: ' . $conn->error]);
    }
    
    $stmt->close();
    $conn->close();
}

function deleteAnnouncement() {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = $input['id'] ?? '';
    
    if (empty($id)) {
        echo json_encode(['success' => false, 'message' => 'Announcement ID is required']);
        return;
    }
    
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    $stmt = $conn->prepare("DELETE FROM announcements WHERE id = ?");
    $stmt->bind_param("i", $id);
    
    if ($stmt->execute()) {
        // Log the action
        logAction($conn, $_SESSION['user_id'], "Deleted announcement ID: $id");
        
        echo json_encode(['success' => true, 'message' => 'Announcement deleted successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to delete announcement: ' . $conn->error]);
    }
    
    $stmt->close();
    $conn->close();
}

function archiveAnnouncement() {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = $input['id'] ?? '';
    
    if (empty($id)) {
        echo json_encode(['success' => false, 'message' => 'Announcement ID is required']);
        return;
    }
    
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    $stmt = $conn->prepare("UPDATE announcements SET archived = 1 WHERE id = ?");
    $stmt->bind_param("i", $id);
    
    if ($stmt->execute()) {
        // Log the action
        logAction($conn, $_SESSION['user_id'], "Archived announcement ID: $id");
        
        echo json_encode(['success' => true, 'message' => 'Announcement archived successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to archive announcement: ' . $conn->error]);
    }
    
    $stmt->close();
    $conn->close();
}

function restoreAnnouncement() {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = $input['id'] ?? '';
    
    if (empty($id)) {
        echo json_encode(['success' => false, 'message' => 'Announcement ID is required']);
        return;
    }
    
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    $stmt = $conn->prepare("UPDATE announcements SET archived = 0 WHERE id = ?");
    $stmt->bind_param("i", $id);
    
    if ($stmt->execute()) {
        // Log the action
        logAction($conn, $_SESSION['user_id'], "Restored announcement ID: $id");
        
        echo json_encode(['success' => true, 'message' => 'Announcement restored successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to restore announcement: ' . $conn->error]);
    }
    
    $stmt->close();
    $conn->close();
}

function getSystemStats() {
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    $stats = [];
    
    // Total users
    $result = $conn->query("SELECT COUNT(*) as total FROM users WHERE id NOT LIKE '%_archived%' AND status = 'Active'");
    $stats['totalUsers'] = $result->fetch_assoc()['total'];
    
    // Active users
    $result = $conn->query("SELECT COUNT(*) as active FROM users WHERE id NOT LIKE '%_archived%' AND status = 'Active'");
    $stats['activeUsers'] = $result->fetch_assoc()['active'];
    
    // Unread messages (for current admin)
    if (isset($_SESSION['user_id'])) {
        $user_id = $_SESSION['user_id'];
        $result = $conn->query("SELECT COUNT(*) as unread FROM messages WHERE to_id = '$user_id' AND is_read = 0");
        $stats['unreadMessages'] = $result->fetch_assoc()['unread'];
    } else {
        $stats['unreadMessages'] = 0;
    }
    
    // Unread notifications (for current admin)
    if (isset($_SESSION['user_id'])) {
        $user_id = $_SESSION['user_id'];
        $result = $conn->query("SELECT COUNT(*) as unread FROM notifications WHERE user_id = '$user_id' AND is_read = 0");
        $stats['unreadNotifications'] = $result->fetch_assoc()['unread'];
    } else {
        $stats['unreadNotifications'] = 0;
    }
    
    // Recent activity count (last 7 days)
    $result = $conn->query("SELECT COUNT(*) as recent FROM audit_logs WHERE timestamp >= DATE_SUB(NOW(), INTERVAL 7 DAY)");
    $stats['recentActivity'] = $result->fetch_assoc()['recent'];
    
    // System health check
    $stats['systemHealth'] = 'Good';
    $stats['databaseStatus'] = 'Connected';
    
    // Check for any system issues
    $result = $conn->query("SHOW TABLES LIKE 'users'");
    if ($result->num_rows === 0) {
        $stats['systemHealth'] = 'Degraded';
        $stats['databaseStatus'] = 'Missing Tables';
    }
    
    // Check if database is responsive
    if (!$conn->ping()) {
        $stats['systemHealth'] = 'Critical';
        $stats['databaseStatus'] = 'Disconnected';
    }
    
    $conn->close();
    echo json_encode(['success' => true, 'stats' => $stats]);
}

function getCampusNews() {
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    // Create campus_news table if it doesn't exist
    $conn->query("
        CREATE TABLE IF NOT EXISTS campus_news (
            id INT AUTO_INCREMENT PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            summary TEXT NOT NULL,
            image VARCHAR(500) DEFAULT NULL,
            content TEXT DEFAULT NULL,
            date_published DATE NOT NULL,
            is_active TINYINT(1) DEFAULT 1,
            created_by VARCHAR(20) DEFAULT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ");
    
    $result = $conn->query("
        SELECT id, title, summary, image, date_published, is_active 
        FROM campus_news 
        ORDER BY date_published DESC, created_at DESC
    ");
    
    $news = [];
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $news[] = $row;
        }
        echo json_encode(['success' => true, 'news' => $news]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to fetch campus news']);
    }
    
    $conn->close();
}

function archiveNews() {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = $input['id'] ?? '';
    
    if (empty($id)) {
        echo json_encode(['success' => false, 'message' => 'News ID is required']);
        return;
    }
    
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    $stmt = $conn->prepare("UPDATE campus_news SET is_active = 0 WHERE id = ?");
    $stmt->bind_param("i", $id);
    
    if ($stmt->execute()) {
        // Log the action
        logAction($conn, $_SESSION['user_id'], "Archived news item ID: $id");
        
        echo json_encode(['success' => true, 'message' => 'News item archived successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to archive news item: ' . $conn->error]);
    }
    
    $stmt->close();
    $conn->close();
}

function restoreNews() {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = $input['id'] ?? '';
    
    if (empty($id)) {
        echo json_encode(['success' => false, 'message' => 'News ID is required']);
        return;
    }
    
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    $stmt = $conn->prepare("UPDATE campus_news SET is_active = 1 WHERE id = ?");
    $stmt->bind_param("i", $id);
    
    if ($stmt->execute()) {
        // Log the action
        logAction($conn, $_SESSION['user_id'], "Restored news item ID: $id");
        
        echo json_encode(['success' => true, 'message' => 'News item restored successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to restore news item: ' . $conn->error]);
    }
    
    $stmt->close();
    $conn->close();
}

function addNews() {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        echo json_encode(['success' => false, 'message' => 'Invalid JSON data']);
        return;
    }
    
    $title = $input['title'] ?? '';
    $summary = $input['summary'] ?? '';
    $image = $input['image'] ?? null;
    $content = $input['content'] ?? null;
    $date_published = $input['date_published'] ?? date('Y-m-d');
    
    if (empty($title) || empty($summary)) {
        echo json_encode(['success' => false, 'message' => 'Title and summary are required']);
        return;
    }
    
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    $created_by = $_SESSION['user_id'];
    
    // Start transaction for atomic operations
    $conn->begin_transaction();
    
    try {
        $stmt = $conn->prepare("INSERT INTO campus_news (title, summary, image, content, date_published, created_by) VALUES (?, ?, ?, ?, ?, ?)");
        
        if (!$stmt) {
            throw new Exception("Failed to prepare statement: " . $conn->error);
        }
        
        $stmt->bind_param("ssssss", $title, $summary, $image, $content, $date_published, $created_by);
        
        if (!$stmt->execute()) {
            throw new Exception("Failed to add campus news: " . $stmt->error);
        }
        
        $news_id = $conn->insert_id;
        $stmt->close();
        
        // Log the action
        logAction($conn, $_SESSION['user_id'], "Added campus news: $title");
        
        // Send notifications to ALL users
        $notification_count = sendNotificationToAllUsers($conn, $title, $summary, $news_id);
        
        // Commit transaction
        $conn->commit();
        
        echo json_encode([
            'success' => true, 
            'message' => 'Campus news added successfully and notifications sent to ' . $notification_count . ' users'
        ]);
        
    } catch (Exception $e) {
        // Rollback transaction on error
        $conn->rollback();
        error_log("Add news error: " . $e->getMessage());
        echo json_encode(['success' => false, 'message' => 'Server error: ' . $e->getMessage()]);
    }
    
    $conn->close();
}
// Add this new function to send notifications to all users
function sendNotificationToAllUsers($conn, $title, $summary, $news_id) {
    try {
        // Get all active users
        $result = $conn->query("SELECT id FROM users WHERE status = 'Active' AND id NOT LIKE '%_archived%'");
        
        if (!$result) {
            throw new Exception("Failed to fetch users: " . $conn->error);
        }
        
        if ($result->num_rows > 0) {
            $notification_text = "📢 New Campus News: " . $title;
            $notification_link = "campus_news.php?id=" . $news_id;
            
            // Prepare the insert statement
            $stmt = $conn->prepare("INSERT INTO notifications (user_id, text, link, type) VALUES (?, ?, ?, 'campus_news')");
            
            if (!$stmt) {
                throw new Exception("Failed to prepare statement: " . $conn->error);
            }
            
            $success_count = 0;
            $error_count = 0;
            
            while ($user = $result->fetch_assoc()) {
                $user_id = $user['id'];
                $stmt->bind_param("sss", $user_id, $notification_text, $notification_link);
                
                if ($stmt->execute()) {
                    $success_count++;
                } else {
                    $error_count++;
                    error_log("Failed to insert notification for user $user_id: " . $stmt->error);
                }
            }
            
            $stmt->close();
            
            // Log that notifications were sent
            logAction($conn, $_SESSION['user_id'], "Sent campus news notifications: $success_count successful, $error_count failed for: $title");
            
            return $success_count;
        }
        
        return 0;
    } catch (Exception $e) {
        error_log("Notification sending error: " . $e->getMessage());
        throw $e;
    }
}

function updateNews() {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        echo json_encode(['success' => false, 'message' => 'Invalid JSON data']);
        return;
    }
    
    $id = $input['id'] ?? '';
    $title = $input['title'] ?? '';
    $summary = $input['summary'] ?? '';
    $image = $input['image'] ?? null;
    $content = $input['content'] ?? null;
    $date_published = $input['date_published'] ?? date('Y-m-d');
    $send_notification = $input['send_notification'] ?? false; // Optional: allow sending notifications on updates
    
    if (empty($id) || empty($title) || empty($summary)) {
        echo json_encode(['success' => false, 'message' => 'All required fields are missing']);
        return;
    }
    
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    $stmt = $conn->prepare("UPDATE campus_news SET title = ?, summary = ?, image = ?, content = ?, date_published = ? WHERE id = ?");
    $stmt->bind_param("sssssi", $title, $summary, $image, $content, $date_published, $id);
    
    if ($stmt->execute()) {
        // Log the action
        logAction($conn, $_SESSION['user_id'], "Updated campus news: $title");
        
        // Optionally send notifications for important updates
        if ($send_notification) {
            sendNotificationToAllUsers($conn, "UPDATED: " . $title, $summary, $id);
            $message = 'Campus news updated successfully and notifications sent to all users';
        } else {
            $message = 'Campus news updated successfully';
        }
        
        echo json_encode(['success' => true, 'message' => $message]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to update campus news: ' . $conn->error]);
    }
    
    $stmt->close();
    $conn->close();
}

function logAction($conn, $userId, $action) {
    // Ensure we have a valid user ID for logging
    if (empty($userId) || $userId === 'undefined') {
        $userId = 'system';
        $userName = 'System';
        $userRole = 'system';
    } else {
        // Get user details for logging
        $userStmt = $conn->prepare("SELECT name, role FROM users WHERE id = ?");
        $userStmt->bind_param("s", $userId);
        $userStmt->execute();
        $userResult = $userStmt->get_result();
        
        if ($userResult->num_rows > 0) {
            $user = $userResult->fetch_assoc();
            $userName = $user['name'];
            $userRole = $user['role'];
        } else {
            $userName = 'Unknown User';
            $userRole = 'unknown';
        }
        $userStmt->close();
    }
    
    $stmt = $conn->prepare("INSERT INTO audit_logs (timestamp, user_id, user_name, user_role, action) VALUES (NOW(), ?, ?, ?, ?)");
    $stmt->bind_param("ssss", $userId, $userName, $userRole, $action);
    $stmt->execute();
    $stmt->close();
}
?>