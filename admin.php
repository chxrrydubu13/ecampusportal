<?php
require_once 'config.php';

// Check if user is logged in and is admin
if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'admin') {
    header('Location: index.html');
    exit();
}

$currentUser = [
    'id' => $_SESSION['user_id'],
    'name' => $_SESSION['user_name'],
    'email' => $_SESSION['user_email'],
    'role' => $_SESSION['user_role'],
    'avatar' => $_SESSION['user_avatar'] ?? 'https://placehold.co/128x128/D1FAE5/065F46?text=AU',
    'title' => $_SESSION['title'] ?? 'System Administrator'
];
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Portal | eCampusConnect</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="style.css">
    <style>
        @media print {
            nav, button, .no-print { display: none !important; }
            body, #app, main, #page-content { height: auto !important; overflow: visible !important; background: white !important; }
            #page-content { padding: 0 !important; margin: 0 !important; }
            .shadow-lg { box-shadow: none !important; border: 1px solid #ccc; }
            table { width: 100% !important; border-collapse: collapse; }
            th, td { border: 1px solid black !important; padding: 8px; }
        }
        
        /* Custom scrollbar for user modal */
        .user-modal-content {
            max-height: 70vh;
            overflow-y: auto;
        }
        
        .user-modal-content::-webkit-scrollbar {
            width: 6px;
        }
        
        .user-modal-content::-webkit-scrollbar-track {
            background: #f1f1f1;
            border-radius: 3px;
        }
        
        .user-modal-content::-webkit-scrollbar-thumb {
            background: #c1c1c1;
            border-radius: 3px;
        }
        
        .user-modal-content::-webkit-scrollbar-thumb:hover {
            background: #a8a8a8;
        }
    </style>
</head>
<body class="h-full bg-gray-50">
    <div id="app" class="h-full animated-gradient-app-bg flex flex-col min-h-screen">
        
        <nav class="bg-gray-900 shadow-lg sticky top-0 z-50 flex-shrink-0 no-print">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="flex items-center justify-between h-16">
                    <div class="flex items-center">
                        <span class="text-white text-2xl font-bold flex items-center">
                            <svg class="w-8 h-8 mr-2 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
                            Admin Portal
                        </span>
                        <div class="hidden md:block ml-10">
                            <div id="nav-links" class="flex items-baseline space-x-4"></div>
                        </div>
                    </div>

                    <div class="hidden md:flex items-center space-x-4">
                        
                        <div class="relative">
                            <button id="messages-button" class="relative w-10 h-10 bg-gray-800 rounded-full text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-white transition flex items-center justify-center">
                                <span class="sr-only">View messages</span>
                                <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                                </svg>
                                <span id="msg-badge" class="hidden absolute top-0 right-0 block h-4 w-4 transform translate-x-1/4 -translate-y-1/4 rounded-full text-[10px] font-bold bg-red-500 text-white ring-2 ring-gray-800 flex items-center justify-center"></span>
                            </button>
                        </div>

                        <div class="relative">
                            <button id="notification-button" class="relative w-10 h-10 bg-gray-800 rounded-full text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-white transition flex items-center justify-center">
                                <span class="sr-only">View notifications</span>
                                <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
                                <span id="notification-badge" class="hidden absolute top-0 right-0 block h-4 w-4 transform translate-x-1/4 -translate-y-1/4 rounded-full text-[10px] font-bold bg-red-500 text-white ring-2 ring-gray-800 flex items-center justify-center"></span>
                            </button>
                            <div id="notification-dropdown" class="hidden origin-top-right absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto rounded-lg shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                                <div class="p-4 border-b border-gray-200">
                                    <h3 class="text-lg font-semibold text-gray-800">Notifications</h3>
                                    <p class="text-sm text-gray-500"><span id="notification-count-text">0 unread</span> messages</p>
                                </div>
                                <div id="notification-list" class="divide-y divide-gray-100"></div>
                                <a href="#" id="view-all-notifications" data-page="All Notifications" class="block w-full text-center px-4 py-3 bg-gray-50 text-sm font-medium text-blue-600 hover:bg-gray-100">View all notifications</a>
                            </div>
                        </div>

                        <div class="relative">
                            <button id="user-menu-button" class="max-w-xs bg-gray-800 rounded-full flex items-center text-sm focus:outline-none ring-2 ring-blue-500 hover:ring-blue-400 transition">
                                <img class="h-8 w-8 rounded-full object-cover" id="user-avatar" src="<?php echo $currentUser['avatar']; ?>" alt="">
                            </button>
                            <div id="profile-dropdown" class="hidden origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                                <a href="#" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" data-page="Profile">Profile</a>
                                <a href="logout.php" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Sign out</a>
                            </div>
                        </div>
                    </div>
                    
                    <div class="-mr-2 flex md:hidden">
                        <button type="button" id="mobile-menu-button" class="bg-gray-800 inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none">
                            <svg class="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
                        </button>
                    </div>
                </div>
            </div>

            <div class="md:hidden hidden" id="mobile-menu">
                <div id="mobile-nav-links" class="px-2 pt-2 pb-3 space-y-1 sm:px-3"></div>
                <a href="#" id="mobile-msg-link" class="block px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:text-white hover:bg-gray-700">Messages</a>

                <div class="pt-4 pb-3 border-t border-gray-700">
                    <div class="flex items-center px-5">
                        <div class="flex-shrink-0"><img class="h-10 w-10 rounded-full object-cover" id="mobile-user-avatar" src="<?php echo $currentUser['avatar']; ?>" alt=""></div>
                        <div class="ml-3"><div class="text-base font-medium leading-none text-white" id="mobile-user-name"><?php echo $currentUser['name']; ?></div></div>
                    </div>
                    <div class="mt-3 px-2 space-y-1">
                        <a href="#" class="block px-3 py-2 rounded-md text-base font-medium text-gray-400 hover:text-white hover:bg-gray-700" data-page="Profile">Profile</a>
                        <a href="logout.php" class="block px-3 py-2 rounded-md text-base font-medium text-gray-400 hover:text-white hover:bg-gray-700">Sign out</a>
                    </div>
                </div>
            </div>
        </nav>

        <main class="flex-grow overflow-y-auto">
            <div class="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex flex-col">
                <div class="bg-white rounded-lg shadow-lg px-5 py-4 mb-6 border-l-4 border-blue-600">
                    <h1 id="page-title" class="text-3xl font-bold text-gray-900">Dashboard</h1>
                </div>
                <div id="page-content" class="px-4 sm:px-0 flex-grow"></div>
            </div>
        </main>

        <!-- All the modal HTML from admin.html goes here -->
        <div id="messages-modal" class="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[100] hidden p-4 no-print">
            <div class="bg-white rounded-lg shadow-2xl w-full max-w-5xl h-[80vh] flex flex-col overflow-hidden relative">
                <div class="flex justify-between items-center p-4 border-b bg-gray-50">
                    <h3 class="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                        Messages
                    </h3>
                    <button id="close-messages-modal" class="text-gray-400 hover:text-gray-600 text-2xl font-bold cursor-pointer">&times;</button>
                </div>
                <div id="messages-container" class="flex-1 flex overflow-hidden"></div>
            </div>
        </div>

        <div id="message-compose-modal" class="fixed inset-0 modal-backdrop flex items-center justify-center z-[150] hidden p-4">
            <div class="bg-white rounded-lg shadow-lg w-full max-w-2xl">
                <div class="flex justify-between items-center p-4 border-b"><h3 class="text-lg font-semibold text-gray-800">New Message</h3><button id="close-compose-modal" class="text-gray-400 hover:text-gray-600">X</button></div>
                <form id="compose-form">
                    <div class="p-6 space-y-4">
                        <input type="email" id="msg-to" class="block w-full border border-gray-300 rounded-md p-2" placeholder="To (Email)">
                        <input type="text" id="msg-subject" class="block w-full border border-gray-300 rounded-md p-2" placeholder="Subject">
                        <textarea id="msg-body" rows="6" class="block w-full border border-gray-300 rounded-md p-2" placeholder="Message"></textarea>
                    </div>
                    <div class="p-4 bg-gray-50 flex justify-end space-x-2">
                        <button type="submit" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Send</button>
                    </div>
                </form>
            </div>
        </div>

        <div id="user-modal" class="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[100] hidden p-4">
            <div class="bg-white rounded-lg shadow-lg w-full max-w-md max-h-[90vh] flex flex-col">
                <div class="flex justify-between items-center p-4 border-b bg-gray-50 rounded-t-lg flex-shrink-0">
                    <h3 id="user-modal-title" class="text-lg font-bold text-gray-800">Add User</h3>
                    <button id="close-user-modal" class="text-gray-400 hover:text-gray-600 font-bold text-xl">&times;</button>
                </div>
                <form id="user-form" class="p-6 space-y-4 user-modal-content flex-grow overflow-y-auto">
                    <input type="hidden" id="user-edit-id">
                    <div><label class="block text-sm font-medium text-gray-700">User ID</label><input type="text" id="u-id" class="mt-1 block w-full border border-gray-300 rounded-md p-2" required></div>
                    <div><label class="block text-sm font-medium text-gray-700">Full Name</label><input type="text" id="u-name" class="mt-1 block w-full border border-gray-300 rounded-md p-2" required></div>
                    <div><label class="block text-sm font-medium text-gray-700">Email</label><input type="email" id="u-email" class="mt-1 block w-full border border-gray-300 rounded-md p-2" required></div>
                    <div><label class="block text-sm font-medium text-gray-700">Password</label><input type="password" id="u-pass" class="mt-1 block w-full border border-gray-300 rounded-md p-2" placeholder="Default: 000"></div>
                    <div>
                    <label class="block text-sm font-medium text-gray-700">Course</label>
                    <input type="text" id="u-course" class="mt-1 block w-full border border-gray-300 rounded-md p-2">
                    </div>
                    <div>
                    <label class="block text-sm font-medium text-gray-700">Year</label>
                    <input type="text" id="u-year" class="mt-1 block w-full border border-gray-300 rounded-md p-2">
                    </div>
                    <div>
                    <label class="block text-sm font-medium text-gray-700">Department</label>
                    <input type="text" id="u-department" class="mt-1 block w-full border border-gray-300 rounded-md p-2">
                    </div>
                    <div>
                    <label class="block text-sm font-medium text-gray-700">Title</label>
                    <input type="text" id="u-title" class="mt-1 block w-full border border-gray-300 rounded-md p-2">
                    </div>
                    <div>
                    <label class="block text-sm font-medium text-gray-700">College</label>
                    <input type="text" id="u-college" class="mt-1 block w-full border border-gray-300 rounded-md p-2">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700">Role</label>
                        <select id="u-role" class="mt-1 block w-full border border-gray-300 rounded-md p-2">
                            <option value="student">Student</option>
                            <option value="faculty">Faculty</option>
                            <option value="programChair">Program Chair</option>
                            <option value="dean">Dean</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700">Status</label>
                        <select id="u-status" class="mt-1 block w-full border border-gray-300 rounded-md p-2">
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>
                </form>
                <div class="p-4 bg-gray-50 rounded-b-lg flex justify-end space-x-2 flex-shrink-0">
                    <button type="button" id="cancel-user-btn" class="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300">Cancel</button>
                    <button type="submit" form="user-form" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 shadow">Save User</button>
                </div>
            </div>
        </div>

        <!-- Content Management Modal -->
        <div id="content-modal" class="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[100] hidden p-4">
            <div class="bg-white rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] flex flex-col">
                <div class="flex justify-between items-center p-4 border-b bg-gray-50 rounded-t-lg flex-shrink-0">
                    <h3 id="content-modal-title" class="text-lg font-bold text-gray-800">Add Campus News</h3>
                    <button id="close-content-modal" class="text-gray-400 hover:text-gray-600 font-bold text-xl">&times;</button>
                </div>
                <form id="content-form" class="p-6 space-y-4 flex-grow overflow-y-auto">
                    <input type="hidden" id="content-id">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700">Title *</label>
                            <input type="text" id="content-title" class="mt-1 block w-full border border-gray-300 rounded-md p-2" required>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700">Publish Date *</label>
                            <input type="date" id="content-date" class="mt-1 block w-full border border-gray-300 rounded-md p-2" required>
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700">Summary *</label>
                        <textarea id="content-summary" rows="3" class="mt-1 block w-full border border-gray-300 rounded-md p-2" placeholder="Brief summary for the news card..." required></textarea>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700">Image URL</label>
                        <input type="url" id="content-image" class="mt-1 block w-full border border-gray-300 rounded-md p-2" placeholder="https://example.com/image.jpg">
                        <p class="text-xs text-gray-500 mt-1">Optional. Leave empty for default placeholder image.</p>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700">Full Content</label>
                        <textarea id="content-body" rows="8" class="mt-1 block w-full border border-gray-300 rounded-md p-2" placeholder="Detailed content for the news article..."></textarea>
                    </div>
                </form>
                <div class="p-4 bg-gray-50 rounded-b-lg flex justify-end space-x-2 flex-shrink-0">
                    <button type="button" id="cancel-content-btn" class="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300">Cancel</button>
                    <button type="submit" form="content-form" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 shadow">Save Content</button>
                </div>
            </div>
        </div>

        <div id="custom-alert" class="hidden fixed top-5 right-5 z-[101] bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg shadow-lg opacity-0 transform -translate-y-5" role="alert">
            <strong class="font-bold">Notification</strong> <span id="custom-alert-message"></span>
        </div>

    </div>
    
    <script>
    // Pass PHP data to JavaScript
    const currentUser = <?php echo json_encode($currentUser); ?>;
    const ICONS = {
        Dashboard: `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6-4a1 1 0 001-1v-1a1 1 0 10-2 0v1a1 1 0 001 1zm7 0a1 1 0 001-1v-1a1 1 0 10-2 0v1a1 1 0 001 1z"></path></svg>`,
        "Manage Users": `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-1.657-.672-3.157-1.757-4.243M12 14v3m-3 14h6m-3-3h3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v3h3z"></path></svg>`,
        // REMOVED: Announcements icon
        "Audit Logs": `<svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>`,
        Add: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>`,
        Edit: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>`,
        Delete: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>`,
        Search: `<svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>`,
    };
</script>
    <script src="admin.js"></script>
</body>
</html>