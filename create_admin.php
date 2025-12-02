<?php
// create_admin.php - Run this once to ensure admin exists
require_once 'config.php';

$conn = getDBConnection();

// Create admin user if doesn't exist
$admin_id = "20051303";
$admin_password = password_hash("000", PASSWORD_DEFAULT);
$admin_name = "Admin User";
$admin_email = "admin@ecampus.edu";
$admin_role = "admin";
$admin_avatar = "https://placehold.co/128x128/D1FAE5/065F46?text=AU";

$stmt = $conn->prepare("INSERT INTO users (id, password, role, name, email, avatar, title) VALUES (?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE password=?, role=?, name=?, email=?, avatar=?, title=?");
$stmt->bind_param("sssssssssssss", 
    $admin_id, $admin_password, $admin_role, $admin_name, $admin_email, $admin_avatar, $admin_name,
    $admin_password, $admin_role, $admin_name, $admin_email, $admin_avatar, $admin_name
);

if ($stmt->execute()) {
    echo "Admin user created/updated successfully!";
} else {
    echo "Error: " . $conn->error;
}

$stmt->close();
$conn->close();
?>