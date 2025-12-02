import { ICONS, renderTable, showCustomAlert } from './data.js';

// Try to get user from PHP session first, then localStorage
let currentUser = window.phpUserData || JSON.parse(localStorage.getItem('currentUser'));

if (!currentUser || currentUser.role !== 'faculty') {
    console.log('No valid faculty user found, redirecting...');
    window.location.href = 'index.html';
}

console.log('Current faculty user:', currentUser);

// Global state
let currentCourseView = null; 
let isProfileOpen = false;
let isNotificationOpen = false;
let currentMessageFolder = 'inbox';
let openedMessage = null;
let currentAY = "2023-2024";
let currentSem = "2";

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

async function fetchFacultyData(academic_year = currentAY, semester = currentSem) {
    try {
        const data = await apiFetch(`faculty_api.php?action=get_faculty_data_filtered&faculty_id=${currentUser.id}&academic_year=${academic_year}&semester=${semester}`);
        return data.success ? data.faculty_data : { handles: [], schedule: [], student_grades: {} };
    } catch (error) {
        console.error('Error fetching faculty data:', error);
        return { handles: [], schedule: [], student_grades: {} };
    }
}

async function fetchCourses() {
    try {
        const data = await apiFetch('get_courses.php');
        if (data.success) {
            return data.courses.map(course => ({
                ...course,
                slots: {
                    current: course.current_slots,
                    max: course.max_slots
                }
            }));
        }
        return [];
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

async function fetchCampusNews() {
    try {
        const data = await apiFetch('faculty_api.php?action=get_campus_news');
        return data.success ? data.news : [];
    } catch (error) {
        console.error('Error fetching campus news:', error);
        return [];
    }
}

async function fetchWeatherData() {
    try {
        const data = await apiFetch('faculty_api.php?action=get_weather_data');
        return data.success ? data.weather : { temperature: 29.0, condition: 'Sunny', location: 'Manila, PH' };
    } catch (error) {
        console.error('Error fetching weather data:', error);
        return { temperature: 29.0, condition: 'Sunny', location: 'Manila, PH' };
    }
}

// UI Functions
function updateUserInfo() {
    document.getElementById('user-avatar').src = currentUser.avatar;
    document.getElementById('mobile-user-avatar').src = currentUser.avatar;
    document.getElementById('mobile-user-name').textContent = currentUser.name;
    document.getElementById('mobile-user-id').textContent = currentUser.id;
}

function renderNavLinks() {
    const links = ["Dashboard", "Courses", "Schedule", "Grades", "Submissions"];
    const html = links.map(link => 
        `<a href="#" class="nav-link flex items-center text-blue-200 hover:bg-blue-500/50 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors" data-page="${link}">
            ${ICONS[link] || ''} ${link}
        </a>`
    ).join('');
    navLinks.innerHTML = html;
    mobileNavLinks.innerHTML = html.replace('nav-link', 'mobile-nav-link block text-base');
    document.querySelector(`[data-page="Dashboard"]`)?.classList.add('bg-blue-700', 'text-white');
}

async function updateNotifications() {
    try {
        const notifs = await fetchNotifications();
        const unread = notifs.filter(n => !n.read).length;
        document.getElementById('notification-badge').textContent = unread;
        document.getElementById('notification-badge').classList.toggle('hidden', unread === 0);
        document.getElementById('notification-count-text').textContent = unread > 0 ? `${unread} unread` : "no unread";
        
        document.getElementById('notification-list').innerHTML = notifs.filter(n => !n.read).map(n => `
            <div class="p-4 hover:bg-gray-50 border-b border-gray-100 transition cursor-pointer mark-read-btn" data-id="${n.id}">
                <p class="text-sm text-gray-800 font-medium">${n.text}</p>
                <span class="text-xs text-blue-600 mt-1 block hover:underline mark-read-btn" data-id="${n.id}">Mark read</span>
            </div>
        `).join('') || '<p class="p-4 text-sm text-gray-500 text-center">No unread notifications.</p>';

        // Add event listeners for mark read buttons
        document.querySelectorAll('.mark-read-btn').forEach(btn => btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const id = e.currentTarget.dataset.id;
            try {
                const response = await fetch(`faculty_api.php?action=mark_notification_read&notification_id=${id}`);
                const result = await response.json();
                
                if (result.success) {
                    // Refresh notifications
                    await updateNotifications();
                } else {
                    console.error('Failed to mark notification as read:', result.message);
                }
            } catch (error) {
                console.error('Error marking notification as read:', error);
            }
        }));
    } catch (error) {
        console.error('Error updating notifications:', error);
    }
}

async function updateMessageBadge() {
    try {
        const msgs = await fetchMessages('inbox');
        const unread = msgs.filter(m => m.unread).length;
        const badge = document.getElementById('msg-badge');
        if(badge) {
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
    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    
    try {
        // Fetch all data in parallel
        const [facultyData, weatherData, newsData] = await Promise.all([
            fetchFacultyData(),
            fetchWeatherData(),
            fetchCampusNews()
        ]);

        // Weather Widget - Dynamic
        const weatherWidget = `
            <div class="bg-white rounded-lg shadow-lg p-6 mb-6 interactive-card-hover">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                    <div class="flex items-center space-x-4">
                        <svg class="w-16 h-16 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
                        </svg>
                        <div>
                            <p class="text-4xl font-bold text-gray-800">${weatherData.temperature}°C</p>
                            <p class="text-gray-500">${weatherData.condition}</p>
                            <p class="text-sm text-gray-400">${weatherData.location}</p>
                        </div>
                    </div>
                    <div class="text-left md:text-right">
                        <p class="text-2xl font-semibold text-gray-800">${today}</p>
                        <p class="text-lg text-gray-500">Welcome, Professor ${currentUser.name.split(' ').pop()}</p>
                    </div>
                </div>
            </div>
        `;

        // Video Widget
        const videoWidget = `
            <div class="bg-white rounded-lg shadow-lg mb-6 overflow-hidden">
                <div class="aspect-h-22 md:aspect-h-10 lg:aspect-h-7 bg-black">
                    <video autoplay muted loop playsinline class="w-full h-full object-cover">
                        <source src="assets/videos/video1.mp4" type="video/mp4">
                    </video>
                    <div class="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black/80 to-transparent">
                        <h3 class="text-white text-lg font-medium">University Highlights</h3>
                    </div>
                </div>
            </div>
        `;

        // Stats Widget - Dynamic from faculty data
        const statsWidget = `
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div class="bg-white rounded-lg shadow-lg p-6 interactive-card-hover">
                    <div class="flex items-center">
                        <div class="p-3 bg-blue-100 rounded-lg">
                            <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v11.494m-9-11.494v11.494S5.12 21.502 12 21.502s9-3.755 9-3.755V6.253S18.88 2.498 12 2.498S3 6.253 3 6.253z"></path>
                            </svg>
                        </div>
                        <div class="ml-4">
                            <h3 class="text-2xl font-bold text-gray-800">${facultyData.handles.length}</h3>
                            <p class="text-gray-600">Courses Handling</p>
                        </div>
                    </div>
                </div>
                <div class="bg-white rounded-lg shadow-lg p-6 interactive-card-hover">
                    <div class="flex items-center">
                        <div class="p-3 bg-green-100 rounded-lg">
                            <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-1.657-.672-3.157-1.757-4.243M12 14v3m-3 14h6m-3-3h3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v3h3z"></path>
                            </svg>
                        </div>
                        <div class="ml-4">
                            <h3 class="text-2xl font-bold text-gray-800">${
                                Object.values(facultyData.student_grades).reduce((total, students) => total + students.length, 0)
                            }</h3>
                            <p class="text-gray-600">Total Students</p>
                        </div>
                    </div>
                </div>
                <div class="bg-white rounded-lg shadow-lg p-6 interactive-card-hover">
                    <div class="flex items-center">
                        <div class="p-3 bg-purple-100 rounded-lg">
                            <svg class="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                            </svg>
                        </div>
                        <div class="ml-4">
                            <h3 class="text-2xl font-bold text-gray-800">${facultyData.schedule.length}</h3>
                            <p class="text-gray-600">Weekly Classes</p>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Campus News Section - Dynamic from database
        const newsSection = `
            <div class="bg-white rounded-lg shadow-lg p-6">
                <h3 class="text-xl font-semibold text-gray-800 mb-4">Campus News</h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    ${newsData.map(item => `
                        <div class="bg-white rounded-lg shadow-lg overflow-hidden flex flex-col interactive-card-hover group border border-gray-200">
                            <img src="${item.image}" alt="${item.title}" class="h-48 w-full object-cover">
                            <div class="p-4 flex-grow">
                                <h4 class="font-newspaper text-lg font-semibold text-gray-800 group-hover:text-blue-600 transition">${item.title}</h4>
                                <p class="text-sm text-gray-600 mt-2">${item.summary}</p>
                                <p class="text-xs text-gray-400 mt-2">${new Date(item.date).toLocaleDateString()}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        pageContent.innerHTML = weatherWidget + statsWidget + videoWidget + newsSection;
        
    } catch (error) {
        console.error('Error rendering dashboard:', error);
        // Fallback to basic dashboard if API calls fail
        pageContent.innerHTML = `
            <div class="bg-white rounded-lg shadow-lg p-6">
                <h3 class="text-xl font-semibold text-gray-800 mb-4">Dashboard</h3>
                <p class="text-gray-600">Welcome, Professor ${currentUser.name.split(' ').pop()}</p>
                <p class="text-gray-500 mt-2">${today}</p>
            </div>
        `;
    }
}

async function renderFacultyCourses() {
    try {
        const [facultyData, courses] = await Promise.all([
            fetchFacultyData(currentAY, currentSem),
            fetchCourses()
        ]);

        // Create filter dropdowns
        const ayOptions = [
            { value: "2023-2024", text: "A.Y. 2023-2024" },
            { value: "2022-2023", text: "A.Y. 2022-2023" }
        ].map(y => 
            `<option value="${y.value}" ${y.value===currentAY?'selected':''}>${y.text}</option>`
        ).join('');
        
        const semOptions = [
            { value: "1", text: "1st Semester" },
            { value: "2", text: "2nd Semester" }
        ].map(s => 
            `<option value="${s.value}" ${s.value===currentSem?'selected':''}>${s.text}</option>`
        ).join('');

        const filters = `
            <div class="flex space-x-2 items-center">
                <select id="courses-ay" class="border p-2 rounded text-sm bg-white focus:ring-blue-500 focus:border-blue-500">
                    ${ayOptions}
                </select>
                <select id="courses-sem" class="border p-2 rounded text-sm bg-white focus:ring-blue-500 focus:border-blue-500">
                    ${semOptions}
                </select>
            </div>
        `;

        if (currentCourseView) {
            const c = courses.find(x => x.id === currentCourseView);
            const students = facultyData.student_grades[currentCourseView] || [];
            const rows = students.map(s => [
                s.id, 
                `<div class="flex items-center"><div class="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold mr-3">${s.name.charAt(0)}</div>${s.name}</div>`,
                `<span class="px-2 py-1 rounded-full text-xs font-semibold ${s.status === 'Regular' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}">${s.status}</span>`
            ]);
            
            pageContent.innerHTML = `
                <div class="mb-4">
                    <button id="back-to-courses" class="text-blue-600 font-medium flex items-center hover:underline">&larr; Back to Course List</button>
                </div>
                <div class="bg-white rounded-lg shadow-lg p-6">
                    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4 mb-4">
                        <div>
                            <h3 class="text-2xl font-bold text-gray-800">${c.id} - ${c.title}</h3>
                            <p class="text-gray-500 mt-1">Class List | ${c.schedule} | Room: ${c.room}</p>
                        </div>
                        ${filters}
                    </div>
                    ${renderTable(["ID Number", "Student Name", "Status"], rows)}
                </div>`;
                
            document.getElementById('back-to-courses').addEventListener('click', () => { 
                currentCourseView = null; 
                renderFacultyCourses(); 
            });

            // Add filter event listeners
            document.getElementById('courses-ay').addEventListener('change', (e) => { 
                currentAY = e.target.value; 
                renderFacultyCourses(); 
            });
            
            document.getElementById('courses-sem').addEventListener('change', (e) => { 
                currentSem = e.target.value; 
                renderFacultyCourses(); 
            });
            
            return;
        }

        const cards = facultyData.handles.map(cid => {
            const c = courses.find(x => x.id === cid);
            const enrolledCount = facultyData.student_grades[cid]?.length || 0;
            return `
                <div class="bg-white rounded-lg shadow-lg p-6 interactive-card-hover border-l-4 border-blue-500 cursor-pointer view-course-btn" data-id="${cid}">
                    <h3 class="text-xl font-bold text-gray-800">${c.id}</h3>
                    <p class="text-gray-600 font-medium mb-2">${c.title}</p>
                    <div class="text-sm text-gray-500 space-y-1 mt-4">
                        <p><span class="font-semibold">Schedule:</span> ${c.schedule}</p>
                        <p><span class="font-semibold">Room:</span> ${c.room}</p>
                        <p><span class="font-semibold">Students:</span> ${enrolledCount}</p>
                    </div>
                    <p class="text-blue-600 text-sm font-medium mt-4 text-right">View Students &rarr;</p>
                </div>`;
        }).join('');
        
        pageContent.innerHTML = `
            <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                <h3 class="text-xl font-bold text-gray-800">My Courses</h3>
                ${filters}
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">${cards}</div>`;
            
        pageContent.querySelectorAll('.view-course-btn').forEach(btn => btn.addEventListener('click', (e) => { 
            currentCourseView = e.currentTarget.dataset.id; 
            renderFacultyCourses(); 
        }));

        // Add filter event listeners
        document.getElementById('courses-ay').addEventListener('change', (e) => { 
            currentAY = e.target.value; 
            renderFacultyCourses(); 
        });
        
        document.getElementById('courses-sem').addEventListener('change', (e) => { 
            currentSem = e.target.value; 
            renderFacultyCourses(); 
        });

    } catch (error) {
        console.error('Error rendering faculty courses:', error);
        showCustomAlert('Error loading courses data', 'error');
    }
}

async function renderFacultySchedule() {
    try {
        const facultyData = await fetchFacultyData(currentAY, currentSem);
        const rows = facultyData.schedule.map(x => [x.code, x.title, x.day, x.time, x.room]);
        
        // Create filter dropdowns for schedule
        const ayOptions = [
            { value: "2023-2024", text: "A.Y. 2023-2024" },
            { value: "2022-2023", text: "A.Y. 2022-2023" }
        ].map(y => 
            `<option value="${y.value}" ${y.value===currentAY?'selected':''}>${y.text}</option>`
        ).join('');
        
        const semOptions = [
            { value: "1", text: "1st Semester" },
            { value: "2", text: "2nd Semester" }
        ].map(s => 
            `<option value="${s.value}" ${s.value===currentSem?'selected':''}>${s.text}</option>`
        ).join('');

        const filters = `
            <div class="flex space-x-2 items-center">
                <select id="schedule-ay" class="border p-2 rounded text-sm bg-white focus:ring-blue-500 focus:border-blue-500">
                    ${ayOptions}
                </select>
                <select id="schedule-sem" class="border p-2 rounded text-sm bg-white focus:ring-blue-500 focus:border-blue-500">
                    ${semOptions}
                </select>
            </div>
        `;

        pageContent.innerHTML = `
            <div class="bg-white rounded-lg shadow-lg p-6">
                <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                    <h3 class="text-lg font-semibold text-gray-800">My Teaching Load</h3>
                    ${filters}
                </div>
                ${renderTable(["Code", "Title", "Day", "Time", "Room"], rows)}
            </div>`;
        
        // Add filter event listeners for schedule
        document.getElementById('schedule-ay').addEventListener('change', (e) => { 
            currentAY = e.target.value; 
            renderFacultySchedule(); 
        });
        
        document.getElementById('schedule-sem').addEventListener('change', (e) => { 
            currentSem = e.target.value; 
            renderFacultySchedule(); 
        });
        
    } catch (error) {
        console.error('Error rendering faculty schedule:', error);
        showCustomAlert('Error loading schedule data', 'error');
    }
}

async function renderFacultyGrades() {
    try {
        const [facultyData, courses] = await Promise.all([
            fetchFacultyData(currentAY, currentSem),
            fetchCourses()
        ]);

        // Create filter dropdowns
        const ayOptions = [
            { value: "2023-2024", text: "A.Y. 2023-2024" },
            { value: "2022-2023", text: "A.Y. 2022-2023" }
        ].map(y => 
            `<option value="${y.value}" ${y.value===currentAY?'selected':''}>${y.text}</option>`
        ).join('');
        
        const semOptions = [
            { value: "1", text: "1st Semester" },
            { value: "2", text: "2nd Semester" }
        ].map(s => 
            `<option value="${s.value}" ${s.value===currentSem?'selected':''}>${s.text}</option>`
        ).join('');

        const filters = `
            <div class="flex space-x-2 items-center">
                <select id="grades-ay" class="border p-2 rounded text-sm bg-white focus:ring-blue-500 focus:border-blue-500">
                    ${ayOptions}
                </select>
                <select id="grades-sem" class="border p-2 rounded text-sm bg-white focus:ring-blue-500 focus:border-blue-500">
                    ${semOptions}
                </select>
            </div>
        `;

        if (currentCourseView) {
            const c = courses.find(x => x.id === currentCourseView);
            const students = facultyData.student_grades[currentCourseView] || [];
            const rows = students.map(s => [
                s.id, 
                s.name, 
                `<input type="number" step="0.25" min="1.0" max="5.0" class="grade-input w-16 p-1 border rounded bg-gray-50 text-center focus:border-blue-500 focus:ring-1 focus:ring-blue-500" value="${s.prelim || ''}" placeholder="1.0-5.0" data-id="${s.id}" data-type="prelim">`,
                `<input type="number" step="0.25" min="1.0" max="5.0" class="grade-input w-16 p-1 border rounded bg-gray-50 text-center focus:border-blue-500 focus:ring-1 focus:ring-blue-500" value="${s.midterm || ''}" placeholder="1.0-5.0" data-id="${s.id}" data-type="midterm">`,
                `<input type="number" step="0.25" min="1.0" max="5.0" class="grade-input w-16 p-1 border rounded bg-gray-50 text-center focus:border-blue-500 focus:ring-1 focus:ring-blue-500" value="${s.finals || ''}" placeholder="1.0-5.0" data-id="${s.id}" data-type="finals">`,
                s.lastUpdate || '<span class="text-gray-400 italic">Pending</span>'
            ]);

            pageContent.innerHTML = `
                <div class="mb-4 no-print">
                    <button id="back-to-grades" class="text-blue-600 font-medium flex items-center hover:underline">&larr; Back to Course List</button>
                </div>
                <div class="bg-white rounded-lg shadow-lg p-6">
                    <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                        <div>
                            <h3 class="text-xl font-bold text-gray-800">Grading Sheet: ${c.id}</h3>
                            <p class="text-sm text-gray-500">${c.title} | ${students.length} Students</p>
                        </div>
                        <div class="flex space-x-2 no-print items-center">
                            ${filters}
                            <button id="print-grades-btn" class="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition inline-flex items-center justify-center h-10">
                                <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path>
                                </svg> 
                                Print
                            </button>
                            <button id="save-grades-btn" class="bg-green-600 text-white px-4 py-2 rounded-lg shadow hover:bg-green-700 transition flex items-center justify-center h-10">
                                <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"></path>
                                </svg> 
                                Save Grades
                            </button>
                        </div>
                    </div>
                    <div class="overflow-x-auto">
                        ${renderTable(["ID", "Name", "Prelim", "Midterm", "Finals", "Last Update"], rows)}
                    </div>
                </div>`;
            
            document.getElementById('back-to-grades').addEventListener('click', () => { 
                currentCourseView = null; 
                renderFacultyGrades(); 
            });
            
            document.getElementById('save-grades-btn').addEventListener('click', async () => {
                const inputs = document.querySelectorAll('.grade-input');
                let hasChanges = false;
                let hasErrors = false;
                
                // First, validate all inputs
                for (const input of inputs) {
                    const gradeValue = input.value.trim();
                    const gradeType = input.dataset.type;
                    
                    // If field is empty, skip it (allow empty grades)
                    if (gradeValue === '') {
                        continue;
                    }
                    
                    // If field has value, validate it
                    const numericValue = parseFloat(gradeValue);
                    if (isNaN(numericValue) || numericValue < 1.0 || numericValue > 5.0) {
                        showCustomAlert(`Invalid grade value for ${gradeType}. Must be between 1.0 and 5.0 or left empty.`, "error");
                        input.focus();
                        input.classList.add('border-red-500');
                        hasErrors = true;
                        return;
                    }
                    
                    // Remove error styling if valid
                    input.classList.remove('border-red-500');
                }
                
                if (hasErrors) {
                    return;
                }
                
                // Now process the valid grades
                for (const input of inputs) {
                    const studentId = input.dataset.id;
                    const gradeType = input.dataset.type;
                    const gradeValue = input.value.trim();
                    
                    // Convert empty string to null for database
                    const finalGradeValue = gradeValue === '' ? null : parseFloat(gradeValue);
                    
                    try {
                        const response = await fetch(
                            `faculty_api.php?action=update_grades&faculty_id=${currentUser.id}&course_id=${currentCourseView}&student_id=${studentId}&grade_type=${gradeType}&grade_value=${finalGradeValue}&academic_year=${currentAY}&semester=${currentSem}`
                        );
                        const result = await response.json();
                        
                        if (result.success) {
                            hasChanges = true;
                        } else {
                            showCustomAlert(`Failed to update grade for student ${studentId}: ${result.message}`, "error");
                            return;
                        }
                    } catch (error) {
                        console.error('Error updating grade:', error);
                        showCustomAlert('Error updating grades', 'error');
                        return;
                    }
                }
                
                if (hasChanges) {
                    showCustomAlert("Grades saved successfully!", "success");
                    // Refresh the data
                    renderFacultyGrades();
                } else {
                    showCustomAlert("No changes to save.", "info");
                }
            });

            // Add filter event listeners
            document.getElementById('grades-ay').addEventListener('change', (e) => { 
                currentAY = e.target.value; 
                renderFacultyGrades(); 
            });
            
            document.getElementById('grades-sem').addEventListener('change', (e) => { 
                currentSem = e.target.value; 
                renderFacultyGrades(); 
            });
            
            document.getElementById('print-grades-btn').addEventListener('click', () => window.print());
            return;
        }

        const cards = facultyData.handles.map(cid => {
            const c = courses.find(x => x.id === cid);
            return `
                <div class="bg-white rounded-lg shadow-lg p-6 interactive-card-hover cursor-pointer group grade-course-btn" data-id="${cid}">
                    <div class="flex items-center justify-between">
                        <div>
                            <h3 class="text-xl font-bold text-gray-800 group-hover:text-blue-600 transition">${c.id}</h3>
                            <p class="text-gray-600">${c.title}</p>
                        </div>
                        <div class="bg-green-100 p-2 rounded-full text-green-600 group-hover:bg-green-600 group-hover:text-white transition">
                            ${ICONS.Edit}
                        </div>
                    </div>
                    <p class="text-sm text-gray-400 mt-4">Click to encode grades</p>
                </div>`;
        }).join('');
        
        pageContent.innerHTML = `
            <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                <h3 class="text-gray-800 text-xl font-bold">Select Course to Grade</h3>
                ${filters}
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">${cards}</div>`;
            
        pageContent.querySelectorAll('.grade-course-btn').forEach(btn => btn.addEventListener('click', (e) => { 
            currentCourseView = e.currentTarget.dataset.id; 
            renderFacultyGrades(); 
        }));

        // Add filter event listeners
        document.getElementById('grades-ay').addEventListener('change', (e) => { 
            currentAY = e.target.value; 
            renderFacultyGrades(); 
        });
        
        document.getElementById('grades-sem').addEventListener('change', (e) => { 
            currentSem = e.target.value; 
            renderFacultyGrades(); 
        });

    } catch (error) {
        console.error('Error rendering faculty grades:', error);
        showCustomAlert('Error loading grades data', 'error');
    }
}

// SUBMISSIONS PAGE
async function renderSubmissions() {
    try {
        // Fetch user's submissions
        const response = await fetch(`faculty_api.php?action=get_my_submissions&faculty_id=${currentUser.id}`);
        const data = await response.json();
        const submissions = data.success ? data.submissions : [];

        const submissionTypes = [
            { value: 'research_proposal', text: 'Research Proposal' },
            { value: 'curriculum_change', text: 'Curriculum Change' },
            { value: 'faculty_development', text: 'Faculty Development' },
            { value: 'resource_request', text: 'Resource Request' },
            { value: 'other', text: 'Other' }
        ];

        const typeOptions = submissionTypes.map(type => 
            `<option value="${type.value}">${type.text}</option>`
        ).join('');

        // Create submission cards
        const submissionCards = submissions.map(sub => {
    let statusColor = 'gray';
    let statusText = sub.status;
    
    if (sub.status === 'Pending PC Review') {
        statusColor = 'yellow';
        statusText = 'Under Review';
    } else if (sub.status === 'Pending Dean Approval') {
        statusColor = 'blue';
        statusText = 'With Dean';
    } else if (sub.status === 'Approved') {
        statusColor = 'green';
        statusText = 'Approved';
    } else if (sub.status === 'Rejected') {
        statusColor = 'red';
        statusText = 'Rejected';
    } else if (sub.status === 'Returned for Revision') {
        statusColor = 'orange';
        statusText = 'Needs Revision';
    }

    const submissionDate = new Date(sub.date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return `
        <div class="bg-white rounded-lg shadow-lg p-6 border-l-4 border-${statusColor}-500">
            <div class="flex justify-between items-start mb-4">
                <div>
                    <h3 class="text-lg font-bold text-gray-800">${sub.title}</h3>
                    <p class="text-sm text-gray-600">${submissionTypes.find(t => t.value === sub.type)?.text || sub.type} • ${submissionDate}</p>
                </div>
                <span class="px-3 py-1 bg-${statusColor}-100 text-${statusColor}-800 rounded-full text-xs font-bold">
                    ${statusText}
                </span>
            </div>
            <p class="text-gray-700 mb-4 line-clamp-3">${sub.body}</p>
            ${sub.pc_comment ? `<div class="mb-2"><strong class="text-sm text-gray-600">Program Chair Feedback:</strong> <span class="text-sm">${sub.pc_comment}</span></div>` : ''}
            ${sub.dean_comment ? `<div class="mb-2"><strong class="text-sm text-gray-600">Dean Feedback:</strong> <span class="text-sm">${sub.dean_comment}</span></div>` : ''}
            ${sub.status === 'Returned for Revision' ? `
                <button class="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 revise-submission-btn" data-id="${sub.id}">
                    Revise Submission
                </button>
            ` : ''}
        </div>
    `;
}).join('');

        pageContent.innerHTML = `
            <div class="bg-white rounded-lg shadow-lg p-6 mb-6">
                <h3 class="text-xl font-bold text-gray-800 mb-4">New Submission</h3>
                <form id="submission-form" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Submission Type</label>
                        <select id="submission-type" class="w-full border border-gray-300 rounded-md p-2" required>
                            <option value="">Select type...</option>
                            ${typeOptions}
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Title</label>
                        <input type="text" id="submission-title" class="w-full border border-gray-300 rounded-md p-2" placeholder="Enter submission title" required>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Description/Content</label>
                        <textarea id="submission-body" rows="6" class="w-full border border-gray-300 rounded-md p-2" placeholder="Describe your submission in detail..." required></textarea>
                    </div>
                    <div class="flex justify-end">
                        <button type="submit" class="bg-blue-600 text-white px-6 py-2 rounded-md shadow hover:bg-blue-700 font-medium">
                            Submit for Review
                        </button>
                    </div>
                </form>
            </div>
            
            <div class="bg-white rounded-lg shadow-lg p-6">
                <h3 class="text-xl font-bold text-gray-800 mb-4">My Submissions</h3>
                <div class="space-y-4">
                    ${submissionCards.length > 0 ? submissionCards : '<p class="text-gray-500 text-center py-8">No submissions yet.</p>'}
                </div>
            </div>
        `;

        // Form submission handler
        document.getElementById('submission-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            await submitNewSubmission();
        });

        // Revise submission handlers
        pageContent.querySelectorAll('.revise-submission-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const submissionId = e.target.dataset.id;
                reviseSubmission(submissionId);
            });
        });

    } catch (error) {
        console.error('Error rendering submissions:', error);
        showCustomAlert('Error loading submissions', 'error');
    }
}


async function submitNewSubmission() {
    const type = document.getElementById('submission-type').value;
    const title = document.getElementById('submission-title').value;
    const body = document.getElementById('submission-body').value;

    if (!type || !title || !body) {
        showCustomAlert('Please fill all fields', 'error');
        return;
    }

    try {
        console.log('=== DEBUG SUBMISSION DATA ===');
        console.log('Type:', type);
        console.log('Title:', title);
        console.log('Body:', body);
        console.log('Faculty ID:', currentUser.id);
        
        const url = `faculty_api.php?action=create_submission&faculty_id=${currentUser.id}&type=${encodeURIComponent(type)}&title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
        
        console.log('Request URL:', url);

        const response = await fetch(url);
        console.log('Response status:', response.status);
        
        // Get the raw response text first
        const responseText = await response.text();
        console.log('Raw response:', responseText);
        
        // Try to parse as JSON
        let result;
        try {
            result = JSON.parse(responseText);
            console.log('Parsed JSON:', result);
        } catch (parseError) {
            console.error('JSON parse error:', parseError);
            console.log('Response is not valid JSON');
            showCustomAlert('Server response error', 'error');
            return;
        }

        if (result.success) {
            showCustomAlert('Submission sent for review!', 'success');
            document.getElementById('submission-form').reset();
            renderSubmissions();
        } else {
            showCustomAlert(result.message || 'Failed to create submission', 'error');
        }
    } catch (error) {
        console.error('Error submitting:', error);
        showCustomAlert('Error submitting proposal: ' + error.message, 'error');
    }
}

// Revise submission
// Revise submission - UPDATED VERSION
async function reviseSubmission(submissionId) {
    try {
        // Fetch the original submission
        const response = await fetch(`faculty_api.php?action=get_submission&submission_id=${submissionId}`);
        const data = await response.json();
        
        if (data.success) {
            const sub = data.submission;
            
            // Create a modal for revision instead of auto-filling the new submission form
            const revisionModal = document.createElement('div');
            revisionModal.className = 'fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[100]';
            revisionModal.innerHTML = `
                <div class="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
                    <div class="flex justify-between items-center p-6 border-b bg-gray-50 rounded-t-lg">
                        <h3 class="text-xl font-bold text-gray-900">Revise Submission</h3>
                        <button class="text-gray-400 hover:text-gray-600 text-2xl font-bold close-revision-modal">&times;</button>
                    </div>
                    <div class="p-6 overflow-y-auto flex-1">
                        <div class="space-y-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Submission Type</label>
                                <select id="revision-type" class="w-full border border-gray-300 rounded-md p-2" required>
                                    <option value="${sub.type}">${getSubmissionTypeText(sub.type)}</option>
                                </select>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Title</label>
                                <input type="text" id="revision-title" class="w-full border border-gray-300 rounded-md p-2" value="${sub.title}" required>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Description/Content</label>
                                <textarea id="revision-body" rows="8" class="w-full border border-gray-300 rounded-md p-2" required>${sub.body}</textarea>
                            </div>
                            ${sub.pc_comment ? `
                                <div class="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                                    <h4 class="text-sm font-bold text-yellow-800 mb-2">Program Chair Feedback:</h4>
                                    <p class="text-yellow-700 text-sm">${sub.pc_comment}</p>
                                </div>
                            ` : ''}
                            ${sub.dean_comment ? `
                                <div class="bg-blue-50 border border-blue-200 rounded-md p-4">
                                    <h4 class="text-sm font-bold text-blue-800 mb-2">Dean Feedback:</h4>
                                    <p class="text-blue-700 text-sm">${sub.dean_comment}</p>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                    <div class="p-6 border-t bg-gray-50 rounded-b-lg flex justify-end space-x-3">
                        <button class="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 close-revision-modal">Cancel</button>
                        <button class="bg-blue-600 text-white px-6 py-2 rounded-md shadow hover:bg-blue-700" id="submit-revision">Submit Revision</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(revisionModal);
            
            // Helper function to get submission type text
            function getSubmissionTypeText(type) {
                const types = {
                    'research_proposal': 'Research Proposal',
                    'curriculum_change': 'Curriculum Change',
                    'faculty_development': 'Faculty Development',
                    'resource_request': 'Resource Request',
                    'other': 'Other'
                };
                return types[type] || type;
            }
            
            // Event listeners for the revision modal
            revisionModal.querySelector('.close-revision-modal').addEventListener('click', () => {
                document.body.removeChild(revisionModal);
            });
            
            revisionModal.querySelector('#submit-revision').addEventListener('click', async () => {
    const title = document.getElementById('revision-title').value;
    const body = document.getElementById('revision-body').value;
    
    if (!title || !body) {
        showCustomAlert('Please fill all fields', 'error');
        return;
    }
    
    try {
        const url = `faculty_api.php?action=revise_submission&submission_id=${submissionId}&faculty_id=${currentUser.id}&title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
        console.log('Making revision request to:', url);
        
        const response = await fetch(url);
        
        // Get the raw response text first
        const responseText = await response.text();
        console.log('Raw response:', responseText);
        
        // Try to parse as JSON
        let result;
        try {
            result = JSON.parse(responseText);
        } catch (parseError) {
            console.error('JSON parse error:', parseError);
            // If it's not valid JSON, check if it contains success indicators
            if (responseText.includes('success') || responseText.includes('revised successfully')) {
                // Assume success if we see these keywords
                showCustomAlert('Submission revised successfully!', 'success');
                document.body.removeChild(revisionModal);
                renderSubmissions();
                return;
            } else {
                throw new Error('Server returned invalid response');
            }
        }
        
        if (result.success) {
            showCustomAlert('Submission revised successfully!', 'success');
            document.body.removeChild(revisionModal);
            renderSubmissions();
        } else {
            showCustomAlert(result.message || 'Failed to revise submission', 'error');
        }
    } catch (error) {
        console.error('Error revising submission:', error);
        showCustomAlert('Error revising submission: ' + error.message, 'error');
    }
});
            
        } else {
            showCustomAlert('Error loading submission for revision', 'error');
        }
    } catch (error) {
        console.error('Error loading submission for revision:', error);
        showCustomAlert('Error loading submission for revision', 'error');
    }
}

// MESSAGES FUNCTIONS
async function renderMessages() {
    const container = document.getElementById('messages-container');
    
    try {
        const msgs = await fetchMessages(currentMessageFolder);
        
        if (openedMessage) {
            const m = msgs.find(msg => msg.id === openedMessage);
            if (!m) { openedMessage = null; renderMessages(); return; }
            
            // Mark as read if unread
            if (m.unread && currentMessageFolder === 'inbox') {
                await markMessageAsRead(extractMessageId(m.id));
                m.unread = false;
                updateMessageBadge();
            }
            
            container.innerHTML = `<div class="flex-1 flex flex-col h-full bg-white">
                <div class="border-b p-4 flex justify-between items-center bg-gray-50">
                    <button id="back-msg" class="text-blue-600 font-medium hover:underline flex items-center">&larr; Back</button>
                    <div class="space-x-2 flex">
                        <button class="text-gray-600 hover:text-blue-600 p-2 rounded-full hover:bg-blue-100 transition" title="Reply" id="reply-msg">${ICONS.Edit}</button>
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
                    <h2 class="text-2xl font-bold text-gray-800 mb-2">${m.subject}</h2>
                    <div class="flex justify-between text-sm text-gray-500 mb-6 border-b pb-4">
                        <span>${currentMessageFolder === 'sent' ? 'To: ' + (m.to || 'Unknown') : 'From: ' + (m.from || 'Unknown')}</span>
                        <span>${m.date}</span>
                    </div>
                    <div class="text-gray-700 leading-relaxed whitespace-pre-wrap">${m.body}</div>
                </div>
            </div>`;
            
            document.getElementById('back-msg').addEventListener('click', () => { openedMessage = null; renderMessages(); });
            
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
                    }
                } catch (error) {
                    console.error('Error deleting message:', error);
                    showCustomAlert('Error deleting message', 'error');
                }
            });
            
            return;
        }

        const list = msgs.map(m => `
            <li class="border-b hover:bg-blue-50 p-4 cursor-pointer open-msg transition duration-150 ease-in-out ${m.unread && currentMessageFolder === 'inbox' ? 'bg-blue-50/40 border-l-4 border-l-blue-500' : ''}" data-id="${m.id}">
                <div class="flex justify-between items-center mb-1">
                    <span class="font-semibold text-sm ${m.unread && currentMessageFolder === 'inbox' ? 'text-blue-900' : 'text-gray-700'}">${currentMessageFolder==='sent'?'To: '+(m.to||'Unknown'):'From: '+(m.from||'Unknown')}</span>
                    <span class="text-xs text-gray-400">${m.date}</span>
                </div>
                <div class="text-sm font-medium ${m.unread && currentMessageFolder === 'inbox' ? 'text-gray-900' : 'text-gray-600'}">${m.subject}</div>
                <p class="text-xs text-gray-400 mt-1 truncate">${m.body}</p>
                ${m.unread && currentMessageFolder === 'inbox' ? 
                    '<div class="flex items-center mt-2"><span class="inline-block w-2 h-2 bg-blue-500 rounded-full mr-2"></span><span class="text-xs text-blue-600 font-medium">Unread</span></div>' 
                    : ''}
            </li>
        `).join('');

        container.innerHTML = `
            <div class="w-1/4 bg-gray-50 border-r border-gray-200 p-4 flex flex-col h-full">
                <button id="compose-btn" class="w-full bg-blue-600 text-white py-2 rounded-md shadow-sm hover:bg-blue-700 font-medium mb-6 transition">Compose</button>
                <nav class="space-y-1 flex-1">
                    <button class="nav-folder w-full text-left px-3 py-2 rounded-md text-sm font-medium ${currentMessageFolder==='inbox'?'bg-blue-100 text-blue-800':'text-gray-600 hover:bg-gray-200'}" data-folder="inbox">
                        Inbox ${getUnreadCount(msgs, 'inbox')}
                    </button>
                    <button class="nav-folder w-full text-left px-3 py-2 rounded-md text-sm font-medium ${currentMessageFolder==='sent'?'bg-blue-100 text-blue-800':'text-gray-600 hover:bg-gray-200'}" data-folder="sent">Sent</button>
                    <button class="nav-folder w-full text-left px-3 py-2 rounded-md text-sm font-medium ${currentMessageFolder==='archive'?'bg-blue-100 text-blue-800':'text-gray-600 hover:bg-gray-200'}" data-folder="archive">Archive</button>
                </nav>
            </div>
            <div class="w-3/4 overflow-y-auto h-full">
                <ul class="divide-y divide-gray-200">${list || '<li class="p-10 text-center text-gray-500">Folder is empty.</li>'}</ul>
            </div>`;

        document.getElementById('compose-btn').addEventListener('click', () => document.getElementById('message-compose-modal').classList.remove('hidden'));
        container.querySelectorAll('.nav-folder').forEach(btn => btn.addEventListener('click', async (e) => { 
            currentMessageFolder = e.target.dataset.folder; 
            openedMessage = null;
            renderMessages(); 
        }));
        container.querySelectorAll('.open-msg').forEach(b => b.addEventListener('click', async (e) => { 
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
        }));

    } catch (error) {
        console.error('Error rendering messages:', error);
        container.innerHTML = '<div class="p-8 text-center text-gray-500">Error loading messages</div>';
    }
}

// Add these helper functions to faculty.js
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

// Update the markMessageAsRead function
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
        { label: "Full Name", value: user.name, id: "name", type: "text", readonly: false },
        { label: "Faculty ID", value: user.id, id: "id", type: "text", readonly: true },
        { label: "Email", value: user.email, id: "email", type: "email", readonly: false },
        { label: "Department", value: user.department, id: "department", type: "text", readonly: true },
        { label: "Academic Title", value: user.title, id: "title", type: "text", readonly: true }
    ];

    const inputs = fields.map(f => {
        const isLocked = f.readonly || !isEditing;
        const bgClass = isLocked ? 'bg-gray-100 text-gray-500' : 'bg-white text-gray-900';
        
        return `
        <div class="sm:col-span-1">
            <label for="edit-${f.id}" class="block text-sm font-medium text-gray-700">${f.label}</label>
            <input type="${f.type}" id="edit-${f.id}" value="${f.value}" class="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2 border focus:ring-blue-500 ${bgClass}" ${isLocked ? 'readonly' : ''}>
        </div>`;
    }).join('');
    
    const imageSection = isEditing ? 
    `<div class="relative group cursor-pointer" onclick="document.getElementById('p-avatar-upload').click()"><img id="p-avatar-preview" src="${user.avatar}" class="h-24 w-24 rounded-full border-4 border-white object-cover shadow-sm"><div class="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition"><span class="text-white text-xs font-bold">Change</span></div><input type="file" id="p-avatar-upload" class="hidden" accept="image/*"></div>` :
    `<img src="${user.avatar}" class="h-24 w-24 rounded-full border-4 border-white object-cover shadow-sm">`;

    pageContent.innerHTML = `
        <div class="bg-white rounded-lg shadow-lg overflow-hidden">
            <div class="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 flex flex-col sm:flex-row items-center">
                <div class="mr-6">${imageSection}</div>
                <div class="text-white text-center sm:text-left">
                    <h2 class="text-2xl font-bold">${user.name}</h2>
                    <p class="text-blue-100">${user.email}</p>
                    <p class="text-sm font-medium bg-blue-800/50 inline-block px-3 py-1 rounded-full mt-2">${user.title}</p>
                </div>
            </div>
            <div class="p-6">
                <dl class="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 mb-6">${inputs}</dl>
                <div class="border-t pt-6 text-right">
                    ${isEditing ? 
                        `<button id="save-p" class="bg-blue-600 text-white px-4 py-2 rounded mr-2">Save</button>
                         <button id="cancel-p" class="bg-gray-300 px-4 py-2 rounded">Cancel</button>` : 
                        `<button id="edit-p" class="bg-blue-600 text-white px-4 py-2 rounded flex items-center inline-flex">${ICONS.Edit} <span class="ml-2">Edit Profile</span></button>`
                    }
                </div>
            </div>
        </div>`;
    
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
        document.getElementById('save-p').addEventListener('click', async () => {
            const name = document.getElementById('edit-name').value;
            const email = document.getElementById('edit-email').value;
            
            try {
                const response = await fetch(
                    `faculty_api.php?action=update_profile&faculty_id=${currentUser.id}&name=${encodeURIComponent(name)}&email=${encodeURIComponent(email)}`
                );
                const result = await response.json();
                
                if (result.success) {
                    // Update local user data
                    currentUser.name = name;
                    currentUser.email = email;
                    
                    // Handle avatar if changed
                    const newImg = document.getElementById('p-avatar-preview')?.dataset.newImage;
                    if(newImg) currentUser.avatar = newImg;

                    localStorage.setItem('currentUser', JSON.stringify(currentUser));
                    updateUserInfo(); 
                    renderProfile(false); 
                    showCustomAlert("Profile updated successfully!", "success");
                } else {
                    showCustomAlert("Failed to update profile: " + result.message, "error");
                }
            } catch (error) {
                console.error('Error updating profile:', error);
                showCustomAlert('Error updating profile', 'error');
            }
        });
        document.getElementById('cancel-p').addEventListener('click', () => renderProfile(false));
    } else {
        document.getElementById('edit-p').addEventListener('click', () => renderProfile(true));
    }
}

// ALL NOTIFICATIONS FUNCTION
async function renderAllNotifications() {
    try {
        const notifs = await fetchNotifications();
        const list = notifs.map(n => `
            <li class="p-4 bg-white border-b hover:bg-gray-50 flex justify-between items-center">
                <div>
                    <p class="text-sm text-gray-800 font-medium">${n.text}</p>
                    <span class="text-xs text-gray-400 block mt-1">${n.time}</span>
                </div>
                ${!n.read ? `<button class="text-xs text-blue-600 font-bold hover:underline mark-read-btn" data-id="${n.id}">Mark read</button>` : '<span class="text-xs text-green-500">Read</span>'}
            </li>
        `).join('');
        
        pageContent.innerHTML = `
            <div class="bg-white rounded-lg shadow-lg p-6">
                <h3 class="text-xl font-bold mb-4 text-gray-800">All Notifications</h3>
                <ul class="divide-y divide-gray-100 border rounded-lg overflow-hidden">${list}</ul>
            </div>`;
            
        // Add event listeners for mark read buttons
        document.querySelectorAll('.mark-read-btn').forEach(btn => btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const id = e.currentTarget.dataset.id;
            try {
                const response = await fetch(`faculty_api.php?action=mark_notification_read&notification_id=${id}`);
                const result = await response.json();
                
                if (result.success) {
                    // Refresh notifications
                    await renderAllNotifications();
                } else {
                    console.error('Failed to mark notification as read:', result.message);
                }
            } catch (error) {
                console.error('Error marking notification as read:', error);
            }
        }));
    } catch (error) {
        console.error('Error rendering notifications:', error);
        pageContent.innerHTML = '<div class="text-red-500">Error loading notifications</div>';
    }
}

// Event Listeners
document.addEventListener('click', (e) => {
    // Message Icon
    if (e.target.closest('#messages-button') || e.target.closest('#mobile-msg-link')) {
        document.getElementById('messages-modal').classList.remove('hidden');
        renderMessages(); 
        return;
    }

    // Dropdowns
    if (e.target.closest('#user-menu-button')) {
        isProfileOpen = !isProfileOpen;
        document.getElementById('profile-dropdown').classList.toggle('hidden', !isProfileOpen);
        document.getElementById('notification-dropdown').classList.add('hidden'); 
        isNotificationOpen = false;
        return;
    }
    if (e.target.closest('#notification-button')) {
        isNotificationOpen = !isNotificationOpen;
        document.getElementById('notification-dropdown').classList.toggle('hidden', !isNotificationOpen);
        document.getElementById('profile-dropdown').classList.add('hidden'); 
        isProfileOpen = false;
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
        
        if (target.dataset.courseId === 'back') currentCourseView = null;
        else if (target.dataset.courseId) currentCourseView = target.dataset.courseId;

        document.querySelectorAll('[data-page]').forEach(l => l.classList.remove('bg-blue-700', 'text-white'));
        document.querySelectorAll(`[data-page="${page}"]`).forEach(l => l.classList.add('bg-blue-700', 'text-white'));

        if (page === 'Dashboard') renderDashboard();
        else if (page === 'Courses') renderFacultyCourses();
        else if (page === 'Schedule') renderFacultySchedule();
        else if (page === 'Grades') renderFacultyGrades();
        else if (page === 'Submissions') renderSubmissions();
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

// Logout
const logout = () => { 
    localStorage.removeItem('currentUser'); 
    window.location.href = 'logout.php'; 
};
document.getElementById('sign-out-link').addEventListener('click', logout);
document.getElementById('mobile-sign-out-link').addEventListener('click', logout);

// Modal Close Events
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
async function initFacultyData() {
    try {
        await updateNotifications();
        await updateMessageBadge();
        renderDashboard();
    } catch (error) {
        console.error('Error initializing faculty data:', error);
    }
}

// Start the application
updateUserInfo();
renderNavLinks();
initFacultyData();