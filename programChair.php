<?php
require_once 'config.php';

// Check if user is logged in and is a program chair
if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'programChair') {
    header('Location: index.html');
    exit();
}

$currentUser = [
    'id' => $_SESSION['user_id'],
    'name' => $_SESSION['user_name'],
    'email' => $_SESSION['user_email'],
    'role' => $_SESSION['user_role'],
    'avatar' => $_SESSION['user_avatar'],
    'department' => $_SESSION['department'] ?? null,
    'title' => $_SESSION['title'] ?? null
];
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Program Chair | eCampusConnect</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="style.css">
    <style>
        @media print {
            nav, button, footer, .no-print { display: none !important; }
            body, #app, main, #page-content { height: auto !important; overflow: visible !important; background: white !important; }
            #page-content { padding: 0 !important; margin: 0 !important; }
            .shadow-lg { box-shadow: none !important; border: 1px solid #ccc; }
            table { width: 100% !important; border-collapse: collapse; }
            th, td { border: 1px solid black !important; padding: 8px; }
        }
    </style>
</head>
<body class="h-full bg-gray-50">
    <div id="app" class="h-full animated-gradient-app-bg flex flex-col min-h-screen">
        
        <nav class="bg-purple-800 shadow-lg sticky top-0 z-50 no-print flex-shrink-0">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="flex items-center justify-between h-16">
                    <div class="flex items-center">
                        <span class="text-white text-2xl font-bold flex items-center">
                            <svg class="w-8 h-8 mr-2 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
                            Program Chair
                        </span>
                        <div class="hidden md:block ml-10">
                            <div id="nav-links" class="flex items-baseline space-x-4"></div>
                        </div>
                    </div>

                    <div class="hidden md:flex items-center space-x-4">
                        <div class="relative">
                            <button id="messages-button" class="relative w-10 h-10 bg-purple-900 rounded-full text-purple-200 hover:text-white hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-purple-800 focus:ring-white transition flex items-center justify-center">
                                <span class="sr-only">View messages</span>
                                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                                </svg>
                                <span id="msg-badge" class="hidden absolute top-0 right-0 block h-4 w-4 transform translate-x-1/4 -translate-y-1/4 rounded-full text-[10px] font-bold bg-red-500 text-white ring-2 ring-purple-900 flex items-center justify-center"></span>
                            </button>
                        </div>

                        <div class="relative">
                            <button id="notification-button" class="relative w-10 h-10 bg-purple-900 rounded-full text-purple-200 hover:text-white hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-purple-800 focus:ring-white transition flex items-center justify-center">
                                <span class="sr-only">View notifications</span>
                                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
                                <span id="notification-badge" class="hidden absolute top-0 right-0 block h-4 w-4 transform translate-x-1/4 -translate-y-1/4 rounded-full text-[10px] font-bold bg-red-500 text-white ring-2 ring-purple-900 flex items-center justify-center"></span>
                            </button>
                            <div id="notification-dropdown" class="hidden origin-top-right absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto rounded-lg shadow-lg bg-white z-50">
                                <div class="p-4 border-b border-gray-200"><h3 class="text-lg font-semibold text-gray-800">Notifications</h3><p class="text-sm text-gray-500"><span id="notification-count-text">0 unread</span> messages</p></div>
                                <div id="notification-list" class="divide-y divide-gray-100"></div>
                            </div>
                        </div>

                        <div class="relative">
                            <button id="user-menu-button" class="max-w-xs bg-purple-900 rounded-full flex items-center text-sm focus:outline-none ring-2 ring-purple-400 hover:ring-white transition">
                                <img class="h-9 w-9 rounded-full object-cover border-2 border-purple-400" id="user-avatar" src="<?php echo $currentUser['avatar']; ?>" alt="">
                            </button>
                            <div id="profile-dropdown" class="hidden origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                                <a href="#" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" data-page="Profile">Profile</a>
                                <a href="logout.php" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" id="sign-out-link">Sign out</a>
                            </div>
                        </div>
                    </div>
                    
                    <div class="-mr-2 flex md:hidden">
                        <button type="button" id="mobile-menu-button" class="bg-purple-900 inline-flex items-center justify-center p-2 rounded-md text-purple-200 hover:text-white focus:outline-none">
                            <svg class="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
                        </button>
                    </div>
                </div>
            </div>

            <div class="md:hidden hidden" id="mobile-menu">
                <div id="mobile-nav-links" class="px-2 pt-2 pb-3 space-y-1 sm:px-3"></div>
                <a href="#" id="mobile-msg-link" class="block px-3 py-2 rounded-md text-base font-medium text-purple-200 hover:text-white hover:bg-purple-800">Messages</a>
                <div class="pt-4 pb-3 border-t border-purple-900">
                    <div class="flex items-center px-5">
                        <div class="flex-shrink-0"><img class="h-10 w-10 rounded-full object-cover" id="mobile-user-avatar" src="<?php echo $currentUser['avatar']; ?>" alt=""></div>
                        <div class="ml-3"><div class="text-base font-medium leading-none text-white" id="mobile-user-name"><?php echo $currentUser['name']; ?></div></div>
                    </div>
                    <div class="mt-3 px-2 space-y-1">
                        <a href="#" class="block px-3 py-2 rounded-md text-base font-medium text-purple-200 hover:text-white hover:bg-purple-800" data-page="Profile">Profile</a>
                        <a href="logout.php" id="mobile-sign-out-link" class="block px-3 py-2 rounded-md text-base font-medium text-purple-200 hover:text-white hover:bg-purple-800">Sign out</a>
                    </div>
                </div>
            </div>
        </nav>

        <main class="flex-grow overflow-y-auto">
            <div class="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex flex-col">
                <div class="bg-white rounded-lg shadow-lg px-5 py-4 sm:px-6 mb-6 border-l-4 border-purple-600">
                    <h1 id="page-title" class="text-3xl font-bold text-gray-900">Dashboard</h1>
                </div>
                <div id="page-content" class="px-4 sm:px-0 flex-grow"></div>
            </div>
        </main>

        <div id="messages-modal" class="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[100] hidden p-4 no-print">
            <div class="bg-white rounded-lg shadow-2xl w-full max-w-5xl h-[80vh] flex flex-col overflow-hidden relative">
                <div class="flex justify-between items-center p-4 border-b bg-purple-50">
                    <h3 class="text-xl font-bold text-purple-900 flex items-center gap-2">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                        Messages
                    </h3>
                    <button id="close-messages-modal" class="text-gray-400 hover:text-gray-600 text-2xl font-bold">&times;</button>
                </div>
                <div id="messages-container" class="flex-1 flex overflow-hidden"></div>
            </div>
        </div>

        <div id="course-modal" class="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[100] hidden p-4">
            <div class="bg-white rounded-lg shadow-lg w-full max-w-lg">
                <div class="flex justify-between items-center p-4 border-b bg-gray-50 rounded-t-lg">
                    <h3 id="course-modal-title" class="text-lg font-bold text-gray-800">Create New Course</h3>
                    <button id="close-course-modal" class="text-gray-400 hover:text-gray-600 font-bold text-xl">&times;</button>
                </div>
                <form id="course-form" class="p-6 space-y-4">
                    <input type="hidden" id="course-edit-id">
                    <div><label class="block text-sm font-medium text-gray-700">Course Code</label><input type="text" id="c-code" class="mt-1 block w-full border border-gray-300 rounded-md p-2" placeholder="e.g., IT105" required></div>
                    <div><label class="block text-sm font-medium text-gray-700">Course Title</label><input type="text" id="c-title" class="mt-1 block w-full border border-gray-300 rounded-md p-2" required></div>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-700">Assign Professor</label>
                        <select id="c-faculty" class="mt-1 block w-full border border-gray-300 rounded-md p-2 bg-white">
                            <option value="">Select Faculty...</option>
                        </select>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                        <div><label class="block text-sm font-medium text-gray-700">Units</label><input type="number" id="c-units" class="mt-1 block w-full border border-gray-300 rounded-md p-2" required></div>
                        <div><label class="block text-sm font-medium text-gray-700">Max Slots</label><input type="number" id="c-slots" class="mt-1 block w-full border border-gray-300 rounded-md p-2" value="40"></div>
                    </div>
                    <div><label class="block text-sm font-medium text-gray-700">Description</label><textarea id="c-desc" rows="3" class="mt-1 block w-full border border-gray-300 rounded-md p-2"></textarea></div>
                    <div><label class="block text-sm font-medium text-gray-700">Schedule & Room</label><input type="text" id="c-sched" class="mt-1 block w-full border border-gray-300 rounded-md p-2" placeholder="MWF 9-10AM | Room 301"></div>
                    <div class="flex justify-end pt-4">
                        <button type="submit" class="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 shadow">Save Course</button>
                    </div>
                </form>
            </div>
        </div>

        <div id="submission-modal" class="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[100] hidden p-4">
            <div class="bg-white rounded-lg shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
                <div class="flex justify-between items-center p-6 border-b bg-gray-50 rounded-t-lg">
                    <div><h3 id="sub-modal-title" class="text-xl font-bold text-gray-900">Title</h3><p id="sub-modal-meta" class="text-sm text-gray-500 mt-1">Meta</p></div>
                    <button id="close-sub-modal" class="text-gray-400 hover:text-gray-600 text-2xl font-bold">&times;</button>
                </div>
                <div class="p-6 overflow-y-auto flex-1">
                    <h4 class="text-sm font-bold text-gray-500 uppercase mb-2">Proposal Details</h4>
                    <div id="sub-modal-body" class="bg-gray-50 p-4 rounded-lg border text-gray-700 whitespace-pre-wrap"></div>
                    <div class="mt-6 border-t pt-4">
                        <label class="block text-sm font-medium text-gray-700 mb-2">Program Chair's Remarks / Recommendation</label>
                        <textarea id="pc-comment" rows="3" class="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"></textarea>
                    </div>
                </div>
                <div id="sub-modal-actions" class="p-6 border-t bg-gray-50 rounded-b-lg flex justify-end space-x-3">
                    <button id="btn-recommend" class="bg-green-600 text-white px-6 py-2 rounded-md shadow hover:bg-green-700 font-medium">Recommend to Dean</button>
                    <button id="btn-return" class="bg-yellow-500 text-white px-6 py-2 rounded-md shadow hover:bg-yellow-600 font-medium">Return for Revision</button>
                </div>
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
                        <button type="submit" class="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700">Send</button>
                    </div>
                </form>
            </div>
        </div>

        <div id="custom-alert" class="hidden fixed top-5 right-5 z-[150] bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg shadow-lg opacity-0 transform -translate-y-5" role="alert"><strong class="font-bold">Alert!</strong> <span id="custom-alert-message"></span></div>

    </div>
    
    <script>
        // Pass PHP user data to JavaScript
        window.phpUserData = <?php echo json_encode($currentUser); ?>;
    </script>
    <script type="module" src="programChair.js"></script>
</body>
</html>