<?php
require_once 'config.php';
// requireLogin('student'); // Comment out for testing

// Get current user from session for JavaScript
$currentUser = getCurrentUser();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Student Portal | eCampusConnect</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="style.css">
  <style>
    @media print {
        body * { visibility: hidden; }
        nav, button, footer, .no-print { display: none !important; }
        #printable-area, #printable-area * { visibility: visible; }
        #printable-area { position: absolute; left: 0; top: 0; width: 100%; margin: 0; padding: 20px; background: white; }
        table { width: 100% !important; border-collapse: collapse !important; }
        th, td { border: 1px solid #000 !important; padding: 8px !important; color: #000 !important; }
    }
  </style>
</head>
<body class="h-full bg-gray-50">
  <div id="app" class="h-full animated-gradient-app-bg flex flex-col min-h-screen">
    <!-- Navigation -->
    <nav class="bg-blue-600 shadow-lg sticky top-0 z-50 no-print flex-shrink-0">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <span class="text-white text-2xl font-bold flex items-center">
                <svg class="w-8 h-8 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                eCampusConnect
              </span>
            </div>
            <div class="hidden md:block">
              <div id="nav-links" class="ml-10 flex items-baseline space-x-4"></div>
            </div>
          </div>

          <div class="hidden md:flex items-center space-x-4">
            
            <div class="relative">
                <button id="messages-button" class="relative w-10 h-10 bg-blue-700 rounded-full text-blue-200 hover:text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-blue-600 focus:ring-white transition flex items-center justify-center">
                    <span class="sr-only">View messages</span>
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                    </svg>
                    <span id="msg-badge" class="hidden absolute top-0 right-0 block h-4 w-4 transform translate-x-1/4 -translate-y-1/4 rounded-full text-[10px] font-bold bg-red-500 text-white ring-2 ring-blue-700 flex items-center justify-center"></span>
                </button>
            </div>

            <div class="relative">
              <button id="notification-button" class="relative w-10 h-10 bg-blue-700 rounded-full text-blue-200 hover:text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-blue-600 focus:ring-white transition flex items-center justify-center">
                <span class="sr-only">View notifications</span>
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
                <span id="notification-badge" class="hidden absolute top-0 right-0 block h-4 w-4 transform translate-x-1/4 -translate-y-1/4 rounded-full text-[10px] font-bold bg-red-500 text-white ring-2 ring-blue-700 flex items-center justify-center"></span>
              </button>
              <div id="notification-dropdown" class="hidden origin-top-right absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto rounded-lg shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                <div class="p-4 border-b border-gray-200"><h3 class="text-lg font-semibold text-gray-800">Notifications</h3><p class="text-sm text-gray-500"><span id="notification-count-text">0 unread</span> messages</p></div>
                <div id="notification-list" class="divide-y divide-gray-100"></div>
              </div>
            </div>

            <div class="ml-3 relative">
              <div>
                <button type="button" class="max-w-xs bg-blue-800 rounded-full flex items-center text-sm focus:outline-none ring-2 ring-blue-300 hover:ring-white transition" id="user-menu-button">
                  <img class="h-9 w-9 rounded-full object-cover border-2 border-blue-400" id="user-avatar" src="<?php echo htmlspecialchars($currentUser['avatar'] ?? ''); ?>" alt="User Profile">
                </button>
              </div>
              <div id="profile-dropdown" class="hidden origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                <a href="#" class="profile-nav-link block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" data-page="Profile">Profile</a>
                <a href="#" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" id="sign-out-link">Sign out</a>
              </div>
            </div>
          </div>

          <div class="-mr-2 flex md:hidden">
            <button type="button" id="mobile-menu-button" class="bg-blue-700 inline-flex items-center justify-center p-2 rounded-md text-blue-200 hover:text-white hover:bg-blue-500/50 focus:outline-none">
              <svg class="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
          </div>
        </div>
      </div>

      <div class="md:hidden hidden" id="mobile-menu">
        <div id="mobile-nav-links" class="px-2 pt-2 pb-3 space-y-1 sm:px-3"></div>
        <div class="pt-4 pb-3 border-t border-blue-700">
           <div class="flex items-center px-5"><div class="flex-shrink-0"><img class="h-10 w-10 rounded-full object-cover" id="mobile-user-avatar" src="<?php echo htmlspecialchars($currentUser['avatar'] ?? ''); ?>" alt=""></div><div class="ml-3"><div class="text-base font-medium leading-none text-white" id="mobile-user-name"><?php echo htmlspecialchars($currentUser['name'] ?? ''); ?></div><div class="text-sm font-medium leading-none text-blue-300" id="mobile-user-id"><?php echo htmlspecialchars($currentUser['id'] ?? ''); ?></div></div></div>
           <div class="mt-3 px-2 space-y-1"><a href="#" class="block px-3 py-2 rounded-md text-base font-medium text-blue-200 hover:text-white hover:bg-blue-500/50" data-page="Profile">Profile</a><a href="#" id="mobile-sign-out-link" class="block px-3 py-2 rounded-md text-base font-medium text-blue-200 hover:text-white hover:bg-blue-500/50">Sign out</a></div>
        </div>
      </div>
    </nav>

    <main class="flex-grow overflow-y-auto">
      <div class="w-full h-full flex flex-col">
        <div class="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex-grow flex flex-col">
          <div class="bg-white rounded-lg shadow-lg px-5 py-4 sm:px-6 mb-6">
            <h1 id="page-title" class="text-3xl font-bold text-gray-900">Dashboard</h1>
          </div>
          <div id="page-content" class="px-4 sm:px-0 flex-grow">
            <!-- Default content - will be replaced by JavaScript -->
            <div class="bg-white rounded-lg shadow-lg p-6 mb-6">
              <div class="flex justify-between items-center mb-6">
                <h3 class="text-2xl font-bold text-gray-800">Course Enrollment</h3>
                <div class="flex space-x-3">
                  <button id="select-all-btn" class="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition">
                    Select All
                  </button>
                  <button id="deselect-all-btn" class="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition">
                    Deselect All
                  </button>
                  <button id="enroll-selected-btn" class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition font-semibold flex items-center">
                    <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                    </svg>
                    Enroll Selected Courses
                  </button>
                </div>
              </div>
              
              <!-- Enrollment Summary -->
              <div id="enrollment-summary" class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 hidden">
                <div class="flex justify-between items-center">
                  <div>
                    <h4 class="font-semibold text-blue-800">Enrollment Summary</h4>
                    <p class="text-sm text-blue-600">
                      <span id="selected-count">0</span> courses selected • 
                      <span id="total-units">0</span> units • 
                      Max: 24 units
                    </p>
                  </div>
                  <div id="unit-warning" class="hidden">
                    <span class="text-red-600 text-sm font-semibold">⚠️ Over unit limit!</span>
                  </div>
                </div>
              </div>

              <!-- Courses Grid -->
              <div id="courses-list" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <!-- Courses will be loaded here dynamically -->
                <div class="text-center py-8">
                  <div class="animate-pulse">
                    <div class="h-4 bg-gray-200 rounded w-3/4 mx-auto mb-4"></div>
                    <div class="h-4 bg-gray-200 rounded w-1/2 mx-auto mb-2"></div>
                    <div class="h-4 bg-gray-200 rounded w-2/3 mx-auto"></div>
                  </div>
                </div>
              </div>
              
              <!-- No Courses Message -->
              <div id="no-courses-message" class="text-center py-12 hidden">
                <svg class="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v11.494m-9-11.494v11.494S5.12 21.502 12 21.502s9-3.755 9-3.755V6.253S18.88 2.498 12 2.498S3 6.253 3 6.253z"></path>
                </svg>
                <h3 class="text-lg font-medium text-gray-900 mb-2">No courses available</h3>
                <p class="text-gray-500">There are no courses available for enrollment at this time.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Messages Modal -->
    <div id="messages-modal" class="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[100] hidden p-4 no-print">
        <div class="bg-white rounded-lg shadow-2xl w-full max-w-5xl h-[80vh] flex flex-col overflow-hidden relative">
            <div class="flex justify-between items-center p-4 border-b bg-blue-50">
                <h3 class="text-xl font-bold text-blue-900 flex items-center gap-2">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                    Messages
                </h3>
                <button id="close-messages-modal" class="text-gray-400 hover:text-gray-600 text-2xl font-bold">&times;</button>
            </div>
            <div id="messages-container" class="flex-1 flex overflow-hidden"></div>
        </div>
    </div>

    <!-- Message Compose Modal -->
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

    <!-- Enrollment Confirmation Modal -->
    <div id="enroll-confirm-modal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[150] hidden p-4 no-print">
      <div class="bg-white rounded-lg shadow-lg w-full max-w-md">
        <div class="p-6">
          <h3 class="text-lg font-bold text-gray-900 mb-2">Confirm Enrollment</h3>
          <p class="text-gray-600 text-sm mb-4">You are about to enroll in <span id="confirm-course-count" class="font-bold">0</span> course(s) with a total of <span id="confirm-total-units" class="font-bold">0</span> units.</p>
          <p class="text-xs text-gray-500 mb-4">This will bring your total to <span id="confirm-new-total-units" class="font-semibold">0 out of 24 maximum units</span>.</p>
          <div class="flex justify-end space-x-3">
            <button id="cancel-enroll-btn" class="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300">Cancel</button>
            <button id="confirm-enroll-btn" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Confirm Enrollment</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Custom Alert -->
    <div id="custom-alert" class="hidden fixed top-5 right-5 z-[150] bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg shadow-lg opacity-0 transform -translate-y-5" role="alert">
      <strong class="font-bold">Alert!</strong> <span id="custom-alert-message"></span>
    </div>

  </div>
  
  <script>
    // Pass PHP user data to JavaScript
    window.phpUserData = <?php echo json_encode($currentUser); ?>;
  </script>
  <script type="module" src="student.js"></script>
</body>
</html>