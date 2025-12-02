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
// requireLogin('student');

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $user_id = $_GET['user_id'] ?? '';
    
    if (empty($user_id)) {
        echo json_encode(['success' => false, 'message' => 'Missing user ID']);
        exit;
    }
    
    $folder = $_GET['folder'] ?? 'inbox';
    
    $conn = getDBConnection();
    
    if ($conn === false) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        exit;
    }
    
    // Get messages based on folder
    if ($folder === 'inbox') {
        $stmt = $conn->prepare("
            SELECT m.*, u.name as from_name, u.email as from_email
            FROM messages m 
            JOIN users u ON m.from_id = u.id 
            WHERE m.to_id = ? AND m.folder = 'inbox'
            ORDER BY m.created_at DESC
        ");
        $stmt->bind_param("s", $user_id);
    } elseif ($folder === 'sent') {
        $stmt = $conn->prepare("
            SELECT m.*, u.name as to_name, u.email as to_email
            FROM messages m 
            JOIN users u ON m.to_id = u.id 
            WHERE m.from_id = ? AND m.folder = 'sent'
            ORDER BY m.created_at DESC
        ");
        $stmt->bind_param("s", $user_id);
    } else {
        // Archive folder - show both sent and received archived messages
        $stmt = $conn->prepare("
            SELECT m.*, 
                   u_from.name as from_name,
                   u_to.name as to_name,
                   CASE 
                     WHEN m.from_id = ? THEN 'sent'
                     ELSE 'received'
                   END as message_type
            FROM messages m 
            LEFT JOIN users u_from ON m.from_id = u_from.id 
            LEFT JOIN users u_to ON m.to_id = u_to.id 
            WHERE (m.from_id = ? OR m.to_id = ?) AND m.folder = 'archive'
            ORDER BY m.created_at DESC
        ");
        $stmt->bind_param("sss", $user_id, $user_id, $user_id);
    }
    
    $stmt->execute();
    $result = $stmt->get_result();
    
    $messages = [];
    while ($row = $result->fetch_assoc()) {
        if ($folder === 'inbox') {
            $from = $row['from_name'] . ' (' . getUserRoleText($row['from_id']) . ')';
            $messages[] = [
                'id' => 'DB-' . $row['id'],
                'from' => $from,
                'subject' => $row['subject'],
                'body' => $row['body'],
                'date' => date('M j, Y g:i A', strtotime($row['created_at'])),
                'unread' => !(bool)$row['is_read'],
                'folder' => $row['folder']
            ];
        } elseif ($folder === 'sent') {
            $to = $row['to_name'] . ' (' . getUserRoleText($row['to_id']) . ')';
            $messages[] = [
                'id' => 'DB-' . $row['id'],
                'to' => $to,
                'subject' => $row['subject'],
                'body' => $row['body'],
                'date' => date('M j, Y g:i A', strtotime($row['created_at'])),
                'unread' => false,
                'folder' => $row['folder']
            ];
        } else {
            // Archive folder
            if ($row['message_type'] === 'sent') {
                $contact = 'To: ' . $row['to_name'];
            } else {
                $contact = 'From: ' . $row['from_name'];
            }
            
            $messages[] = [
                'id' => 'DB-' . $row['id'],
                'from' => $contact,
                'subject' => $row['subject'],
                'body' => $row['body'],
                'date' => date('M j, Y g:i A', strtotime($row['created_at'])),
                'unread' => !(bool)$row['is_read'],
                'folder' => $row['folder']
            ];
        }
    }
    
    echo json_encode(['success' => true, 'messages' => $messages]);
    
    $stmt->close();
    $conn->close();
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
}

function getUserRoleText($user_id) {
    $user = getUserById($user_id);
    if (!$user) return 'Unknown';
    
    switch ($user['role']) {
        case 'student': return 'Student';
        case 'faculty': return 'Faculty';
        case 'admin': return 'Admin';
        case 'programChair': return 'Program Chair';
        case 'dean': return 'Dean';
        default: return 'User';
    }
}
?>