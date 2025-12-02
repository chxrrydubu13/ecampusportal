<?php
require_once 'config.php';

// Enable detailed error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

header('Content-Type: application/json');

// Log login attempts for debugging
error_log("=== LOGIN ATTEMPT ===");
error_log("Time: " . date('Y-m-d H:i:s'));
error_log("IP: " . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'));

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        error_log("Invalid JSON input");
        echo json_encode(['success' => false, 'message' => 'Invalid JSON data']);
        exit();
    }
    
    $id = trim($input['id'] ?? '');
    $password = $input['password'] ?? '';
    
    error_log("Login attempt for ID: '$id'");
    
    if (empty($id) || empty($password)) {
        error_log("Missing ID or password");
        echo json_encode(['success' => false, 'message' => 'ID and password are required']);
        exit();
    }
    
    $conn = getDBConnection();
    
    if ($conn === false) {
        error_log("Database connection failed");
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        exit();
    }
    
    error_log("Database connection successful");
    
    // Find user by ID
    $stmt = $conn->prepare("SELECT * FROM users WHERE id = ?");
    if (!$stmt) {
        error_log("Prepare failed: " . $conn->error);
        echo json_encode(['success' => false, 'message' => 'Database error: ' . $conn->error]);
        $conn->close();
        exit();
    }
    
    $stmt->bind_param("s", $id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 1) {
        $user = $result->fetch_assoc();
        error_log("User found: " . $user['name'] . " (Role: " . $user['role'] . ")");
        
        // Debug password verification
        error_log("Input password: '$password'");
        error_log("Stored hash: " . $user['password']);
        error_log("Password verify result: " . (password_verify($password, $user['password']) ? 'MATCH' : 'NO MATCH'));
        
        if (password_verify($password, $user['password'])) {
            // Regenerate session ID for security
            session_regenerate_id(true);
            
            // Set ALL session variables properly
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['user_name'] = $user['name'];
            $_SESSION['user_email'] = $user['email'];
            $_SESSION['user_role'] = $user['role'];
            $_SESSION['user_avatar'] = $user['avatar'];
            
            // Set additional role-specific data
            if ($user['role'] === 'student') {
                $_SESSION['course'] = $user['course'] ?? null;
                $_SESSION['year'] = $user['year'] ?? null;
            } elseif ($user['role'] === 'faculty') {
                $_SESSION['department'] = $user['department'] ?? 'College of Engineering and IT';
                $_SESSION['title'] = $user['title'] ?? 'Professor';
            } elseif ($user['role'] === 'programChair') {
                $_SESSION['department'] = $user['department'] ?? null;
                $_SESSION['title'] = $user['title'] ?? null;
            } elseif ($user['role'] === 'dean') {
                $_SESSION['college'] = $user['college'] ?? null;
                $_SESSION['title'] = $user['title'] ?? null;
            }
            
            // LOG THE SUCCESSFUL LOGIN TO AUDIT LOGS
            logLoginAction($conn, $user['id'], $user['name'], $user['role'], 'success');
            
            error_log("Login SUCCESS - User: " . $user['name'] . ", Role: " . $user['role']);
            error_log("Session data set - User ID: " . $_SESSION['user_id']);
            
            // Return success with user data
            echo json_encode([
                'success' => true,
                'message' => 'Login successful',
                'user' => [
                    'id' => $user['id'],
                    'name' => $user['name'],
                    'email' => $user['email'],
                    'role' => $user['role'],
                    'avatar' => $user['avatar'],
                    'course' => $user['course'] ?? null,
                    'year' => $user['year'] ?? null,
                    'department' => $user['department'] ?? null,
                    'title' => $user['title'] ?? null,
                    'college' => $user['college'] ?? null
                ]
            ]);
        } else {
            // LOG THE FAILED LOGIN ATTEMPT
            logLoginAction($conn, $id, 'Unknown User', 'unknown', 'failed - invalid password');
            
            error_log("Password verification FAILED for user: " . $user['id']);
            echo json_encode(['success' => false, 'message' => 'Invalid password']);
        }
    } else {
        // LOG THE FAILED LOGIN ATTEMPT (user not found)
        logLoginAction($conn, $id, 'Unknown User', 'unknown', 'failed - user not found');
        
        error_log("User not found with ID: '$id'");
        echo json_encode(['success' => false, 'message' => 'User not found']);
    }
    
    $stmt->close();
    $conn->close();
    error_log("=== LOGIN ATTEMPT END ===");
} else {
    error_log("Invalid request method: " . $_SERVER['REQUEST_METHOD']);
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
}

function logLoginAction($conn, $userId, $userName, $userRole, $status) {
    // Create action message based on status
    if ($status === 'success') {
        $action = "User logged in successfully";
    } else {
        $action = "Failed login attempt - " . $status;
    }
    
    // Ensure we have a valid user ID for logging
    if (empty($userId) || $userId === 'undefined') {
        $userId = 'unknown';
        $userName = 'Unknown User';
        $userRole = 'unknown';
    }
    
    $stmt = $conn->prepare("INSERT INTO audit_logs (timestamp, user_id, user_name, user_role, action) VALUES (NOW(), ?, ?, ?, ?)");
    $stmt->bind_param("ssss", $userId, $userName, $userRole, $action);
    $stmt->execute();
    $stmt->close();
}
?>