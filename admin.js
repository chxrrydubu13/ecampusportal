// --- STATE ---
let currentMessageFolder = 'inbox';
let openedMessage = null;
let userFilter = { role: 'all', search: '' };
let isProfileOpen = false;
let isNotificationOpen = false;

// UI Elements
const pageContent = document.getElementById('page-content');
const pageTitle = document.getElementById('page-title');
const navLinks = document.getElementById('nav-links');
const mobileNavLinks = document.getElementById('mobile-nav-links');

// Real data from database
let adminData = {
    users: [],
    archivedUsers: [],
    logs: [],
    messages: [],
    notifications: [],
    campusNews: [],
    systemStats: {}
};

// Init - Fixed initialization with proper async handling
async function initializeAdminPortal() {
    try {
        console.log('Initializing admin portal...');
        await fetchAdminData();
        updateUserInfo();
        renderNavLinks();
        updateNotifications();
        updateMessageBadge();
        renderDashboard();
        console.log('Admin portal initialized successfully');
    } catch (error) {
        console.error('Failed to initialize admin portal:', error);
        showCustomAlert('Failed to load admin data', 'error');
    }
}

// Start the portal
initializeAdminPortal();

// Logout is handled by logout.php

// --- GLOBAL LISTENER ---
document.addEventListener('click', async (e) => {
    // Message Icon -> Open Modal
    if (e.target.closest('#messages-button') || e.target.closest('#mobile-msg-link')) {
        document.getElementById('messages-modal').classList.remove('hidden');
        renderMessages(); return;
    }
    
    // Close Messages Modal
    if(e.target.id === 'messages-modal') {
        document.getElementById('messages-modal').classList.add('hidden');
    }

    // Dropdowns
    if (e.target.closest('#user-menu-button')) {
        isProfileOpen = !isProfileOpen;
        document.getElementById('profile-dropdown').classList.toggle('hidden', !isProfileOpen);
        document.getElementById('notification-dropdown').classList.add('hidden'); isNotificationOpen = false;
        return;
    }
    if (e.target.closest('#notification-button')) {
        isNotificationOpen = !isNotificationOpen;
        document.getElementById('notification-dropdown').classList.toggle('hidden', !isNotificationOpen);
        document.getElementById('profile-dropdown').classList.add('hidden'); isProfileOpen = false;
        return;
    }
    if (e.target.closest('#mobile-menu-button')) {
        document.getElementById('mobile-menu').classList.toggle('hidden');
        return;
    }

    // Navigation
    const target = e.target.closest('[data-page]');
    if (target) {
        e.preventDefault();
        const page = target.dataset.page;
        pageTitle.textContent = page;
        openedMessage = null;

        document.querySelectorAll('[data-page]').forEach(l => l.classList.remove('text-white', 'bg-gray-900'));
        document.querySelectorAll(`[data-page="${page}"]`).forEach(l => l.classList.add('text-white', 'bg-gray-900'));

        if (page === 'Dashboard') {
            await fetchAdminData();
            renderDashboard();
        }
        else if (page === 'Manage Users') renderManageUsers();
        else if (page === 'Audit Logs') renderAuditLogs();
        else if (page === 'Profile') renderProfile(false);
        else if (page === 'All Notifications') renderAllNotifications();

        document.getElementById('mobile-menu').classList.add('hidden');
    }

    // Close dropdowns if clicking outside
    if (!e.target.closest('#user-menu-button') && !e.target.closest('#profile-dropdown')) {
        document.getElementById('profile-dropdown').classList.add('hidden'); isProfileOpen = false;
    }
    if (!e.target.closest('#notification-button') && !e.target.closest('#notification-dropdown')) {
        document.getElementById('notification-dropdown').classList.add('hidden'); isNotificationOpen = false;
    }
});

// Fetch admin data from backend
// Update fetchAdminData to ensure campus news is included
async function fetchAdminData() {
    try {
        console.log('Fetching admin data...');
        const response = await fetch('admin_api.php?action=get_data&t=' + new Date().getTime());
        const data = await response.json();
        
        if (data.success) {
            adminData = data.data;
            console.log('Fetched complete admin data:', adminData);
            
            // Fetch additional data
            await fetchMessages();
            await fetchNotifications();
            await fetchCampusNews(); // Ensure campus news is fetched
            await fetchSystemStats();
        } else {
            console.error('Failed to fetch admin data:', data.message);
            throw new Error(data.message || 'Failed to fetch data');
        }
    } catch (error) {
        console.error('Error fetching admin data:', error);
        showCustomAlert('Failed to load data: ' + error.message, 'error');
        // Fallback to empty data structure
        adminData = {
            users: [],
            archivedUsers: [],
            logs: [],
            messages: [],
            notifications: [],
            campusNews: [],
            systemStats: {}
        };
    }
}

// Fetch messages from database
async function fetchMessages() {
    try {
        const response = await fetch(`get_messages.php?user_id=${currentUser.id}&folder=inbox`);
        const data = await response.json();
        if (data.success) {
            adminData.messages = data.messages;
        }
    } catch (error) {
        console.error('Error fetching messages:', error);
        adminData.messages = [];
    }
}

// Fetch notifications from database
async function fetchNotifications() {
    try {
        const response = await fetch(`get_notifications.php?user_id=${currentUser.id}`);
        const data = await response.json();
        if (data.success) {
            adminData.notifications = data.notifications;
        }
    } catch (error) {
        console.error('Error fetching notifications:', error);
        adminData.notifications = [];
    }
}


async function fetchCampusNews() {
    try {
        const response = await fetch('get_campus_news.php?t=' + new Date().getTime());
        const data = await response.json();
        
        if (data.success) {
            adminData.campusNews = data.news;
            console.log('Fetched campus news:', data.news);
            
            // FIXED: Proper counting
            const active = data.news.filter(n => n.is_active == 1 || n.is_active === true);
            const archived = data.news.filter(n => n.is_active == 0 || n.is_active === false);
            
            console.log('Active news:', active.length, active);
            console.log('Archived news:', archived.length, archived);
        } else {
            console.error('Failed to fetch campus news:', data.message);
        }
    } catch (error) {
        console.error('Error fetching campus news:', error);
        adminData.campusNews = [];
    }
}

// Fetch system statistics
async function fetchSystemStats() {
    try {
        const response = await fetch('get_system_stats.php');
        const data = await response.json();
        if (data.success) {
            adminData.systemStats = data.stats;
        } else {
            // Calculate stats from existing data
            adminData.systemStats = {
                totalUsers: adminData.users.length,
                activeUsers: adminData.users.filter(u => u.status === 'Active').length,
                systemHealth: 'Good',
                // REMOVED: totalAnnouncements: adminData.announcements.length,
                unreadMessages: adminData.messages.filter(m => m.unread).length,
                unreadNotifications: adminData.notifications.filter(n => !n.read).length
            };
        }
    } catch (error) {
        console.error('Error fetching system stats:', error);
        adminData.systemStats = {
            totalUsers: adminData.users.length,
            activeUsers: adminData.users.filter(u => u.status === 'Active').length,
            systemHealth: 'Good',
            // REMOVED: totalAnnouncements: adminData.announcements.length,
            unreadMessages: adminData.messages.filter(m => m.unread).length,
            unreadNotifications: adminData.notifications.filter(n => !n.read).length
        };
    }
}

function updateUserInfo() {
    document.getElementById('user-avatar').src = currentUser.avatar;
    document.getElementById('mobile-user-avatar').src = currentUser.avatar;
    document.getElementById('mobile-user-name').textContent = currentUser.name;
}

function renderNavLinks() {
    const links = ["Dashboard", "Manage Users", "Audit Logs"]; 
    const html = links.map(link => `<a href="#" class="nav-link text-gray-300 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors" data-page="${link}">${link}</a>`).join('');
    navLinks.innerHTML = html;
    mobileNavLinks.innerHTML = html.replace('nav-link', 'block text-base');
    document.querySelector(`[data-page="Dashboard"]`)?.classList.add('bg-gray-900', 'text-white');
}

function updateNotifications() {
    const unread = adminData.notifications.filter(n => !n.read).length;
    document.getElementById('notification-badge').textContent = unread;
    document.getElementById('notification-badge').classList.toggle('hidden', unread === 0);
    document.getElementById('notification-count-text').textContent = unread > 0 ? `${unread} unread` : "no unread";
    
    const recentNotifications = adminData.notifications.slice(0, 5);
    document.getElementById('notification-list').innerHTML = recentNotifications.map(n => `
        <div class="p-4 hover:bg-gray-50 border-b border-gray-100 transition cursor-pointer mark-read-btn" data-id="${n.id}">
            <div class="flex justify-between items-center">
                <p class="text-sm text-gray-800 font-medium">${n.text}</p>
                ${!n.read ? '<span class="text-xs text-blue-600 font-bold">Mark read</span>' : '<span class="text-xs text-gray-400">Read</span>'}
            </div>
            <span class="text-xs text-gray-500 mt-1 block">${n.time || getTimeAgo(n.created_at)}</span>
        </div>
    `).join('') || '<p class="p-4 text-sm text-gray-500 text-center">No unread notifications.</p>';

    document.querySelectorAll('.mark-read-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const id = e.currentTarget.dataset.id;
            await markNotificationAsRead(id);
            updateNotifications();
        });
    });
}

async function markNotificationAsRead(notificationId) {
    try {
        const response = await fetch('mark_notification_read.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ notification_id: notificationId })
        });
        
        const data = await response.json();
        if (data.success) {
            // Update local data
            const notification = adminData.notifications.find(n => n.id == notificationId);
            if (notification) {
                notification.read = true;
            }
            showCustomAlert("Notification marked as read", "success");
        }
    } catch (error) {
        console.error('Error marking notification as read:', error);
        showCustomAlert('Failed to mark notification as read', 'error');
    }
}

function updateMessageBadge() {
    const unread = adminData.messages.filter(m => m.unread).length;
    const badge = document.getElementById('msg-badge');
    if(badge) {
        badge.textContent = unread;
        badge.classList.toggle('hidden', unread === 0);
    }
}

function getTimeAgo(timestamp) {
    const time = new Date(timestamp).getTime();
    const now = new Date().getTime();
    const diff = now - time;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
}

// =======================
// PAGE RENDERERS
// =======================

function renderDashboard() {
    const stats = adminData.systemStats;
    
    const statsHTML = `<div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <!-- Your existing stats HTML -->
    </div>`;

    // FIX: Properly filter active vs archived news
    const activeNews = adminData.campusNews.filter(n => n.is_active == 1 || n.is_active === true);
    const archivedNews = adminData.campusNews.filter(n => n.is_active == 0 || n.is_active === false);

    console.log('RENDER DEBUG - Active news:', activeNews.length, activeNews);
    console.log('RENDER DEBUG - Archived news:', archivedNews.length, archivedNews);

    const newsItems = activeNews.map(n => `
        <div class="flex justify-between items-center border-b py-3 last:border-0">
            <div class="flex items-center">
                <img src="${n.image || 'https://placehold.co/600x400/3B82F6/FFFFFF?text=No+Image'}" class="w-12 h-12 rounded object-cover mr-4">
                <div>
                    <h4 class="font-bold text-gray-800">${n.title}</h4>
                    <p class="text-sm text-gray-600 mt-1">${n.summary}</p>
                    <p class="text-xs text-gray-500">${n.date_published}</p>
                </div>
            </div>
            <div class="flex space-x-2">
                <button class="text-blue-600 hover:text-blue-800 text-sm font-medium edit-content-btn" data-id="${n.id}">Edit</button>
                <button class="text-red-600 hover:text-red-800 text-sm font-medium archive-content-btn" data-id="${n.id}">Archive</button>
            </div>
        </div>
    `).join('') || '<p class="text-center text-gray-500 py-4">No active content.</p>';

    const archiveItems = archivedNews.map(n => `
        <div class="flex justify-between items-center border-b py-3 last:border-0">
            <div class="flex items-center">
                <img src="${n.image || 'https://placehold.co/600x400/6B7280/FFFFFF?text=No+Image'}" class="w-12 h-12 rounded object-cover mr-4">
                <div>
                    <h4 class="font-bold text-gray-800">${n.title}</h4>
                    <p class="text-sm text-gray-600 mt-1">${n.summary}</p>
                    <p class="text-xs text-gray-500">${n.date_published} (Archived)</p>
                </div>
            </div>
            <div class="flex space-x-2">
                <button class="text-green-600 hover:text-green-800 text-sm font-medium restore-content-btn" data-id="${n.id}">Restore</button>
            </div>
        </div>
    `).join('') || '<p class="text-xs text-gray-400 text-center py-2">No archived items.</p>';

    const contentMgmt = `
    <div class="bg-white rounded-lg shadow-lg p-6">
        <div class="flex justify-between items-center mb-4">
            <h3 class="text-xl font-bold text-gray-800">Dashboard Content Management</h3>
            <button id="add-content-btn" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center gap-2">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                </svg>
                Add Content
            </button>
        </div>
        
        <div class="mb-6">
            <h4 class="text-lg font-semibold text-gray-700 mb-3">Active Content (${activeNews.length})</h4>
            <div class="space-y-2 max-h-96 overflow-y-auto border rounded-lg p-4" id="active-content-container">
                ${newsItems}
            </div>
        </div>
        
        <div class="pt-4 border-t">
            <h4 class="text-lg font-semibold text-gray-700 mb-3">Content Archives (${archivedNews.length})</h4>
            <div class="bg-gray-50 rounded p-4 border border-gray-200 max-h-64 overflow-y-auto" id="archived-content-container">
                ${archiveItems}
            </div>
        </div>
    </div>`;

    pageContent.innerHTML = statsHTML + contentMgmt;

    // Add event listeners
    document.getElementById('add-content-btn').addEventListener('click', () => showContentModal(null));
    
    // Use event delegation for dynamic content
    document.getElementById('active-content-container').addEventListener('click', (e) => {
        if (e.target.classList.contains('edit-content-btn')) {
            const id = e.target.dataset.id;
            showContentModal(id);
        } else if (e.target.classList.contains('archive-content-btn')) {
            const id = e.target.dataset.id;
            archiveContentItem(id);
        }
    });

    document.getElementById('archived-content-container').addEventListener('click', (e) => {
        if (e.target.classList.contains('restore-content-btn')) {
            const id = e.target.dataset.id;
            restoreContentItem(id);
        }
    });
}

// Content Management Functions
function showContentModal(id) {
    const modal = document.getElementById('content-modal');
    const form = document.getElementById('content-form');
    form.reset();
    document.getElementById('content-id').value = '';
    document.getElementById('content-modal-title').textContent = 'Add Campus News';

    if (id) {
        const content = adminData.campusNews.find(x => x.id == id);
        if (content) {
            document.getElementById('content-modal-title').textContent = 'Edit Campus News';
            document.getElementById('content-id').value = id;
            document.getElementById('content-title').value = content.title;
            document.getElementById('content-summary').value = content.summary;
            document.getElementById('content-image').value = content.image || '';
            document.getElementById('content-date').value = content.date_published;
            document.getElementById('content-body').value = content.content || '';
        }
    }
    modal.classList.remove('hidden');
}

// Fix the archive function with better loading states and data refresh
async function archiveContentItem(id) {
    if(confirm("Archive this content?")) {
        try {
            // Show loading state on the button
            const archiveBtn = document.querySelector(`.archive-content-btn[data-id="${id}"]`);
            const originalText = archiveBtn?.textContent || 'Archive';
            if (archiveBtn) {
                archiveBtn.textContent = 'Archiving...';
                archiveBtn.disabled = true;
            }
            
            console.log('=== ARCHIVING CONTENT ===');
            console.log('Content ID to archive:', id);
            console.log('Current item:', adminData.campusNews.find(n => n.id == id));
            
            const response = await fetch('admin_api.php?action=archive_news', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ id: parseInt(id) })
            });
            
            const data = await response.json();
            console.log('Archive API response:', data);
            
            if (data.success) {
                showCustomAlert("Content archived successfully", "success");
                
                // Force refresh ALL data with cache busting
                console.log('Refreshing data after archive...');
                await fetchAdminData();
                
                // Double check campus news specifically
                await fetchCampusNews();
                
                // Small delay to ensure data is processed
                setTimeout(() => {
                    console.log('Re-rendering dashboard with updated data');
                    console.log('Final campus news state:', adminData.campusNews);
                    renderDashboard();
                }, 200);
                
            } else {
                throw new Error(data.message || 'Archive failed');
            }
        } catch (error) {
            console.error('Error archiving content:', error);
            showCustomAlert('Failed to archive content: ' + error.message, 'error');
            
            // Reset button state on error
            const archiveBtn = document.querySelector(`.archive-content-btn[data-id="${id}"]`);
            if (archiveBtn) {
                archiveBtn.textContent = 'Archive';
                archiveBtn.disabled = false;
            }
        }
    }
}

// Fix the restore function with better loading states and data refresh
async function restoreContentItem(id) {
    if(confirm("Restore this content?")) {
        try {
            // Show loading state on the button
            const restoreBtn = document.querySelector(`.restore-content-btn[data-id="${id}"]`);
            const originalText = restoreBtn?.textContent || 'Restore';
            if (restoreBtn) {
                restoreBtn.textContent = 'Restoring...';
                restoreBtn.disabled = true;
            }
            
            console.log('Restoring content with ID:', id);
            
            const response = await fetch('admin_api.php?action=restore_news', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ id: parseInt(id) })
            });
            
            const data = await response.json();
            console.log('Restore response:', data);
            
            if (data.success) {
                showCustomAlert("Content restored successfully", "success");
                
                // Force complete data refresh from server
                await fetchAdminData();
                
                // IMPORTANT: Wait a moment for data to be fully loaded
                setTimeout(() => {
                    // Re-render the dashboard with fresh data
                    renderDashboard();
                }, 100);
                
            } else {
                showCustomAlert(data.message || "Failed to restore content", "error");
                // Reset button state on error
                if (restoreBtn) {
                    restoreBtn.textContent = originalText;
                    restoreBtn.disabled = false;
                }
            }
        } catch (error) {
            console.error('Error restoring content:', error);
            showCustomAlert('Failed to restore content: ' + error.message, 'error');
            
            // Reset button state on error
            const restoreBtn = document.querySelector(`.restore-content-btn[data-id="${id}"]`);
            if (restoreBtn) {
                restoreBtn.textContent = 'Restore';
                restoreBtn.disabled = false;
            }
        }
    }
}

async function checkSessionStatus() {
    try {
        const response = await fetch('admin_api.php?action=get_data', {
            credentials: 'same-origin'
        });
        const data = await response.json();
        console.log('Session check:', data);
        return data.success;
    } catch (error) {
        console.error('Session check failed:', error);
        return false;
    }
}

async function debugEditAccess() {
    console.log('=== DEBUGGING EDIT ACCESS ===');
    
    // Test the update_news API directly
    const testData = {
        id: 6, // Use an existing ID
        title: 'Test Title',
        summary: 'Test Summary',
        content: 'Test Content',
        date_published: '2025-11-29'
    };

    try {
        console.log('Testing update_news API with data:', testData);
        
        const response = await fetch('admin_api.php?action=update_news', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(testData)
        });
        
        const result = await response.json();
        console.log('Update API response:', result);
        
    } catch (error) {
        console.error('Edit access error:', error);
    }
}

async function archiveContentItemAlternative(id) {
    if(confirm("Archive this content?")) {
        try {
            console.log('Using alternative archive method for ID:', id);
            
            const response = await fetch('manage_campus_news.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    action: 'archive', 
                    id: parseInt(id) 
                })
            });
            
            const data = await response.json();
            console.log('Alternative archive response:', data);
            
            if (data.success) {
                showCustomAlert("Content archived successfully", "success");
                await fetchAdminData();
                setTimeout(() => renderDashboard(), 100);
            } else {
                showCustomAlert(data.message || "Failed to archive content", "error");
            }
        } catch (error) {
            console.error('Error with alternative archive:', error);
            showCustomAlert('Failed to archive content', 'error');
        }
    }
}

async function checkActualDatabaseState() {
    console.log('=== CHECKING ACTUAL DATABASE STATE ===');
    
    try {
        // Query the database directly
        const response = await fetch('get_campus_news.php?debug=true&t=' + new Date().getTime());
        const data = await response.json();
        
        console.log('Raw database response:', data);
        
        if (data.success) {
            console.log('All news items from DB:');
            data.news.forEach(item => {
                console.log(`ID: ${item.id}, Title: "${item.title}", Active: ${item.is_active}`);
            });
            
            const active = data.news.filter(n => n.is_active);
            const archived = data.news.filter(n => !n.is_active);
            console.log(`Active: ${active.length}, Archived: ${archived.length}`);
        }
    } catch (error) {
        console.error('Error checking database:', error);
    }
}

async function debugArchiveAPI() {
    console.log('=== DEBUGGING ARCHIVE API ===');
    const testId = 6;
    
    try {
        // Test 1: Check current state
        console.log('1. Checking current state of ID', testId);
        const currentNews = await fetch('get_campus_news.php?t=' + new Date().getTime());
        const currentData = await currentNews.json();
        const currentItem = currentData.news.find(n => n.id == testId);
        console.log('Current item:', currentItem);
        
        // Test 2: Call archive API
        console.log('2. Calling archive API...');
        const archiveResponse = await fetch('admin_api.php?action=archive_news', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ id: testId })
        });
        
        const archiveResult = await archiveResponse.json();
        console.log('Archive API result:', archiveResult);
        
        // Test 3: Check state immediately after
        console.log('3. Checking state after archive...');
        const newNews = await fetch('get_campus_news.php?t=' + new Date().getTime());
        const newData = await newNews.json();
        const newItem = newData.news.find(n => n.id == testId);
        console.log('Item after archive:', newItem);
        
        // Test 4: Verify the actual SQL query
        console.log('4. Testing with manage_campus_news.php...');
        const manageResponse = await fetch('manage_campus_news.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
                action: 'archive', 
                id: testId 
            })
        });
        
        const manageResult = await manageResponse.json();
        console.log('Manage campus news result:', manageResult);
        
    } catch (error) {
        console.error('Debug error:', error);
    }
}

async function testDatabaseArchive() {
    console.log('=== DATABASE ARCHIVE TEST ===');
    
    // Test the archive API directly
    const testId = 6; // Use the ID you're trying to archive
    console.log('Testing archive for ID:', testId);
    
    try {
        const response = await fetch('admin_api.php?action=archive_news', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ id: testId })
        });
        
        const result = await response.json();
        console.log('Direct archive test result:', result);
        
        // Now immediately check the current state
        const newsResponse = await fetch('get_campus_news.php?t=' + new Date().getTime());
        const newsData = await newsResponse.json();
        console.log('Immediate campus news after archive:', newsData.news);
        
    } catch (error) {
        console.error('Database test error:', error);
    }
}

async function enhancedDebugArchiveFlow() {
    console.log('=== ENHANCED DEBUG ARCHIVE FLOW ===');
    
    // 1. Check current state before archive
    console.log('BEFORE ARCHIVE - Current campus news:', adminData.campusNews);
    console.log('BEFORE ARCHIVE - Active news:', adminData.campusNews.filter(n => n.is_active));
    console.log('BEFORE ARCHIVE - Archived news:', adminData.campusNews.filter(n => !n.is_active));
    
    // 2. Find an active item to archive
    const activeItem = adminData.campusNews.find(n => n.is_active);
    if (!activeItem) {
        console.log('No active items found to test archive');
        return;
    }
    
    console.log('Testing archive on item:', activeItem);
    
    // 3. Archive the item
    await archiveContentItem(activeItem.id);
    
    // 4. Check state after archive with delay
    setTimeout(async () => {
        console.log('AFTER ARCHIVE - Current campus news:', adminData.campusNews);
        console.log('AFTER ARCHIVE - Active news:', adminData.campusNews.filter(n => n.is_active));
        console.log('AFTER ARCHIVE - Archived news:', adminData.campusNews.filter(n => !n.is_active));
        
        // 5. Verify database state
        await checkDatabaseState();
    }, 1000);
}

// In the content form submission handler, add notification option
document.getElementById('content-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const contentData = {
        title: document.getElementById('content-title').value,
        summary: document.getElementById('content-summary').value,
        image: document.getElementById('content-image').value,
        content: document.getElementById('content-body').value,
        date_published: document.getElementById('content-date').value,
        // Add notification option for updates
        send_notification: document.getElementById('send-notification')?.checked || false
    };

    const editId = document.getElementById('content-id').value;
    const action = editId ? 'update_news' : 'add_news';
    
    if (editId) {
        contentData.id = parseInt(editId);
    }

    console.log('Submitting content form:', { action, contentData });

    try {
        const response = await fetch(`admin_api.php?action=${action}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(contentData),
            credentials: 'same-origin'
        });

        const result = await response.json();
        console.log('Content save response:', result);
        
        if (result.success) {
            showCustomAlert(result.message, "success");
            document.getElementById('content-modal').classList.add('hidden');
            
            // Refresh data and re-render
            await fetchAdminData();
            renderDashboard();
        } else {
            showCustomAlert(result.message || "Failed to save content", "error");
            console.error('Save failed:', result);
        }
    } catch (error) {
        console.error('Error saving content:', error);
        showCustomAlert('Failed to save content: ' + error.message, "error");
    }
});

function renderManageUsers() {
    const { role, search } = userFilter;
    const isArchived = role === 'archived';
    
    const sourceData = isArchived ? adminData.archivedUsers : adminData.users;

    console.log('Source data for users:', sourceData); // Debug log

    const filteredUsers = sourceData.filter(u => {
        const matchesRole = (role === 'all' || role === 'archived') ? true : u.role === role;
        const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.id.includes(search);
        return matchesRole && matchesSearch;
    });

    console.log('Filtered users:', filteredUsers); // Debug log

    const rows = filteredUsers.map(u => [
        u.id, 
        u.name,
        `<span class="px-2 py-1 rounded-full text-xs font-bold ${
            u.role === 'student' ? 'bg-blue-100 text-blue-800' :
            u.role === 'faculty' ? 'bg-green-100 text-green-800' :
            u.role === 'admin' ? 'bg-purple-100 text-purple-800' :
            u.role === 'programChair' ? 'bg-yellow-100 text-yellow-800' :
            u.role === 'dean' ? 'bg-red-100 text-red-800' :
            'bg-gray-100 text-gray-800'
        }">${u.role ? u.role.toUpperCase() : 'UNKNOWN'}</span>`,
        `<span class="px-2 py-1 rounded-full text-xs font-bold ${
            u.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }">${u.status || 'Unknown'}</span>`,
        isArchived 
            ? `<button class="text-green-600 hover:text-green-900 restore-user-btn" data-id="${u.id}">Restore</button>`
            : `<div class="flex space-x-2">
                 <button class="text-blue-600 hover:text-blue-900 edit-user-btn" data-id="${u.id}" title="Edit User">
                   <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                     <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path>
                   </svg>
                 </button>
                 <button class="text-red-600 hover:text-red-900 delete-user-btn" data-id="${u.id}" title="Archive User">
                   <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                     <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                   </svg>
                 </button>
               </div>`
    ]);

    const tabs = ['all', 'student', 'faculty', 'programChair', 'dean', 'admin', 'archived'].map(r => 
        `<button class="px-4 py-2 text-sm font-medium rounded-lg ${
            userFilter.role === r ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
        } capitalize user-role-tab" data-role="${r}">${r}</button>`
    ).join(' ');

    pageContent.innerHTML = `
        <div class="bg-white rounded-lg shadow-lg p-6">
            <div class="flex flex-col md:flex-row justify-between gap-4 mb-6">
                <div class="flex-1 relative">
                    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                        </svg>
                    </div>
                    <input type="text" id="user-search" class="pl-10 block w-full border border-gray-300 rounded-md p-2" placeholder="Search by ID or Name..." value="${userFilter.search}">
                </div>
                ${!isArchived ? `<button id="add-user-btn" class="bg-green-600 text-white px-4 py-2 rounded-md shadow hover:bg-green-700 flex items-center gap-2">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                    </svg>
                    Add User
                </button>` : ''}
            </div>
            <div class="flex space-x-2 mb-6 overflow-x-auto pb-2">${tabs}</div>
            ${rows.length > 0 ? renderTable(["ID", "Name", "Role", "Status", "Action"], rows) : '<p class="text-center text-gray-500 py-8">No users found.</p>'}
        </div>`;

    // Add event listeners
    if(!isArchived) {
        document.getElementById('add-user-btn').addEventListener('click', () => showUserModal(null));
    }
    
    document.getElementById('user-search').addEventListener('input', (e) => { 
        userFilter.search = e.target.value; 
        renderManageUsers(); 
    });
    
    pageContent.querySelectorAll('.user-role-tab').forEach(btn => {
        btn.addEventListener('click', (e) => { 
            userFilter.role = e.target.dataset.role; 
            renderManageUsers(); 
        });
    });
    
    if (isArchived) {
        pageContent.querySelectorAll('.restore-user-btn').forEach(btn => {
            btn.addEventListener('click', (e) => restoreUser(e.currentTarget.dataset.id));
        });
    } else {
        pageContent.querySelectorAll('.edit-user-btn').forEach(btn => {
            btn.addEventListener('click', (e) => showUserModal(e.currentTarget.dataset.id));
        });
        pageContent.querySelectorAll('.delete-user-btn').forEach(btn => {
            btn.addEventListener('click', (e) => deleteUser(e.currentTarget.dataset.id));
        });
    }
}


function renderAuditLogs() {
    const rows = adminData.logs.map(log => {
        // Safely extract values with fallbacks
        const timestamp = log.timestamp || 'N/A';
        const userName = log.user_name || log.user_id || 'System';
        const userId = log.user_id || 'N/A';
        const userRole = log.user_role || 'unknown';
        const action = log.action || 'No action recorded';
        
        // Format the role for display with proper fallback
        const roleDisplay = userRole !== 'unknown' ? 
            `<span class="px-2 py-1 rounded-full text-xs font-bold ${
                userRole === 'student' ? 'bg-blue-100 text-blue-800' :
                userRole === 'faculty' ? 'bg-green-100 text-green-800' :
                userRole === 'admin' ? 'bg-purple-100 text-purple-800' :
                userRole === 'programChair' ? 'bg-yellow-100 text-yellow-800' :
                userRole === 'dean' ? 'bg-red-100 text-red-800' :
                'bg-gray-100 text-gray-800'
            }">${userRole.charAt(0).toUpperCase() + userRole.slice(1)}</span>` : 
            '<span class="text-gray-400 text-xs">Unknown</span>';
        
        return [
            timestamp, 
            userName,
            userId,
            roleDisplay, 
            action
        ];
    });
    
    pageContent.innerHTML = `
        <div class="bg-white rounded-lg shadow-lg p-6">
            <h3 class="text-lg font-bold text-gray-800 mb-6">System Audit Logs</h3>
            ${renderTable(["Timestamp", "User Name", "User ID", "Role", "Action"], rows)}
        </div>`;
}

async function renderMessages() {
    const container = document.getElementById('messages-container');
    
    try {
        console.log('Fetching messages for admin:', currentUser.id, 'folder:', currentMessageFolder);
        
        const response = await fetch(`get_messages.php?user_id=${currentUser.id}&folder=${currentMessageFolder}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Messages API response:', data);

        if (!data.success) {
            throw new Error(data.message || 'Failed to load messages');
        }

        const messages = data.messages || [];
        console.log('Loaded messages:', messages);
        
        if (openedMessage) {
            // View single message
            const m = messages.find(msg => msg.id === openedMessage);
            if (!m) { 
                openedMessage = null; 
                renderMessages(); 
                return; 
            }
            
            // Mark as read if unread
            if (m.unread && currentMessageFolder === 'inbox') {
                await markMessageAsRead(extractMessageId(m.id));
                m.unread = false;
                updateMessageBadge();
            }
            
            container.innerHTML = `
                <div class="flex-1 flex flex-col h-full bg-white">
                    <div class="border-b p-4 flex justify-between items-center bg-gray-50">
                        <button id="back-msg" class="text-blue-600 font-medium hover:underline flex items-center">
                            <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
                            </svg>
                            Back
                        </button>
                        <div class="space-x-2 flex">
                            <button class="text-gray-600 hover:text-blue-600 p-2 rounded-full hover:bg-blue-100 transition" title="Reply" id="reply-msg">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"></path>
                                </svg>
                            </button>
                            <button class="text-gray-600 hover:text-yellow-600 p-2 rounded-full hover:bg-yellow-100 transition" title="Archive" id="archive-msg">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"></path>
                                </svg>
                            </button>
                            <button class="text-gray-600 hover:text-red-600 p-2 rounded-full hover:bg-red-100 transition" title="Delete" id="delete-msg">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                                </svg>
                            </button>
                        </div>
                    </div>
                    <div class="p-8 flex-1 overflow-y-auto">
                        <h2 class="text-2xl font-bold text-gray-800 mb-2">${m.subject || 'No Subject'}</h2>
                        <div class="flex justify-between text-sm text-gray-500 mb-6 border-b pb-4">
                            <span>${currentMessageFolder === 'sent' ? 'To: ' + (m.to || 'Unknown') : 'From: ' + (m.from || 'Unknown')}</span>
                            <span>${m.date || 'Unknown date'}</span>
                        </div>
                        <div class="text-gray-700 leading-relaxed whitespace-pre-wrap">${m.body || 'No content'}</div>
                    </div>
                </div>`;
            
            document.getElementById('back-msg').addEventListener('click', () => { 
                openedMessage = null; 
                renderMessages(); 
            });
            
            document.getElementById('reply-msg').addEventListener('click', () => { 
                const toEmail = extractEmailFromContact(currentMessageFolder === 'sent' ? m.to : m.from);
                document.getElementById('msg-to').value = toEmail;
                document.getElementById('msg-subject').value = "RE: " + (m.subject || '');
                document.getElementById('msg-body').value = `\n\n--- Original Message ---\n${m.body || ''}`;
                document.getElementById('message-compose-modal').classList.remove('hidden');
            });
            
            document.getElementById('archive-msg').addEventListener('click', async () => { 
                try {
                    const response = await fetch('manage_messages.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ 
                            message_id: extractMessageId(m.id), 
                            action: 'archive'
                        })
                    });
                    const result = await response.json();
                    if (result.success) {
                        showCustomAlert("Message archived.", "success");
                        openedMessage = null;
                        renderMessages();
                        updateMessageBadge();
                    } else {
                        showCustomAlert(result.message, 'error');
                    }
                } catch (error) {
                    console.error('Error archiving message:', error);
                    showCustomAlert('Error archiving message', 'error');
                }
            });
            
            document.getElementById('delete-msg').addEventListener('click', async () => { 
                try {
                    const response = await fetch('manage_messages.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ 
                            message_id: extractMessageId(m.id), 
                            action: 'delete'
                        })
                    });
                    const result = await response.json();
                    if (result.success) {
                        showCustomAlert("Message deleted.", "success");
                        openedMessage = null;
                        renderMessages();
                        updateMessageBadge();
                    } else {
                        showCustomAlert(result.message, 'error');
                    }
                } catch (error) {
                    console.error('Error deleting message:', error);
                    showCustomAlert('Error deleting message', 'error');
                }
            });
            
            return;
        }

        // Message list view
        const list = messages.map(m => `
            <li class="border-b hover:bg-blue-50 p-4 cursor-pointer open-msg transition duration-150 ease-in-out ${m.unread && currentMessageFolder === 'inbox' ? 'bg-blue-50/40 border-l-4 border-l-blue-500' : ''}" data-id="${m.id}">
                <div class="flex justify-between items-center mb-1">
                    <span class="font-semibold text-sm ${m.unread && currentMessageFolder === 'inbox' ? 'text-blue-900' : 'text-gray-700'}">
                        ${currentMessageFolder === 'sent' ? 'To: ' + (m.to || 'Unknown') : 'From: ' + (m.from || 'Unknown')}
                    </span>
                    <span class="text-xs text-gray-400">${m.date || ''}</span>
                </div>
                <div class="text-sm font-medium ${m.unread && currentMessageFolder === 'inbox' ? 'text-gray-900' : 'text-gray-600'}">
                    ${m.subject || 'No Subject'}
                </div>
                <p class="text-xs text-gray-400 mt-1 truncate">${m.body || 'No content'}</p>
                ${m.unread && currentMessageFolder === 'inbox' ? 
                    '<div class="flex items-center mt-2"><span class="inline-block w-2 h-2 bg-blue-500 rounded-full mr-2"></span><span class="text-xs text-blue-600 font-medium">Unread</span></div>' 
                    : ''}
            </li>
        `).join('');
        
        container.innerHTML = `
            <div class="w-1/4 bg-gray-50 border-r border-gray-200 p-4 flex flex-col h-full">
                <button id="compose-btn" class="w-full bg-blue-600 text-white py-2 rounded-md shadow-sm hover:bg-blue-700 font-medium mb-6 transition">
                    Compose
                </button>
                <nav class="space-y-1 flex-1">
                    <button class="nav-folder w-full text-left px-3 py-2 rounded-md text-sm font-medium ${currentMessageFolder === 'inbox' ? 'bg-blue-100 text-blue-800' : 'text-gray-600 hover:bg-gray-200'}" data-folder="inbox">
                        Inbox ${getUnreadCount(messages, 'inbox')}
                    </button>
                    <button class="nav-folder w-full text-left px-3 py-2 rounded-md text-sm font-medium ${currentMessageFolder === 'sent' ? 'bg-blue-100 text-blue-800' : 'text-gray-600 hover:bg-gray-200'}" data-folder="sent">
                        Sent
                    </button>
                    <button class="nav-folder w-full text-left px-3 py-2 rounded-md text-sm font-medium ${currentMessageFolder === 'archive' ? 'bg-blue-100 text-blue-800' : 'text-gray-600 hover:bg-gray-200'}" data-folder="archive">
                        Archive
                    </button>
                </nav>
            </div>
            <div class="w-3/4 overflow-y-auto h-full">
                <ul class="divide-y divide-gray-200">
                    ${list || '<li class="p-10 text-center text-gray-500">Folder is empty.</li>'}
                </ul>
            </div>`;
        
        document.getElementById('compose-btn').addEventListener('click', () => 
            document.getElementById('message-compose-modal').classList.remove('hidden')
        );
        
        container.querySelectorAll('.nav-folder').forEach(btn => 
            btn.addEventListener('click', (e) => { 
                currentMessageFolder = e.target.dataset.folder; 
                openedMessage = null;
                renderMessages(); 
            })
        );
        
        container.querySelectorAll('.open-msg').forEach(b => 
            b.addEventListener('click', async (e) => { 
                const messageId = e.currentTarget.dataset.id;
                openedMessage = messageId;
                
                // Mark as read if it's in inbox and unread
                const message = messages.find(m => m.id === messageId);
                if (currentMessageFolder === 'inbox' && message && message.unread) {
                    await markMessageAsRead(extractMessageId(messageId));
                    message.unread = false;
                    updateMessageBadge();
                }
                
                renderMessages(); 
            })
        );

    } catch (error) {
        console.error('Error loading messages:', error);
        container.innerHTML = `
            <div class="w-full p-8 text-center text-gray-500">
                <div class="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
                    <svg class="w-12 h-12 text-red-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
                    </svg>
                    <h3 class="text-lg font-medium text-red-800 mb-2">Error Loading Messages</h3>
                    <p class="text-red-600 mb-4">${error.message}</p>
                    <button class="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700" onclick="renderMessages()">
                        Try Again
                    </button>
                </div>
            </div>
        `;
    }
}

// Add helper functions to admin.js
function extractMessageId(messageId) {
    return messageId.replace('DB-', '');
}

function extractEmailFromContact(contact) {
    const emailMatch = contact.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/gi);
    return emailMatch ? emailMatch[0] : '';
}

function getUnreadCount(messages, folder) {
    if (folder !== 'inbox') return '';
    const unread = messages.filter(m => m.unread).length;
    return unread > 0 ? `(${unread})` : '';
}

async function markMessageAsRead(messageId) {
    try {
        const response = await fetch('mark_message_read.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ message_id: messageId })
        });
        
        await response.json();
    } catch (error) {
        console.error('Error marking message as read:', error);
    }
}

async function archiveMessage(messageId) {
    try {
        const response = await fetch('manage_messages.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ action: 'archive', message_id: messageId })
        });
        
        const data = await response.json();
        if (data.success) {
            showCustomAlert("Message archived.", "success");
        }
    } catch (error) {
        console.error('Error archiving message:', error);
        showCustomAlert('Failed to archive message', 'error');
    }
}

async function deleteMessage(messageId) {
    try {
        const response = await fetch('manage_messages.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ action: 'delete', message_id: messageId })
        });
        
        const data = await response.json();
        if (data.success) {
            showCustomAlert("Message deleted.", "success");
        }
    } catch (error) {
        console.error('Error deleting message:', error);
        showCustomAlert('Failed to delete message', 'error');
    }
}

function renderProfile(isEditing = false) {
    const user = currentUser;
    const fields = [
        { label: "Full Name", value: user.name, id: "p-name", type: "text" },
        { label: "Admin ID", value: user.id, id: "p-id", type: "text", readonly: true },
        { label: "Email", value: user.email, id: "p-email", type: "email" },
        { label: "Role", value: user.title || "System Administrator", id: "p-role", type: "text" }
    ];

    const renderedFields = fields.map(field => {
        if (isEditing && !field.readonly) {
            return `
            <div class="sm:col-span-1">
                <label for="${field.id}" class="block text-sm font-medium text-gray-700">${field.label}</label>
                <input type="${field.type}" id="${field.id}" value="${field.value}" class="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2 border focus:ring-blue-500 focus:border-blue-500">
            </div>`;
        } else {
            return `
            <div class="sm:col-span-1">
                <dt class="text-sm font-medium text-gray-500">${field.label}</dt>
                <dd class="mt-1 text-sm text-gray-900 font-medium">${field.value}</dd>
            </div>`;
        }
    }).join('');
    
    const imageSection = isEditing ? 
    `<div class="relative group cursor-pointer" onclick="document.getElementById('p-avatar-upload').click()"><img id="p-avatar-preview" src="${user.avatar}" class="h-24 w-24 rounded-full border-4 border-white object-cover shadow-sm"><div class="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition"><span class="text-white text-xs font-bold">Change</span></div><input type="file" id="p-avatar-upload" class="hidden" accept="image/*"></div>` :
    `<img src="${user.avatar}" class="h-24 w-24 rounded-full border-4 border-white object-cover shadow-sm">`;

    const actionButtons = isEditing 
        ? `<div class="flex justify-end space-x-3"><button id="cancel-profile-btn" class="bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 font-medium">Cancel</button><button id="save-profile-btn" class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 font-medium shadow-sm">Save Changes</button></div>`
        : `<div class="flex justify-end"><button id="edit-profile-btn" class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 font-medium shadow-sm flex items-center">${ICONS.Edit} <span class="ml-2">Edit Profile</span></button></div>`;

    pageContent.innerHTML = `
        <div class="bg-white rounded-lg shadow-lg overflow-hidden">
            <div class="bg-gradient-to-r from-gray-800 to-gray-900 p-6 flex flex-col sm:flex-row items-center">
                <div class="mr-6">${imageSection}</div>
                <div class="text-white text-center sm:text-left">
                    <h2 class="text-2xl font-bold">${user.name}</h2>
                    <p class="text-gray-300">${user.email}</p>
                    <p class="text-sm font-medium bg-gray-700 inline-block px-3 py-1 rounded-full mt-2">${user.role.toUpperCase()}</p>
                </div>
            </div>
            <div class="p-6">
                <dl class="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 mb-6">${renderedFields}</dl>
                <div class="border-t pt-6">${actionButtons}</div>
            </div>
        </div>
    `;

    if (isEditing) {
        document.getElementById('p-avatar-upload').addEventListener('change', function() {
            const file = this.files[0];
            if(file) { 
                const reader = new FileReader(); 
                reader.onload = function(e) { 
                    document.getElementById('p-avatar-preview').src = e.target.result; 
                    document.getElementById('p-avatar-preview').dataset.newImage = e.target.result; 
                }; 
                reader.readAsDataURL(file); 
            }
        });
        document.getElementById('save-profile-btn').addEventListener('click', () => {
            // In real implementation, send to backend
            showCustomAlert("Profile update feature coming soon", "success");
            renderProfile(false);
        });
        document.getElementById('cancel-profile-btn').addEventListener('click', () => renderProfile(false));
    } else {
        document.getElementById('edit-profile-btn').addEventListener('click', () => renderProfile(true));
    }
}

function renderAllNotifications() {
    const list = adminData.notifications.map(n => `
        <li class="p-4 bg-white border-b hover:bg-gray-50 flex justify-between items-center">
            <div><p class="text-sm text-gray-800 font-medium">${n.text}</p><span class="text-xs text-gray-400 mt-1 block">${n.time || getTimeAgo(n.created_at)}</span></div>
            ${!n.read ? `<button class="text-xs text-blue-600 font-bold hover:underline mark-read-btn" data-id="${n.id}">Mark read</button>` : '<span class="text-xs text-green-500">Read</span>'}
        </li>`).join('');
    
    pageContent.innerHTML = `<div class="bg-white rounded-lg shadow-lg p-6"><h3 class="text-xl font-bold mb-4 text-gray-800">All Notifications</h3><ul class="divide-y divide-gray-100 border rounded-lg overflow-hidden">${list}</ul></div>`;
    
    document.querySelectorAll('.mark-read-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const id = e.currentTarget.dataset.id;
            await markNotificationAsRead(id);
            renderAllNotifications();
        });
    });
}

// =======================
// HELPER FUNCTIONS
// =======================

function renderTable(headers, rows, headerBg = "bg-gray-50") {
    if (rows.length === 0) return `<p class="text-center text-gray-500 py-4">No data found.</p>`;
    const head = headers.map(h => `<th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">${h}</th>`).join('');
    const body = rows.map((row, i) => {
        const cells = row.map(cell => `<td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${cell}</td>`).join('');
        return `<tr class="${i % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-gray-100">${cells}</tr>`;
    }).join('');
    return `<div class="flex flex-col"><div class="-my-2 sm:-mx-6 lg:-mx-8"><div class="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8"><div class="shadow-lg overflow-hidden border-b border-gray-200 sm:rounded-lg"><table class="min-w-full divide-y divide-gray-200"><thead class="${headerBg}"><tr>${head}</tr></thead><tbody>${body}</tbody></table></div></div></div></div>`;
}

function showCustomAlert(message, type = 'error') {
    const alertBox = document.getElementById('custom-alert');
    const alertMessage = document.getElementById('custom-alert-message');
    const title = alertBox.querySelector('strong');
    alertMessage.textContent = message;
    alertBox.classList.remove('bg-red-100', 'border-red-400', 'text-red-700', 'bg-green-100', 'border-green-400', 'text-green-700');
    if (type === 'success') {
        title.textContent = 'Success!'; alertBox.classList.add('bg-green-100', 'border-green-400', 'text-green-700');
    } else {
        title.textContent = 'Access Denied!'; alertBox.classList.add('bg-red-100', 'border-red-400', 'text-red-700');
    }
    alertBox.classList.remove('hidden', 'opacity-0', '-translate-y-5');
    alertBox.classList.add('opacity-100', 'translate-y-0');
    setTimeout(() => {
        alertBox.classList.remove('opacity-100', 'translate-y-0');
        alertBox.classList.add('opacity-0', '-translate-y-5');
        setTimeout(() => { alertBox.classList.add('hidden'); }, 300);
    }, 3000);
}

// =======================
// REAL DATABASE ACTIONS
// =======================

async function checkDatabaseState() {
    try {
        const response = await fetch('get_campus_news.php?t=' + new Date().getTime());
        const data = await response.json();
        
        if (data.success) {
            console.log('=== DATABASE STATE CHECK ===');
            console.log('Total news items:', data.news.length);
            console.log('Active items:', data.news.filter(n => n.is_active).map(n => ({id: n.id, title: n.title, is_active: n.is_active})));
            console.log('Archived items:', data.news.filter(n => !n.is_active).map(n => ({id: n.id, title: n.title, is_active: n.is_active})));
            console.log('=== END DATABASE CHECK ===');
            
            return data.news;
        } else {
            console.error('Failed to check database state:', data.message);
            return null;
        }
    } catch (error) {
        console.error('Error checking database state:', error);
        return null;
    }
}

// Test function to verify the entire archive flow
async function testArchiveFlow() {
    console.log('=== TESTING ARCHIVE FLOW ===');
    
    // 1. Check current state
    const currentData = await checkDatabaseState();
    if (!currentData) return;
    
    // 2. Find an active item to archive
    const activeItem = currentData.find(n => n.is_active);
    if (!activeItem) {
        console.log('No active items found to test archive');
        return;
    }
    
    console.log('Testing archive on item:', activeItem);
    
    // 3. Try to archive it
    try {
        const response = await fetch('admin_api.php?action=archive_news', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ id: parseInt(activeItem.id) })
        });
        
        const result = await response.json();
        console.log('Archive API result:', result);
        
        // 4. Check database state after archive
        setTimeout(async () => {
            console.log('Checking database state after archive...');
            await checkDatabaseState();
            
            // 5. Refresh the dashboard
            await fetchAdminData();
            renderDashboard();
        }, 1000);
        
    } catch (error) {
        console.error('Archive test error:', error);
    }
}

// User Actions
function showUserModal(id) {
    const modal = document.getElementById('user-modal');
    const form = document.getElementById('user-form');
    form.reset();
    document.getElementById('user-edit-id').value = '';
    document.getElementById('u-id').readOnly = false;
    document.getElementById('user-modal-title').textContent = 'Add User';

    if (id) {
        const u = adminData.users.find(x => x.id === id);
        if (u) {
            document.getElementById('user-modal-title').textContent = 'Edit User';
            document.getElementById('user-edit-id').value = id;
            document.getElementById('u-id').value = id;
            document.getElementById('u-id').readOnly = true;
            document.getElementById('u-name').value = u.name;
            document.getElementById('u-email').value = u.email || '';
            document.getElementById('u-role').value = u.role;
            document.getElementById('u-status').value = u.status;
            // Set additional fields if they exist in the form
            if (document.getElementById('u-course')) document.getElementById('u-course').value = u.course || '';
            if (document.getElementById('u-year')) document.getElementById('u-year').value = u.year || '';
            if (document.getElementById('u-department')) document.getElementById('u-department').value = u.department || '';
            if (document.getElementById('u-title')) document.getElementById('u-title').value = u.title || '';
            if (document.getElementById('u-college')) document.getElementById('u-college').value = u.college || '';
        }
    }
    modal.classList.remove('hidden');
}

// Modal event listeners
document.getElementById('close-user-modal').addEventListener('click', () => document.getElementById('user-modal').classList.add('hidden'));
document.getElementById('close-compose-modal').addEventListener('click', () => document.getElementById('message-compose-modal').classList.add('hidden'));
document.getElementById('close-messages-modal').addEventListener('click', () => document.getElementById('messages-modal').classList.add('hidden'));

// Content Modal Event Listeners
document.getElementById('close-content-modal').addEventListener('click', () => document.getElementById('content-modal').classList.add('hidden'));
document.getElementById('cancel-content-btn').addEventListener('click', () => document.getElementById('content-modal').classList.add('hidden'));

// Form submissions with real API calls
document.getElementById('user-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const userData = {
        id: document.getElementById('u-id').value,
        name: document.getElementById('u-name').value,
        email: document.getElementById('u-email').value,
        role: document.getElementById('u-role').value,
        password: document.getElementById('u-pass').value || '000',
        course: document.getElementById('u-course')?.value || null,
        year: document.getElementById('u-year')?.value || null,
        department: document.getElementById('u-department')?.value || null,
        title: document.getElementById('u-title')?.value || null,
        college: document.getElementById('u-college')?.value || null
    };

    const editId = document.getElementById('user-edit-id').value;
    const action = editId ? 'update_user' : 'add_user';
    
    if (editId) {
        userData.id = editId; // Use original ID for updates
    }

    try {
        const response = await fetch(`admin_api.php?action=${action}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData)
        });

        const result = await response.json();
        
        if (result.success) {
            showCustomAlert(result.message, "success");
            document.getElementById('user-modal').classList.add('hidden');
            await fetchAdminData();
            renderManageUsers();
        } else {
            showCustomAlert(result.message, "error");
        }
    } catch (error) {
        console.error('Error saving user:', error);
        showCustomAlert('Failed to save user: ' + error.message, "error");
    }
});


// In the event listeners section of admin.js, ensure this exists:
document.getElementById('compose-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        to_email: document.getElementById('msg-to').value,
        subject: document.getElementById('msg-subject').value,
        body: document.getElementById('msg-body').value
    };

    try {
        const response = await fetch('send_message.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        const result = await response.json();
        
        if (result.success) {
            showCustomAlert("Message sent successfully!", "success");
            document.getElementById('message-compose-modal').classList.add('hidden');
            e.target.reset();
            // Refresh messages to show the sent message
            await renderMessages();
            updateMessageBadge();
        } else {
            showCustomAlert(result.message, 'error');
        }
    } catch (error) {
        console.error('Error sending message:', error);
        showCustomAlert('Error sending message: ' + error.message, 'error');
    }
});

// Real action functions
async function deleteUser(id) {
    if(confirm("Are you sure you want to archive this user?")) {
        try {
            const response = await fetch('admin_api.php?action=delete_user', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ id: id })
            });

            const result = await response.json();
            
            if (result.success) {
                showCustomAlert(result.message, "success");
                await fetchAdminData();
                renderManageUsers();
            } else {
                showCustomAlert(result.message, "error");
            }
        } catch (error) {
            console.error('Error deleting user:', error);
            showCustomAlert('Failed to delete user: ' + error.message, "error");
        }
    }
}

async function restoreUser(id) {
    if(confirm("Restore user from archive?")) {
        try {
            const response = await fetch('admin_api.php?action=restore_user', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ id: id })
            });

            const result = await response.json();
            
            if (result.success) {
                showCustomAlert(result.message, "success");
                await fetchAdminData();
                renderManageUsers();
            } else {
                showCustomAlert(result.message, "error");
            }
        } catch (error) {
            console.error('Error restoring user:', error);
            showCustomAlert('Failed to restore user: ' + error.message, "error");
        }
    }
}
