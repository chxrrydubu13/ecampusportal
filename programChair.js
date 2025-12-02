import { ICONS, renderTable, showCustomAlert } from './data.js';

// Try to get user from PHP session first, then localStorage
let currentUser = window.phpUserData || JSON.parse(localStorage.getItem('currentUser'));

if (!currentUser || currentUser.role !== 'programChair') {
    console.log('No valid program chair user found, redirecting...');
    window.location.href = 'index.html';
}

console.log('Current program chair user:', currentUser);

// Global state
let isProfileOpen = false;
let isNotificationOpen = false;
let currentMessageFolder = 'inbox';
let openedMessage = null;
let currentSubmissionId = null;

// UI Elements
const pageContent = document.getElementById('page-content');
const pageTitle = document.getElementById('page-title');
const navLinks = document.getElementById('nav-links');
const mobileNavLinks = document.getElementById('mobile-nav-links');

// API Functions
async function apiFetch(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('API fetch error:', error);
        throw error;
    }
}

async function fetchProgramChairData() {
    try {
        const data = await apiFetch(`programChair_api.php?action=get_program_chair_data`);
        return data.success ? data.stats : { course_count: 0, pending_count: 0 };
    } catch (error) {
        console.error('Error fetching program chair data:', error);
        return { course_count: 0, pending_count: 0 };
    }
}

async function fetchSubmissions(status = '') {
    try {
        const url = status ? `programChair_api.php?action=get_submissions&status=${status}` : 'programChair_api.php?action=get_submissions';
        const data = await apiFetch(url);
        return data.success ? data.submissions : [];
    } catch (error) {
        console.error('Error fetching submissions:', error);
        return [];
    }
}

async function fetchFacultyList() {
    try {
        const data = await apiFetch('programChair_api.php?action=get_faculty_list');
        return data.success ? data.faculty : [];
    } catch (error) {
        console.error('Error fetching faculty list:', error);
        return [];
    }
}

async function fetchCourses() {
    try {
        const data = await apiFetch('programChair_api.php?action=get_courses');
        return data.success ? data.courses : [];
    } catch (error) {
        console.error('Error fetching courses:', error);
        return [];
    }
}

async function fetchNotifications() {
    try {
        const data = await apiFetch(`get_notifications.php?user_id=${currentUser.id}`);
        return data.success ? data.notifications : [];
    } catch (error) {
        console.error('Error fetching notifications:', error);
        return [];
    }
}

async function fetchMessages(folder = 'inbox') {
    try {
        const data = await apiFetch(`get_messages.php?user_id=${currentUser.id}&folder=${folder}`);
        return data.success ? data.messages : [];
    } catch (error) {
        console.error('Error fetching messages:', error);
        return [];
    }
}

// UI Functions
function updateUserInfo() {
    document.getElementById('user-avatar').src = currentUser.avatar;
    document.getElementById('mobile-user-avatar').src = currentUser.avatar;
    document.getElementById('mobile-user-name').textContent = currentUser.name;
}

function renderNavLinks() {
    const links = ["Dashboard", "Manage Courses", "Faculty Submissions"];
    const html = links.map(link => 
        `<a href="#" class="nav-link text-purple-100 hover:bg-purple-900 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors" data-page="${link}">${link}</a>`
    ).join('');
    navLinks.innerHTML = html;
    mobileNavLinks.innerHTML = html.replace('nav-link', 'block text-base');
    document.querySelector(`[data-page="Dashboard"]`)?.classList.add('bg-purple-900', 'text-white');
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
            console.log('Notification marked as read');
            return true;
        } else {
            console.error('Failed to mark notification as read:', data.message);
            return false;
        }
    } catch (error) {
        console.error('Error marking notification as read:', error);
        return false;
    }
}

async function updateNotifications() {
    try {
        const notifs = await fetchNotifications();
        const unread = notifs.filter(n => !n.read).length;
        document.getElementById('notification-badge').textContent = unread;
        document.getElementById('notification-badge').classList.toggle('hidden', unread === 0);
        document.getElementById('notification-count-text').textContent = unread > 0 ? `${unread} unread` : "no unread";
        
        const notificationList = document.getElementById('notification-list');
        if (notificationList) {
            notificationList.innerHTML = notifs.slice(0, 5).map(n => `
                <div class="p-4 hover:bg-gray-50 border-b border-gray-100 transition cursor-pointer mark-read-btn" data-id="${n.id}">
                    <p class="text-sm text-gray-800 font-medium">${n.text}</p>
                    <span class="text-xs text-blue-600 mt-1 block hover:underline mark-read-btn" data-id="${n.id}">Mark read</span>
                </div>
            `).join('') || '<p class="p-4 text-sm text-gray-500 text-center">No unread notifications.</p>';

            // Add event listeners for mark read buttons
            notificationList.querySelectorAll('.mark-read-btn').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    const id = e.currentTarget.dataset.id;
                    await markNotificationAsRead(id);
                    await updateNotifications(); // Refresh notifications
                });
            });
        }
    } catch (error) {
        console.error('Error updating notifications:', error);
    }
}

async function updateMessageBadge() {
    try {
        const msgs = await fetchMessages('inbox');
        const unread = msgs.filter(m => m.unread).length;
        const badge = document.getElementById('msg-badge');
        if (badge) {
            badge.textContent = unread;
            badge.classList.toggle('hidden', unread === 0);
        }
    } catch (error) {
        console.error('Error updating message badge:', error);
    }
}

// =======================
// PAGE RENDERERS
// =======================

async function renderDashboard() {
    try {
        const stats = await fetchProgramChairData();
        
        const statsHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div class="bg-white p-6 rounded-lg shadow-lg border-l-4 border-purple-500 interactive-card-hover">
                <div class="flex justify-between items-center">
                    <div>
                        <p class="text-gray-500 text-sm font-bold uppercase">Active Courses</p>
                        <h3 class="text-4xl font-bold text-gray-800">${stats.course_count}</h3>
                    </div>
                    <div class="bg-purple-100 p-3 rounded-full text-purple-600">${ICONS.Courses}</div>
                </div>
            </div>
            <div class="bg-white p-6 rounded-lg shadow-lg border-l-4 border-yellow-500 interactive-card-hover">
                <div class="flex justify-between items-center">
                    <div>
                        <p class="text-gray-500 text-sm font-bold uppercase">Pending Review</p>
                        <h3 class="text-4xl font-bold text-gray-800">${stats.pending_count}</h3>
                    </div>
                    <div class="bg-yellow-100 p-3 rounded-full text-yellow-600">
                        <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                        </svg>
                    </div>
                </div>
            </div>
        </div>`;

        const courses = await fetchCourses();
        const recentCourses = courses.slice(0, 5).map(c => [c.id, c.title, c.units, c.faculty || 'Unassigned']);
        const table = renderTable(["Code", "Title", "Units", "Professor"], recentCourses);

        pageContent.innerHTML = statsHTML + `<div class="bg-white rounded-lg shadow-lg p-6"><h3 class="text-lg font-bold text-gray-800 mb-4">Managed Courses (Preview)</h3>${table}</div>`;
    } catch (error) {
        console.error('Error rendering dashboard:', error);
        showCustomAlert('Error loading dashboard data', 'error');
    }
}

async function renderCourses() {
    try {
        const courses = await fetchCourses();
        const rows = courses.map(c => [
            c.id, 
            c.title, 
            c.units, 
            c.faculty || '<span class="text-red-500 italic">Unassigned</span>',
            `<div class="flex space-x-2">
                <button class="text-purple-600 hover:text-purple-900 edit-course-btn" data-id="${c.id}">${ICONS.Edit}</button>
                <button class="text-red-600 hover:text-red-900 delete-course-btn" data-id="${c.id}">${ICONS.Delete}</button>
            </div>`
        ]);

        pageContent.innerHTML = `
            <div class="bg-white rounded-lg shadow-lg p-6">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-xl font-bold text-gray-800">Course Management</h3>
                    <button id="add-course-btn" class="bg-purple-600 text-white px-4 py-2 rounded-md shadow hover:bg-purple-700 flex items-center gap-2">
                        ${ICONS.Add} Add New Course
                    </button>
                </div>
                ${renderTable(["Code", "Title", "Units", "Professor", "Action"], rows)}
            </div>`;

        document.getElementById('add-course-btn').addEventListener('click', () => showCourseModal(null));
        pageContent.querySelectorAll('.edit-course-btn').forEach(btn => btn.addEventListener('click', (e) => showCourseModal(e.currentTarget.dataset.id)));
        pageContent.querySelectorAll('.delete-course-btn').forEach(btn => btn.addEventListener('click', (e) => deleteCourse(e.currentTarget.dataset.id)));
    } catch (error) {
        console.error('Error rendering courses:', error);
        showCustomAlert('Error loading courses data', 'error');
    }
}

async function renderSubmissions() {
    try {
        const [pending, recommended, returned] = await Promise.all([
            fetchSubmissions('pending'),
            fetchSubmissions('recommended'),
            fetchSubmissions('returned')
        ]);

        console.log('Submissions data:', { pending, recommended, returned });

        // Helper function to get status color and text
        const getStatusInfo = (submission) => {
            if (submission.status === 'Pending PC Review') {
                return { color: 'blue', text: 'New' };
            } else if (submission.status === 'Pending Dean Approval') {
                return { color: 'yellow', text: 'With Dean' };
            } else if (submission.status === 'Approved') {
                return { color: 'green', text: 'Approved' };
            } else if (submission.status === 'Rejected') {
                return { color: 'red', text: 'Rejected' }; // FIXED: Rejected should be red
            } else if (submission.status === 'Returned for Revision') {
                return { color: 'yellow', text: 'Returned' };
            } else {
                return { color: 'gray', text: submission.status };
            }
        };

        const pendingRows = pending.map(s => {
            const statusInfo = getStatusInfo(s);
            return [
                s.date, 
                s.from_name, 
                s.title, 
                `<span class="px-2 py-1 bg-${statusInfo.color}-100 text-${statusInfo.color}-800 rounded-full text-xs font-bold">${statusInfo.text}</span>`,
                `<button class="bg-purple-600 text-white px-3 py-1 rounded shadow hover:bg-purple-700 text-sm view-sub-btn" data-id="${s.id}">Review</button>`
            ];
        });

        const recommendedRows = recommended.map(s => {
            const statusInfo = getStatusInfo(s);
            return [
                s.date, 
                s.from_name, 
                s.title,
                `<span class="px-2 py-1 bg-${statusInfo.color}-100 text-${statusInfo.color}-800 rounded-full text-xs font-bold">${statusInfo.text}</span>`,
                `<button class="text-blue-600 hover:underline text-sm view-sub-btn" data-id="${s.id}" data-readonly="true">View</button>`
            ];
        });

        const returnedRows = returned.map(s => {
            const statusInfo = getStatusInfo(s);
            return [
                s.date, 
                s.from_name, 
                s.title,
                `<span class="px-2 py-1 bg-${statusInfo.color}-100 text-${statusInfo.color}-800 rounded-full text-xs font-bold">${statusInfo.text}</span>`,
                `<button class="text-blue-600 hover:underline text-sm view-sub-btn" data-id="${s.id}" data-readonly="true">View</button>`
            ];
        });

        const createSection = (title, count, tableHTML, color = "purple") => `
            <div class="bg-white rounded-lg shadow-lg p-6 mb-8 border-t-4 border-${color}-600">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-xl font-bold text-gray-800">${title}</h3>
                    <span class="bg-${color}-100 text-${color}-800 py-1 px-3 rounded-full text-sm font-bold">${count} Items</span>
                </div>
                ${tableHTML}
            </div>`;

        pageContent.innerHTML = `
            ${createSection("🟡 Pending Review", pending.length, renderTable(["Date", "From", "Title", "Status", "Action"], pendingRows), "yellow")}
            ${createSection("🟢 Recommended to Dean", recommended.length, renderTable(["Date", "From", "Title", "Current Status", "Details"], recommendedRows), "green")}
            ${createSection("🔴 Returned for Revision", returned.length, renderTable(["Date", "From", "Title", "Status", "Details"], returnedRows), "red")}
        `;

        pageContent.querySelectorAll('.view-sub-btn').forEach(btn => 
            btn.addEventListener('click', (e) => 
                viewSubmission(e.target.dataset.id, e.target.dataset.readonly)
            )
        );
    } catch (error) {
        console.error('Error rendering submissions:', error);
        showCustomAlert('Error loading submissions data', 'error');
    }
}

// COURSE MANAGEMENT FUNCTIONS
async function showCourseModal(id) {
    const modal = document.getElementById('course-modal');
    document.getElementById('course-form').reset();
    document.getElementById('course-edit-id').value = '';
    document.getElementById('course-modal-title').textContent = 'Create New Course';
    document.getElementById('c-code').readOnly = false;

    try {
        // Populate Faculty Dropdown with real data
        const facultyList = await fetchFacultyList();
        const facultyOptions = facultyList.map(f => `<option value="${f.id}">${f.name}</option>`).join('');
        document.getElementById('c-faculty').innerHTML = `<option value="">Select Professor</option>` + facultyOptions;

        if (id) {
            const courses = await fetchCourses();
            const c = courses.find(x => x.id === id);
            if (c) {
                document.getElementById('course-modal-title').textContent = 'Edit Course';
                document.getElementById('course-edit-id').value = id;
                document.getElementById('c-code').value = c.id;
                document.getElementById('c-code').readOnly = true;
                document.getElementById('c-title').value = c.title;
                document.getElementById('c-units').value = c.units;
                document.getElementById('c-desc').value = c.description || '';
                document.getElementById('c-sched').value = c.schedule + (c.room ? " | " + c.room : '');
                document.getElementById('c-faculty').value = c.faculty || "";
                document.getElementById('c-slots').value = c.slots.max;
            }
        }
        modal.classList.remove('hidden');
    } catch (error) {
        console.error('Error showing course modal:', error);
        showCustomAlert('Error loading course data', 'error');
    }
}

async function deleteCourse(id) {
    if (confirm("Are you sure you want to delete this course?")) {
        try {
            const response = await fetch(`programChair_api.php?action=delete_course&course_id=${id}`);
            const result = await response.json();
            
            if (result.success) {
                showCustomAlert("Course deleted successfully!", "success");
                renderCourses();
            } else {
                showCustomAlert(result.message, "error");
            }
        } catch (error) {
            console.error('Error deleting course:', error);
            showCustomAlert('Error deleting course', 'error');
        }
    }
}

// SUBMISSION REVIEW FUNCTIONS
async function viewSubmission(id, readOnly = false) {
    currentSubmissionId = id;
    try {
        const submissions = await fetchSubmissions();
        const sub = submissions.find(s => s.id === id);
        if (!sub) return;
        
        const modal = document.getElementById('submission-modal');
        document.getElementById('sub-modal-title').textContent = sub.title;
        document.getElementById('sub-modal-meta').textContent = `From: ${sub.from_name} | Date: ${sub.date} | Type: ${sub.type}`;
        document.getElementById('sub-modal-body').textContent = sub.body;
        document.getElementById('pc-comment').value = sub.pc_comment || "";
        
        const actions = document.getElementById('sub-modal-actions');
        const commentArea = document.getElementById('pc-comment');
        
        if (readOnly === "true") {
            actions.classList.add('hidden');
            commentArea.readOnly = true;
            commentArea.classList.add('bg-gray-100');
        } else {
            actions.classList.remove('hidden');
            commentArea.readOnly = false;
            commentArea.classList.remove('bg-gray-100');
        }
        modal.classList.remove('hidden');
    } catch (error) {
        console.error('Error viewing submission:', error);
        showCustomAlert('Error loading submission details', 'error');
    }
}

async function submitReview(decision) {
    const comment = document.getElementById('pc-comment').value;
    if (decision === 'Returned for Revision' && !comment.trim()) {
        alert("Please provide a comment when returning for revision.");
        return;
    }
    
    try {
        const response = await fetch('programChair_api.php?action=update_submission_decision', {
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
            showCustomAlert(
                decision === 'Recommended' ? "Recommended to Dean." : "Returned to sender.", 
                "success"
            );
            document.getElementById('submission-modal').classList.add('hidden');
            renderSubmissions();
        } else {
            showCustomAlert(result.message, "error");
        }
    } catch (error) {
        console.error('Error submitting review:', error);
        showCustomAlert('Error submitting review', 'error');
    }
}

// MESSAGING FUNCTIONS
// MESSAGING FUNCTIONS - UPDATED TO MATCH OTHER PORTALS
async function renderMessages() {
    const container = document.getElementById('messages-container');
    
    try {
        const msgs = await fetchMessages(currentMessageFolder);
        
        // Detail View
        if (openedMessage) {
            const m = msgs.find(msg => msg.id === openedMessage);
            if (!m) { openedMessage = null; renderMessages(); return; }
            
            // Mark as read if unread
            if (m.unread && currentMessageFolder === 'inbox') {
                await markMessageAsRead(extractMessageId(m.id));
                m.unread = false;
                updateMessageBadge();
            }
            
            container.innerHTML = `
            <div class="flex-1 flex flex-col h-full bg-white">
                <div class="border-b p-4 flex justify-between items-center bg-gray-50">
                    <button id="back-msg" class="text-purple-600 font-medium hover:underline flex items-center">
                        <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
                        </svg>
                        Back
                    </button>
                    <div class="space-x-2 flex">
                        <button class="text-gray-600 hover:text-purple-600 p-2 rounded-full hover:bg-purple-100 transition" title="Reply" id="reply-msg">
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

        // List View
        const list = msgs.map(m => `
            <li class="border-b hover:bg-purple-50 p-4 cursor-pointer open-msg transition duration-150 ease-in-out ${m.unread && currentMessageFolder === 'inbox' ? 'bg-purple-50/40 border-l-4 border-l-purple-500' : ''}" data-id="${m.id}">
                <div class="flex justify-between items-center mb-1">
                    <span class="font-semibold text-sm ${m.unread && currentMessageFolder === 'inbox' ? 'text-purple-900' : 'text-gray-700'}">
                        ${currentMessageFolder === 'sent' ? 'To: ' + (m.to || 'Unknown') : 'From: ' + (m.from || 'Unknown')}
                    </span>
                    <span class="text-xs text-gray-400">${m.date || ''}</span>
                </div>
                <div class="text-sm font-medium ${m.unread && currentMessageFolder === 'inbox' ? 'text-gray-900' : 'text-gray-600'}">
                    ${m.subject || 'No Subject'}
                </div>
                <p class="text-xs text-gray-400 mt-1 truncate">${m.body || 'No content'}</p>
                ${m.unread && currentMessageFolder === 'inbox' ? 
                    '<div class="flex items-center mt-2"><span class="inline-block w-2 h-2 bg-purple-500 rounded-full mr-2"></span><span class="text-xs text-purple-600 font-medium">Unread</span></div>' 
                    : ''}
            </li>
        `).join('');
        
        container.innerHTML = `
            <div class="w-1/4 bg-gray-50 border-r border-gray-200 p-4 flex flex-col h-full">
                <button id="compose-btn" class="w-full bg-purple-600 text-white py-2 rounded-md shadow-sm hover:bg-purple-700 font-medium mb-6 transition">
                    Compose
                </button>
                <nav class="space-y-1 flex-1">
                    <button class="nav-folder w-full text-left px-3 py-2 rounded-md text-sm font-medium ${currentMessageFolder === 'inbox' ? 'bg-purple-100 text-purple-800' : 'text-gray-600 hover:bg-gray-200'}" data-folder="inbox">
                        Inbox ${getUnreadCount(msgs, 'inbox')}
                    </button>
                    <button class="nav-folder w-full text-left px-3 py-2 rounded-md text-sm font-medium ${currentMessageFolder === 'sent' ? 'bg-purple-100 text-purple-800' : 'text-gray-600 hover:bg-gray-200'}" data-folder="sent">
                        Sent
                    </button>
                    <button class="nav-folder w-full text-left px-3 py-2 rounded-md text-sm font-medium ${currentMessageFolder === 'archive' ? 'bg-purple-100 text-purple-800' : 'text-gray-600 hover:bg-gray-200'}" data-folder="archive">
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
                const message = msgs.find(m => m.id === messageId);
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
                    <button class="bg-purple-600 text-white px-4 py-2 rounded text-sm hover:bg-purple-700" onclick="renderMessages()">
                        Try Again
                    </button>
                </div>
            </div>
        `;
    }
}

// Add these helper functions to programChair.js (place them before renderMessages function)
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

// PROFILE FUNCTION
function renderProfile(isEditing = false) {
    const user = currentUser;
    const fields = [
        { label: "Full Name", value: user.name, id: "p-name", type: "text" },
        { label: "ID Number", value: user.id, id: "p-id", type: "text", readonly: true },
        { label: "Email", value: user.email, id: "p-email", type: "email" },
        { label: "Role", value: user.title || "Program Chair", id: "p-role", type: "text", readonly: true }
    ];

    const renderedFields = fields.map(field => {
        if (isEditing && !field.readonly) {
            return `
            <div class="sm:col-span-1">
                <label for="${field.id}" class="block text-sm font-medium text-gray-700">${field.label}</label>
                <input type="${field.type}" id="${field.id}" value="${field.value}" class="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2 border focus:ring-purple-500 focus:border-purple-500">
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
        ? `<div class="flex justify-end space-x-3"><button id="cancel-profile-btn" class="bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 font-medium">Cancel</button><button id="save-profile-btn" class="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 font-medium shadow-sm">Save Changes</button></div>`
        : `<div class="flex justify-end"><button id="edit-profile-btn" class="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 font-medium shadow-sm flex items-center">${ICONS.Edit} <span class="ml-2">Edit Profile</span></button></div>`;

    pageContent.innerHTML = `
    <div class="bg-white rounded-lg shadow-lg overflow-hidden">
        <div class="bg-gradient-to-r from-purple-700 to-purple-900 p-6 flex flex-col sm:flex-row items-center">
            <div class="mr-6">${imageSection}</div>
            <div class="text-white text-center sm:text-left">
                <h2 class="text-2xl font-bold">${user.name}</h2>
                <p class="text-purple-200">${user.email}</p>
                <p class="text-sm font-medium bg-purple-800/50 inline-block px-3 py-1 rounded-full mt-2">${user.role.toUpperCase()}</p>
            </div>
        </div>
        <div class="p-6">
            <dl class="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 mb-6">${renderedFields}</dl>
            <div class="border-t pt-6">${actionButtons}</div>
        </div>
    </div>`;
    
    if(isEditing) {
        document.getElementById('p-avatar-upload').addEventListener('change', function() {
            const file = this.files[0];
            if(file) { const reader = new FileReader(); reader.onload = function(e) { document.getElementById('p-avatar-preview').src = e.target.result; document.getElementById('p-avatar-preview').dataset.newImage = e.target.result; }; reader.readAsDataURL(file); }
        });
        document.getElementById('save-profile-btn').addEventListener('click', () => {
            currentUser.name = document.getElementById('p-name').value;
            currentUser.email = document.getElementById('p-email').value;
            
            const newImg = document.getElementById('p-avatar-preview')?.dataset.newImage;
            if(newImg) currentUser.avatar = newImg;
            
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            updateUserInfo(); renderProfile(false); showCustomAlert("Profile Updated","success");
        });
        document.getElementById('cancel-profile-btn').addEventListener('click', () => renderProfile(false));
    } else {
        document.getElementById('edit-profile-btn').addEventListener('click', () => renderProfile(true));
    }
}

// EVENT LISTENERS
document.addEventListener('click', (e) => {
    // Message Icon
    if (e.target.closest('#messages-button') || e.target.closest('#mobile-msg-link')) {
        document.getElementById('messages-modal').classList.remove('hidden');
        renderMessages(); return;
    }

    if (e.target.closest('#user-menu-button')) {
        isProfileOpen = !isProfileOpen; document.getElementById('profile-dropdown').classList.toggle('hidden', !isProfileOpen);
        document.getElementById('notification-dropdown').classList.add('hidden'); isNotificationOpen = false; return;
    }
    if (e.target.closest('#notification-button')) {
        isNotificationOpen = !isNotificationOpen; document.getElementById('notification-dropdown').classList.toggle('hidden', !isNotificationOpen);
        document.getElementById('profile-dropdown').classList.add('hidden'); isProfileOpen = false; return;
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

        document.querySelectorAll('[data-page]').forEach(l => l.classList.remove('text-white', 'bg-purple-900'));
        document.querySelectorAll(`[data-page="${page}"]`).forEach(l => l.classList.add('text-white', 'bg-purple-900'));

        if (page === 'Dashboard') renderDashboard();
        else if (page === 'Manage Courses') renderCourses();
        else if (page === 'Faculty Submissions') renderSubmissions();
        else if (page === 'Profile') renderProfile(false);

        document.getElementById('mobile-menu').classList.add('hidden');
    }
    if (!e.target.closest('#user-menu-button') && !e.target.closest('#profile-dropdown')) { document.getElementById('profile-dropdown').classList.add('hidden'); isProfileOpen = false; }
    if (!e.target.closest('#notification-button') && !e.target.closest('#notification-dropdown')) { document.getElementById('notification-dropdown').classList.add('hidden'); isNotificationOpen = false; }
});

// Logout
const logout = () => { 
    localStorage.removeItem('currentUser'); 
    window.location.href = 'logout.php'; 
};
document.getElementById('sign-out-link').addEventListener('click', logout);
document.getElementById('mobile-sign-out-link').addEventListener('click', logout);

// Course Form Submission
document.getElementById('course-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('c-code').value;
    const title = document.getElementById('c-title').value;
    const units = parseInt(document.getElementById('c-units').value);
    const desc = document.getElementById('c-desc').value;
    const schedRoom = document.getElementById('c-sched').value.split('|');
    const faculty = document.getElementById('c-faculty').value;
    const maxSlots = parseInt(document.getElementById('c-slots').value) || 50;
    
    const courseData = {
        id: id,
        title: title,
        units: units,
        description: desc,
        schedule: schedRoom[0]?.trim() || '',
        room: schedRoom[1]?.trim() || '',
        faculty: faculty,
        max_slots: maxSlots
    };

    try {
        const response = await fetch('programChair_api.php?action=save_course', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(courseData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showCustomAlert("Course saved successfully!", "success");
            document.getElementById('course-modal').classList.add('hidden');
            renderCourses();
        } else {
            showCustomAlert(result.message, "error");
        }
    } catch (error) {
        console.error('Error saving course:', error);
        showCustomAlert('Error saving course', 'error');
    }
});

// Submission Modal Events
document.getElementById('close-sub-modal').addEventListener('click', () => document.getElementById('submission-modal').classList.add('hidden'));
document.getElementById('btn-recommend').addEventListener('click', () => submitReview('Recommended'));
document.getElementById('btn-return').addEventListener('click', () => submitReview('Returned for Revision'));

// Modal Close Events
document.getElementById('close-course-modal').addEventListener('click', () => document.getElementById('course-modal').classList.add('hidden'));
document.getElementById('close-messages-modal').addEventListener('click', () => document.getElementById('messages-modal').classList.add('hidden'));
document.getElementById('close-compose-modal').addEventListener('click', () => document.getElementById('message-compose-modal').classList.add('hidden'));

// Message Compose Form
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

// Initialize Application
async function initProgramChairData() {
    try {
        await updateNotifications();
        await updateMessageBadge();
        renderDashboard();
    } catch (error) {
        console.error('Error initializing program chair data:', error);
    }
}

// Start the application
updateUserInfo();
renderNavLinks();
initProgramChairData();