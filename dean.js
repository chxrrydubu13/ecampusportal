// --- STATE ---
let currentMessageFolder = 'inbox';
let openedMessage = null;
let isProfileOpen = false;
let isNotificationOpen = false;
let currentSubmissionId = null;

// Add this debug function to help diagnose the issue
function debugNotifications() {
    console.log('=== DEBUG NOTIFICATIONS ===');
    console.log('Notification badge element:', document.getElementById('notification-badge'));
    console.log('Notification badge content:', document.getElementById('notification-badge')?.textContent);
    console.log('Notification badge hidden class:', document.getElementById('notification-badge')?.classList.contains('hidden'));
    
    const notifs = deanData.notifications || [];
    const unread = notifs.filter(n => !n.read && !n.is_read).length;
    console.log('Total notifications:', notifs.length);
    console.log('Unread notifications:', unread);
    console.log('All notifications:', notifs);
    console.log('=== END DEBUG ===');
}

// Enhanced updateNotifications function with better debugging
async function updateNotifications() {
    try {
        console.log('🔄 Updating notifications...');
        
        // Fetch fresh notifications from the server
        const response = await fetch(`get_notifications.php?user_id=${currentUser.id}`);
        const data = await response.json();
        
        let notifs = [];
        if (data.success) {
            notifs = data.notifications;
            // Also update deanData for consistency
            deanData.notifications = notifs;
            console.log('✅ Fetched notifications from API:', notifs.length);
        } else {
            // Fallback to deanData if API fails
            notifs = deanData.notifications || [];
            console.log('⚠️ Using fallback notifications from deanData:', notifs.length);
        }
        
        // Calculate unread count - handle both 'read' and 'is_read' properties
        const unread = notifs.filter(n => !n.read && !n.is_read).length;
        
        console.log('📊 Notification stats - Total:', notifs.length, 'Unread:', unread);
        
        // Update notification badge
        const badge = document.getElementById('notification-badge');
        if (badge) {
            badge.textContent = unread;
            if (unread === 0) {
                badge.classList.add('hidden');
                console.log('🔴 Hiding badge (0 unread)');
            } else {
                badge.classList.remove('hidden');
                console.log('🟢 Showing badge with', unread, 'notifications');
            }
        } else {
            console.log('❌ Notification badge element not found!');
        }
        
        // Update notification count text
        const countText = document.getElementById('notification-count-text');
        if (countText) {
            countText.textContent = unread > 0 ? `${unread} unread` : "no unread";
            console.log('📝 Count text updated:', countText.textContent);
        }
        
        // Update notification dropdown list
        const notificationList = document.getElementById('notification-list');
        if (notificationList) {
            const unreadNotifications = notifs.filter(n => !n.read && !n.is_read).slice(0, 5);
            
            notificationList.innerHTML = unreadNotifications.map(n => `
                <div class="p-4 hover:bg-gray-50 border-b border-gray-100 transition cursor-pointer notification-item">
                    <div class="flex justify-between items-start">
                        <div class="flex-1">
                            <p class="text-sm text-gray-800 font-medium">${n.text}</p>
                            <span class="text-xs text-gray-500 block mt-1">${formatTimeAgo(n.created_at)}</span>
                        </div>
                        <button class="text-xs text-blue-600 font-bold hover:underline mark-read-btn ml-2" data-id="${n.id}">
                            Mark read
                        </button>
                    </div>
                </div>
            `).join('') || '<p class="p-4 text-sm text-gray-500 text-center">No unread notifications.</p>';
            
            console.log('📋 Updated notification list with', unreadNotifications.length, 'items');
            
            // Add event listeners for mark read buttons
            notificationList.querySelectorAll('.mark-read-btn').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    const id = e.currentTarget.dataset.id;
                    console.log('🎯 Marking notification as read:', id);
                    
                    const success = await markNotificationAsRead(id);
                    if (success) {
                        console.log('✅ Notification marked as read, refreshing...');
                        await updateNotifications(); // Refresh notifications
                    }
                });
            });
        }
        
        // Debug output
        debugNotifications();
        
    } catch (error) {
        console.error('❌ Error updating notifications:', error);
        // Fallback: try to use deanData
        const notifs = deanData.notifications || [];
        const unread = notifs.filter(n => !n.read && !n.is_read).length;
        
        const badge = document.getElementById('notification-badge');
        if (badge) {
            badge.textContent = unread;
            badge.classList.toggle('hidden', unread === 0);
            console.log('🔄 Fallback badge update - Unread:', unread);
        }
    }
}

// Enhanced markNotificationAsRead function
async function markNotificationAsRead(notificationId) {
    try {
        console.log('📨 Marking notification as read:', notificationId);
        
        const response = await fetch('mark_notification_read.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ notification_id: parseInt(notificationId) })
        });
        
        const data = await response.json();
        console.log('📨 Mark read response:', data);
        
        if (data.success) {
            console.log('✅ Notification marked as read successfully');
            showCustomAlert('Notification marked as read', 'success');
            return true;
        } else {
            console.error('❌ Failed to mark notification as read:', data.message);
            showCustomAlert('Failed to mark notification as read: ' + data.message, 'error');
            return false;
        }
    } catch (error) {
        console.error('❌ Error marking notification as read:', error);
        showCustomAlert('Error marking notification as read', 'error');
        return false;
    }
}

// Real data from database
let deanData = {
    submissions: [],
    approvalHistory: [],
    notifications: [],
    stats: { pending: 0, approved: 0, revision: 0 }
};

// UI Elements
const pageContent = document.getElementById('page-content');
const pageTitle = document.getElementById('page-title');
const navLinks = document.getElementById('nav-links');
const mobileNavLinks = document.getElementById('mobile-nav-links');

// Init - Make this async
async function init() {
    await fetchDeanData();
    updateUserInfo();
    renderNavLinks();
    await updateNotifications(); // Make this async
    await updateMessageBadge();
    renderDashboard();
}

// Call init instead of the separate functions
init();

// --- GLOBAL LISTENER ---
document.addEventListener('click', async (e) => {
    // Message Icon
    if (e.target.closest('#messages-button') || e.target.closest('#mobile-msg-link')) {
        document.getElementById('messages-modal').classList.remove('hidden');
        renderMessages(); return;
    }

    if (e.target.closest('#user-menu-button')) {
        isProfileOpen = !isProfileOpen; 
        document.getElementById('profile-dropdown').classList.toggle('hidden', !isProfileOpen);
        document.getElementById('notification-dropdown').classList.add('hidden'); 
        isNotificationOpen = false; return;
    }
    if (e.target.closest('#notification-button')) {
        isNotificationOpen = !isNotificationOpen; 
        document.getElementById('notification-dropdown').classList.toggle('hidden', !isNotificationOpen);
        document.getElementById('profile-dropdown').classList.add('hidden'); 
        isProfileOpen = false; return;
    }
    if (e.target.closest('#mobile-menu-button')) {
        document.getElementById('mobile-menu').classList.toggle('hidden'); return;
    }

    const target = e.target.closest('[data-page]');
    if (target) {
        e.preventDefault();
        const page = target.dataset.page;
        pageTitle.textContent = page;
        openedMessage = null;

        document.querySelectorAll('[data-page]').forEach(l => l.classList.remove('text-white', 'bg-orange-900'));
        document.querySelectorAll(`[data-page="${page}"]`).forEach(l => l.classList.add('text-white', 'bg-orange-900'));

        if (page === 'Dashboard') await renderDashboard();
        else if (page === 'Submissions') await renderSubmissions();
        else if (page === 'Approval Logs') renderApprovalLogs();
        else if (page === 'Profile') renderProfile(false);
        else if (page === 'All Notifications') renderAllNotifications();

        document.getElementById('mobile-menu').classList.add('hidden');
    }
    if (!e.target.closest('#user-menu-button') && !e.target.closest('#profile-dropdown')) { 
        document.getElementById('profile-dropdown').classList.add('hidden'); 
        isProfileOpen = false; 
    }
    if (!e.target.closest('#notification-button') && !e.target.closest('#notification-dropdown')) { 
        document.getElementById('notification-dropdown').classList.add('hidden'); 
        isNotificationOpen = false; 
    }
});

// Fetch dean data from backend
async function fetchDeanData() {
    try {
        const response = await fetch('dean_api.php?action=get_data');
        const data = await response.json();
        if (data.success) {
            deanData = data.data;
            console.log('Fetched real dean data:', deanData);
        } else {
            throw new Error(data.message || 'Failed to fetch data');
        }
    } catch (error) {
        console.error('Error fetching dean data:', error);
        showCustomAlert('Failed to load data: ' + error.message, 'error');
        // Ensure deanData has the proper structure even on error
        deanData = {
            submissions: [],
            approvalHistory: [],
            notifications: [],
            stats: { pending: 0, approved: 0, revision: 0 }
        };
    }
}

function updateUserInfo() {
    document.getElementById('user-avatar').src = currentUser.avatar;
    document.getElementById('mobile-user-avatar').src = currentUser.avatar;
    document.getElementById('mobile-user-name').textContent = currentUser.name;
}

function renderNavLinks() {
    const links = ["Dashboard", "Submissions", "Approval Logs"];
    const html = links.map(link => `<a href="#" class="nav-link text-orange-100 hover:bg-orange-800 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors" data-page="${link}">${link}</a>`).join('');
    navLinks.innerHTML = html;
    mobileNavLinks.innerHTML = html.replace('nav-link', 'block text-base');
    document.querySelector(`[data-page="Dashboard"]`)?.classList.add('bg-orange-900', 'text-white');
}

// FIXED: Update notifications with proper badge count
async function updateNotifications() {
    try {
        // Fetch fresh notifications from the server
        const response = await fetch(`get_notifications.php?user_id=${currentUser.id}`);
        const data = await response.json();
        
        let notifs = [];
        if (data.success) {
            notifs = data.notifications;
            // Also update deanData for consistency
            deanData.notifications = notifs;
        } else {
            // Fallback to deanData if API fails
            notifs = deanData.notifications || [];
        }
        
        // Calculate unread count - handle both 'read' and 'is_read' properties
        const unread = notifs.filter(n => !n.read && !n.is_read).length;
        
        console.log('Notifications:', notifs);
        console.log('Unread count:', unread);
        
        // Update notification badge
        const badge = document.getElementById('notification-badge');
        if (badge) {
            badge.textContent = unread;
            badge.classList.toggle('hidden', unread === 0);
        }
        
        // Update notification count text
        const countText = document.getElementById('notification-count-text');
        if (countText) {
            countText.textContent = unread > 0 ? `${unread} unread` : "no unread";
        }
        
        // Update notification dropdown list
        const notificationList = document.getElementById('notification-list');
        if (notificationList) {
            const unreadNotifications = notifs.filter(n => !n.read && !n.is_read).slice(0, 5);
            
            notificationList.innerHTML = unreadNotifications.map(n => `
                <div class="p-4 hover:bg-gray-50 border-b border-gray-100 transition cursor-pointer notification-item">
                    <div class="flex justify-between items-center">
                        <p class="text-sm text-gray-800 font-medium">${n.text}</p>
                        <button class="text-xs text-blue-600 font-bold hover:underline mark-read-btn" data-id="${n.id}">
                            Mark read
                        </button>
                    </div>
                    <span class="text-xs text-gray-500 block mt-1">${formatTimeAgo(n.created_at)}</span>
                </div>
            `).join('') || '<p class="p-4 text-sm text-gray-500 text-center">No unread notifications.</p>';
            
            // Add event listeners for mark read buttons
            notificationList.querySelectorAll('.mark-read-btn').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    const id = e.currentTarget.dataset.id;
                    console.log('Marking notification as read:', id);
                    
                    const success = await markNotificationAsRead(id);
                    if (success) {
                        await updateNotifications(); // Refresh notifications
                    }
                });
            });
        }
    } catch (error) {
        console.error('Error updating notifications:', error);
        // Fallback: try to use deanData
        const notifs = deanData.notifications || [];
        const unread = notifs.filter(n => !n.read && !n.is_read).length;
        
        const badge = document.getElementById('notification-badge');
        if (badge) {
            badge.textContent = unread;
            badge.classList.toggle('hidden', unread === 0);
        }
    }
}

// NEW: Add markNotificationAsRead function
async function markNotificationAsRead(notificationId) {
    try {
        console.log('Marking notification as read:', notificationId);
        
        const response = await fetch('mark_notification_read.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ notification_id: parseInt(notificationId) })
        });
        
        const data = await response.json();
        console.log('Mark read response:', data);
        
        if (data.success) {
            console.log('Notification marked as read successfully');
            return true;
        } else {
            console.error('Failed to mark notification as read:', data.message);
            showCustomAlert('Failed to mark notification as read: ' + data.message, 'error');
            return false;
        }
    } catch (error) {
        console.error('Error marking notification as read:', error);
        showCustomAlert('Error marking notification as read', 'error');
        return false;
    }
}

// Update message badge with real data - Enhanced design
async function updateMessageBadge() {
    try {
        const response = await fetch(`get_messages.php?user_id=${currentUser.id}&folder=inbox`);
        const data = await response.json();
        if (data.success) {
            const unread = data.messages.filter(m => m.unread).length;
            const badge = document.getElementById('msg-badge');
            if(badge) {
                badge.textContent = unread;
                badge.classList.toggle('hidden', unread === 0);
            }
        }
    } catch (error) {
        console.error('Error fetching messages for badge:', error);
        // Hide badge on error
        const badge = document.getElementById('msg-badge');
        if(badge) {
            badge.classList.add('hidden');
        }
    }
}

// =======================
// PAGE RENDERERS
// =======================

async function renderDashboard() {
    // If data hasn't loaded yet, show loading state
    if (!deanData.submissions) {
        pageContent.innerHTML = `
            <div class="flex justify-center items-center h-64">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
                <span class="ml-3 text-gray-600">Loading dashboard data...</span>
            </div>
        `;
        return;
    }
    
    const { pending, approved, revision } = deanData.stats;
    
    const stats = `
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div class="bg-white p-6 rounded-lg shadow-lg border-l-4 border-yellow-500">
            <div class="flex justify-between items-center">
                <div>
                    <p class="text-gray-500 text-sm font-bold uppercase">Pending Approvals</p>
                    <h3 class="text-4xl font-bold text-gray-800">${pending}</h3>
                </div>
                <div class="bg-yellow-100 p-3 rounded-full text-yellow-600">
                    <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                </div>
            </div>
        </div>
        <div class="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-500">
            <div class="flex justify-between items-center">
                <div>
                    <p class="text-gray-500 text-sm font-bold uppercase">Approved</p>
                    <h3 class="text-4xl font-bold text-gray-800">${approved}</h3>
                </div>
                <div class="bg-green-100 p-3 rounded-full text-green-600">
                    <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                </div>
            </div>
        </div>
        <div class="bg-white p-6 rounded-lg shadow-lg border-l-4 border-orange-500">
            <div class="flex justify-between items-center">
                <div>
                    <p class="text-gray-500 text-sm font-bold uppercase">For Revision</p>
                    <h3 class="text-4xl font-bold text-gray-800">${revision}</h3>
                </div>
                <div class="bg-orange-100 p-3 rounded-full text-orange-600">
                    <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                    </svg>
                </div>
            </div>
        </div>
    </div>`;

    const pendingSubs = deanData.submissions.slice(0, 5);
    const rows = pendingSubs.map(s => [
        s.date, 
        s.from_name, 
        `<span class="font-medium">${s.title}</span>`, 
        s.type,
        `<button class="text-blue-600 font-bold hover:underline view-sub-btn" data-id="${s.id}">Review</button>`
    ]);
    
    const table = rows.length > 0 ? 
        renderTable(["Date", "From", "Title", "Type", "Action"], rows) : 
        `<div class="bg-gray-50 p-6 rounded-lg text-center text-gray-500">No pending submissions. You're all caught up!</div>`;
    
    pageContent.innerHTML = stats + `
        <div class="bg-white rounded-lg shadow-lg p-6">
            <h3 class="text-lg font-bold text-gray-800 mb-4">Recent Pending Submissions</h3>
            ${table}
        </div>`;
    
    pageContent.querySelectorAll('.view-sub-btn').forEach(btn => 
        btn.addEventListener('click', (e) => viewSubmission(e.target.dataset.id))
    );
}
async function renderSubmissions() {
    try {
        const response = await fetch('dean_api.php?action=get_submissions&status=Pending Dean Approval');
        const data = await response.json();
        const subs = data.success ? data.submissions : [];
        
        console.log('Dean submissions:', subs);

        const rows = subs.map(s => [
            s.date, 
            s.from_name, 
            s.title, 
            `<span class="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-bold">${s.status}</span>`,
            `<button class="bg-blue-600 text-white px-3 py-1 rounded shadow hover:bg-blue-700 text-sm view-sub-btn" data-id="${s.id}">Action</button>`
        ]);

        pageContent.innerHTML = `
            <div class="bg-white rounded-lg shadow-lg p-6">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-xl font-bold text-gray-800">Approval Queue</h3>
                    <span class="bg-blue-100 text-blue-800 py-1 px-3 rounded-full text-sm font-bold">${subs.length} Pending</span>
                </div>
                ${renderTable(["Date", "From", "Title", "Status", "Action"], rows)}
            </div>`;
        
        pageContent.querySelectorAll('.view-sub-btn').forEach(btn => 
            btn.addEventListener('click', (e) => viewSubmission(e.target.dataset.id))
        );
    } catch (error) {
        console.error('Error fetching submissions:', error);
        pageContent.innerHTML = `<div class="bg-white rounded-lg shadow-lg p-6"><p class="text-red-600">Error loading submissions</p></div>`;
    }
}

function renderApprovalLogs() {
    const subs = deanData.approvalHistory || [];
    const rows = subs.map(s => {
        let color = 'gray';
        if(s.status === 'Approved') color = 'green';
        if(s.status === 'Rejected') color = 'red';
        if(s.status === 'Returned for Revision') color = 'yellow';
        
        return [
            s.date, 
            s.title, 
            s.from_name, 
            `<span class="px-2 py-1 bg-${color}-100 text-${color}-800 rounded-full text-xs font-bold">${s.status}</span>`,
            `<button class="text-blue-600 hover:underline text-sm view-log-btn" data-id="${s.id}">View</button>`
        ];
    });

    pageContent.innerHTML = `
        <div class="bg-white rounded-lg shadow-lg p-6">
            <h3 class="text-xl font-bold text-gray-800 mb-6">Decision History</h3>
            ${renderTable(["Date", "Title", "From", "Status", "Remarks"], rows)}
        </div>`;
    
    pageContent.querySelectorAll('.view-log-btn').forEach(btn => 
        btn.addEventListener('click', (e) => viewSubmission(e.target.dataset.id, false)) // Set readOnly to false
    );
}

// View Submission Logic
async function viewSubmission(id, readOnly = false) {
    currentSubmissionId = id;
    
    try {
        const response = await fetch(`dean_api.php?action=get_submission&submission_id=${id}`);
        const data = await response.json();
        
        if (!data.success) {
            throw new Error(data.message || 'Failed to fetch submission');
        }

        const sub = data.submission;
        
        if(!sub) {
            showCustomAlert('Submission not found', 'error');
            return;
        }
        
        console.log('Populating modal with submission:', sub);
        
        // Get modal elements - ADD NULL CHECKS
        const modal = document.getElementById('submission-modal');
        const titleEl = document.getElementById('sub-modal-title');
        const metaEl = document.getElementById('sub-modal-meta');
        const bodyEl = document.getElementById('sub-modal-body');
        const pcDecisionEl = document.getElementById('sub-pc-decision');
        const pcCommentEl = document.getElementById('sub-pc-comment');
        const deanCommentEl = document.getElementById('dean-comment');
        
        // Check if all elements exist
        if (!modal || !titleEl || !metaEl || !bodyEl || !pcDecisionEl || !pcCommentEl || !deanCommentEl) {
            console.error('Missing modal elements:', {
                modal: !!modal,
                titleEl: !!titleEl,
                metaEl: !!metaEl,
                bodyEl: !!bodyEl,
                pcDecisionEl: !!pcDecisionEl,
                pcCommentEl: !!pcCommentEl,
                deanCommentEl: !!deanCommentEl
            });
            throw new Error('Modal elements not found. Check HTML structure.');
        }
        
        // Populate modal with data
        titleEl.textContent = sub.title || 'No Title';
        metaEl.textContent = `From: ${sub.from_name || 'Unknown'} | Date: ${sub.date || 'Unknown'} | Type: ${sub.type || 'Unknown'}`;
        bodyEl.textContent = sub.body || 'No content available';
        pcDecisionEl.textContent = `Program Chair Decision: ${sub.pc_decision || 'Pending'}`;
        pcCommentEl.textContent = `"${sub.pc_comment || 'No comment provided'}"`;
        deanCommentEl.value = sub.dean_comment || '';
        
        // Handle read-only vs editable mode
        const footer = modal.querySelector('.rounded-b-lg');
        const commentArea = document.getElementById('dean-comment');
        
        if (readOnly) {
            // Read-only view (from Approval Logs)
            if (footer) footer.classList.add('hidden');
            commentArea.readOnly = true;
            commentArea.classList.add('bg-gray-100');
            commentArea.placeholder = "Viewing existing decision";
        } else {
            // Editable view (from Submissions page)
            if (footer) footer.classList.remove('hidden');
            commentArea.readOnly = false;
            commentArea.classList.remove('bg-gray-100');
            commentArea.placeholder = "Enter your comments here...";
            
            // Set up decision buttons
            setupDecisionButtons(sub);
        }
        
        // Show the modal
        modal.classList.remove('hidden');
        
    } catch (error) {
        console.error('Error loading submission:', error);
        showCustomAlert('Error loading submission details: ' + error.message, 'error');
    }
}

// Helper function to set up decision buttons
function setupDecisionButtons(submission) {
    // Remove existing event listeners first
    const approveBtn = document.getElementById('btn-approve');
    const revisionBtn = document.getElementById('btn-revision');
    const rejectBtn = document.getElementById('btn-reject');
    
    // Clone and replace buttons to remove old event listeners
    if (approveBtn) {
        const newApproveBtn = approveBtn.cloneNode(true);
        approveBtn.parentNode.replaceChild(newApproveBtn, approveBtn);
        newApproveBtn.addEventListener('click', () => submitDecision('Approved'));
    }
    
    if (revisionBtn) {
        const newRevisionBtn = revisionBtn.cloneNode(true);
        revisionBtn.parentNode.replaceChild(newRevisionBtn, revisionBtn);
        newRevisionBtn.addEventListener('click', () => submitDecision('Returned for Revision'));
    }
    
    if (rejectBtn) {
        const newRejectBtn = rejectBtn.cloneNode(true);
        rejectBtn.parentNode.replaceChild(newRejectBtn, rejectBtn);
        newRejectBtn.addEventListener('click', () => submitDecision('Rejected'));
    }
}

// Submit Decision
async function submitDecision(decision) {
    const comment = document.getElementById('dean-comment').value;
    
    if ((decision === 'Rejected' || decision === 'Returned for Revision') && !comment.trim()) {
        alert("Please provide a comment.");
        return;
    }
    
    try {
        const response = await fetch('dean_api.php?action=update_submission_decision', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                submission_id: currentSubmissionId,
                decision: decision,
                comment: comment
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showCustomAlert(`Submission ${decision.toLowerCase()}.`, decision === 'Approved' ? 'success' : 'warning');
            document.getElementById('submission-modal').classList.add('hidden');
            
            // Refresh data and re-render current page
            await fetchDeanData();
            if(pageTitle.textContent === 'Dashboard') renderDashboard();
            else if(pageTitle.textContent === 'Submissions') renderSubmissions();
        } else {
            showCustomAlert(result.message, 'error');
        }
    } catch (error) {
        console.error('Error submitting decision:', error);
        showCustomAlert('Error submitting decision', 'error');
    }
}

// Update Remarks Only (without changing decision)
async function updateRemarksOnly() {
    const comment = document.getElementById('dean-comment').value;
    
    if (!comment.trim()) {
        alert("Please enter remarks before updating.");
        return;
    }
    
    try {
        const response = await fetch('dean_api.php?action=update_submission_remarks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                submission_id: currentSubmissionId,
                comment: comment
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showCustomAlert("Remarks updated successfully!", "success");
            document.getElementById('submission-modal').classList.add('hidden');
            
            // Refresh data and re-render current page
            await fetchDeanData();
            if(pageTitle.textContent === 'Approval Logs') renderApprovalLogs();
            else if(pageTitle.textContent === 'Submissions') renderSubmissions();
        } else {
            showCustomAlert(result.message, 'error');
        }
    } catch (error) {
        console.error('Error updating remarks:', error);
        showCustomAlert('Error updating remarks', 'error');
    }
}

// Real Messages Implementation - Fixed
async function renderMessages() {
    try {
        console.log('Fetching messages for user:', currentUser.id, 'folder:', currentMessageFolder);
        
        const response = await fetch(`get_messages.php?user_id=${currentUser.id}&folder=${currentMessageFolder}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            const text = await response.text();
            console.error('Non-JSON response:', text);
            throw new Error('Server returned non-JSON response');
        }
        
        const data = await response.json();
        console.log('Messages API response:', data);

        if (!data.success) {
            throw new Error(data.message || 'Failed to load messages');
        }

        const messages = data.messages || [];
        console.log('Loaded messages:', messages);
        
        const container = document.getElementById('messages-container');
        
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
                        <button id="back-msg" class="text-orange-600 font-medium hover:underline flex items-center">
                            <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
                            </svg>
                            Back
                        </button>
                        <div class="space-x-2 flex">
                            <button class="text-gray-600 hover:text-orange-600 p-2 rounded-full hover:bg-orange-100 transition" title="Reply" id="reply-msg">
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
            <li class="border-b hover:bg-orange-50 p-4 cursor-pointer open-msg transition duration-150 ease-in-out ${m.unread && currentMessageFolder === 'inbox' ? 'bg-orange-50/40 border-l-4 border-l-orange-500' : ''}" data-id="${m.id}">
                <div class="flex justify-between items-center mb-1">
                    <span class="font-semibold text-sm ${m.unread && currentMessageFolder === 'inbox' ? 'text-orange-900' : 'text-gray-700'}">
                        ${currentMessageFolder === 'sent' ? 'To: ' + (m.to || 'Unknown') : 'From: ' + (m.from || 'Unknown')}
                    </span>
                    <span class="text-xs text-gray-400">${m.date || ''}</span>
                </div>
                <div class="text-sm font-medium ${m.unread && currentMessageFolder === 'inbox' ? 'text-gray-900' : 'text-gray-600'}">
                    ${m.subject || 'No Subject'}
                </div>
                <p class="text-xs text-gray-400 mt-1 truncate">${m.body || 'No content'}</p>
                ${m.unread && currentMessageFolder === 'inbox' ? 
                    '<div class="flex items-center mt-2"><span class="inline-block w-2 h-2 bg-orange-500 rounded-full mr-2"></span><span class="text-xs text-orange-600 font-medium">Unread</span></div>' 
                    : ''}
            </li>
        `).join('');
        
        container.innerHTML = `
            <div class="w-1/4 bg-gray-50 border-r border-gray-200 p-4 flex flex-col h-full">
                <button id="compose-btn" class="w-full bg-orange-600 text-white py-2 rounded-md shadow-sm hover:bg-orange-700 font-medium mb-6 transition">
                    Compose
                </button>
                <nav class="space-y-1 flex-1">
                    <button class="nav-folder w-full text-left px-3 py-2 rounded-md text-sm font-medium ${currentMessageFolder === 'inbox' ? 'bg-orange-100 text-orange-800' : 'text-gray-600 hover:bg-gray-200'}" data-folder="inbox">
                        Inbox ${getUnreadCount(messages, 'inbox')}
                    </button>
                    <button class="nav-folder w-full text-left px-3 py-2 rounded-md text-sm font-medium ${currentMessageFolder === 'sent' ? 'bg-orange-100 text-orange-800' : 'text-gray-600 hover:bg-gray-200'}" data-folder="sent">
                        Sent
                    </button>
                    <button class="nav-folder w-full text-left px-3 py-2 rounded-md text-sm font-medium ${currentMessageFolder === 'archive' ? 'bg-orange-100 text-orange-800' : 'text-gray-600 hover:bg-gray-200'}" data-folder="archive">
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
        document.getElementById('messages-container').innerHTML = `
            <div class="w-full p-8 text-center text-gray-500">
                <div class="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
                    <svg class="w-12 h-12 text-red-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
                    </svg>
                    <h3 class="text-lg font-medium text-red-800 mb-2">Error Loading Messages</h3>
                    <p class="text-red-600 mb-4">${error.message}</p>
                    <button class="bg-orange-600 text-white px-4 py-2 rounded text-sm hover:bg-orange-700" onclick="renderMessages()">
                        Try Again
                    </button>
                </div>
            </div>
        `;
    }
}

// Helper functions
function extractMessageId(messageId) {
    // Remove 'DB-' prefix if present
    return messageId.replace('DB-', '');
}

function extractEmailFromContact(contact) {
    // Extract email from contact string like "John Doe (Student)"
    const emailMatch = contact.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/gi);
    return emailMatch ? emailMatch[0] : '';
}

function getUnreadCount(messages, folder) {
    if (folder !== 'inbox') return '';
    const unread = messages.filter(m => m.unread).length;
    return unread > 0 ? `(${unread})` : '';
}

// Helper function to mark message as read
async function markMessageAsRead(messageId) {
    try {
        const response = await fetch('mark_message_read.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message_id: messageId })
        });
        const result = await response.json();
        return result.success;
    } catch (error) {
        console.error('Error marking message as read:', error);
        return false;
    }
}

// Add reply function
function replyToMessage() {
    if (!openedMessage) return;
    
    // For now, just show a message. You can implement full reply functionality later
    showCustomAlert('Reply functionality coming soon!', 'warning');
}

async function switchFolder(folder) {
    currentMessageFolder = folder;
    openedMessage = null;
    await renderMessages();
    await updateMessageBadge();
}

function showComposeModal() {
    document.getElementById('message-compose-modal').classList.remove('hidden');
}

// Profile Management Implementation
async function renderProfile(isEditing = false) {
    try {
        const response = await fetch('get_profile.php?user_id=' + currentUser.id);
        const data = await response.json();
        
        if (!data.success) {
            throw new Error(data.message);
        }

        const profile = data.profile;

        if (isEditing) {
            pageContent.innerHTML = `
                <div class="bg-white rounded-lg shadow-lg p-6 max-w-2xl">
                    <h3 class="text-xl font-bold text-gray-800 mb-6">Edit Profile</h3>
                    <form id="profile-form" class="space-y-4">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                <input type="text" id="profile-name" value="${profile.name}" class="w-full border border-gray-300 rounded-md p-2">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                <input type="email" id="profile-email" value="${profile.email}" class="w-full border border-gray-300 rounded-md p-2">
                            </div>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Title</label>
                            <input type="text" id="profile-title" value="${profile.title || ''}" class="w-full border border-gray-300 rounded-md p-2">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">College/Department</label>
                            <input type="text" id="profile-college" value="${profile.college || ''}" class="w-full border border-gray-300 rounded-md p-2">
                        </div>
                        <div class="flex space-x-3 pt-4">
                            <button type="submit" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Save Changes</button>
                            <button type="button" onclick="renderProfile(false)" class="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400">Cancel</button>
                        </div>
                    </form>
                </div>
            `;

            document.getElementById('profile-form').addEventListener('submit', async (e) => {
                e.preventDefault();
                await updateProfile();
            });

        } else {
            pageContent.innerHTML = `
                <div class="bg-white rounded-lg shadow-lg p-6 max-w-2xl">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-xl font-bold text-gray-800">Profile Information</h3>
                        <button onclick="renderProfile(true)" class="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700">Edit Profile</button>
                    </div>
                    <div class="space-y-4">
                        <div class="flex items-center space-x-4">
                            <img src="${profile.avatar}" alt="Profile" class="w-20 h-20 rounded-full">
                            <div>
                                <h4 class="text-lg font-semibold">${profile.name}</h4>
                                <p class="text-gray-600">${profile.title || 'Dean'}</p>
                            </div>
                        </div>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-500">User ID</label>
                                <p class="text-gray-900">${profile.id}</p>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-500">Email</label>
                                <p class="text-gray-900">${profile.email}</p>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-500">Role</label>
                                <p class="text-gray-900">${profile.role}</p>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-500">College/Department</label>
                                <p class="text-gray-900">${profile.college || 'College of Engineering and IT'}</p>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading profile:', error);
        pageContent.innerHTML = `
            <div class="bg-white rounded-lg shadow-lg p-6">
                <h3 class="text-xl font-bold text-gray-800 mb-4">Profile Management</h3>
                <p class="text-red-600">Error loading profile: ${error.message}</p>
            </div>
        `;
    }
}

async function updateProfile() {
    try {
        const formData = {
            name: document.getElementById('profile-name').value,
            email: document.getElementById('profile-email').value,
            title: document.getElementById('profile-title').value,
            college: document.getElementById('profile-college').value
        };

        const response = await fetch('update_profile.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        const result = await response.json();

        if (result.success) {
            showCustomAlert('Profile updated successfully!', 'success');
            // Update current user data
            Object.assign(currentUser, formData);
            updateUserInfo();
            renderProfile(false);
        } else {
            showCustomAlert(result.message, 'error');
        }
    } catch (error) {
        console.error('Error updating profile:', error);
        showCustomAlert('Error updating profile', 'error');
    }
}

// Helper Functions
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
    alertBox.classList.remove('bg-red-100', 'border-red-400', 'text-red-700', 'bg-green-100', 'border-green-400', 'text-green-700', 'bg-yellow-100', 'border-yellow-400', 'text-yellow-700');
    
    if (type === 'success') {
        title.textContent = 'Success!'; 
        alertBox.classList.add('bg-green-100', 'border-green-400', 'text-green-700');
    } else if (type === 'warning') {
        title.textContent = 'Notice!'; 
        alertBox.classList.add('bg-yellow-100', 'border-yellow-400', 'text-yellow-700');
    } else {
        title.textContent = 'Error!'; 
        alertBox.classList.add('bg-red-100', 'border-red-400', 'text-red-700');
    }
    
    alertBox.classList.remove('hidden', 'opacity-0', '-translate-y-5');
    alertBox.classList.add('opacity-100', 'translate-y-0');
    
    setTimeout(() => {
        alertBox.classList.remove('opacity-100', 'translate-y-0');
        alertBox.classList.add('opacity-0', '-translate-y-5');
        setTimeout(() => { alertBox.classList.add('hidden'); }, 300);
    }, 3000);
}

function formatTimeAgo(timestamp) {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInSeconds = Math.floor((now - time) / 1000);
    
    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
}

// Event Listeners for Modals
document.getElementById('close-sub-modal').addEventListener('click', () => 
    document.getElementById('submission-modal').classList.add('hidden')
);

document.getElementById('close-messages-modal').addEventListener('click', () => 
    document.getElementById('messages-modal').classList.add('hidden')
);

document.getElementById('close-compose-modal').addEventListener('click', () => 
    document.getElementById('message-compose-modal').classList.add('hidden')
);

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
            showCustomAlert("Message Sent!", "success");
            document.getElementById('message-compose-modal').classList.add('hidden');
            e.target.reset();
            await renderMessages();
            await updateMessageBadge();
        } else {
            showCustomAlert(result.message, 'error');
        }
    } catch (error) {
        console.error('Error sending message:', error);
        showCustomAlert('Error sending message', 'error');
    }
});

// FIXED: renderAllNotifications function
function renderAllNotifications() {
    // Use fresh data from deanData
    const notifs = deanData.notifications || [];
    
    const list = notifs.map(n => `
        <li class="p-4 bg-white border-b hover:bg-gray-50 flex justify-between items-center">
            <div>
                <p class="text-sm text-gray-800 font-medium">${n.text}</p>
                <span class="text-xs text-gray-400 block mt-1">${formatTimeAgo(n.created_at)}</span>
            </div>
            ${!n.read && !n.is_read ? 
                `<button class="text-xs text-blue-600 font-bold hover:underline mark-read-btn" data-id="${n.id}">Mark read</button>` : 
                '<span class="text-xs text-green-500">Read</span>'
            }
        </li>
    `).join('');
    
    pageContent.innerHTML = `
        <div class="bg-white rounded-lg shadow-lg p-6">
            <h3 class="text-xl font-bold mb-4 text-gray-800">All Notifications</h3>
            <ul class="divide-y divide-gray-100 border rounded-lg overflow-hidden">
                ${list || '<li class="p-4 text-center text-gray-500">No notifications</li>'}
            </ul>
        </div>`;
    
    document.querySelectorAll('.mark-read-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const id = e.currentTarget.dataset.id;
            try {
                const success = await markNotificationAsRead(id);
                if (success) {
                    // Refresh the data and re-render
                    await fetchDeanData();
                    renderAllNotifications();
                    await updateNotifications(); // Update the badge
                }
            } catch (error) {
                console.error('Error marking notification as read:', error);
            }
        });
    });
}