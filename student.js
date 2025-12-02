import { ICONS, renderTable, renderSelect, calculateGWA, showCustomAlert, parseTimeRange, checkConflict, MAX_UNITS, MIN_UNITS } from './data.js';

// Try to get user from PHP session first, then localStorage
let currentUser = window.phpUserData || JSON.parse(localStorage.getItem('currentUser'));

if (!currentUser || currentUser.role !== 'student') {
    console.log('No valid student user found, redirecting...');
    window.location.href = 'index.html';
}

console.log('Current user:', currentUser);

// Global state
let currentAY = "2023-2024";
let currentSem = "2";
let pendingEnrollCourseId = null;
let courseSearchTerm = "";
let allCourses = [];
let isProfileOpen = false;
let isNotificationOpen = false;
let currentMessageFolder = 'inbox';
let openedMessage = null;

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

async function fetchCourses() {
    try {
        const data = await apiFetch('get_courses.php');
        if (data.success) {
            allCourses = data.courses.map(course => ({
                ...course,
                slots: {
                    current: course.current_slots,
                    max: course.max_slots
                }
            }));
            return allCourses;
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

// Replace your current fetchTuition function with this:
async function fetchTuition() {
    try {
        const data = await apiFetch(`get_tuition.php?student_id=${currentUser.id}&academic_year=${currentAY}&semester=${currentSem}`);
        return data.success ? data.tuition : { assessment_per_unit: 500.00, miscellaneous: 3500.00 };
    } catch (error) {
        console.error('Error fetching tuition:', error);
        return { assessment_per_unit: 500.00, miscellaneous: 3500.00 };
    }
}

async function fetchEnrollments() {
    try {
        const data = await apiFetch(`get_enrollments.php?student_id=${currentUser.id}&academic_year=${currentAY}&semester=${currentSem}`);
        return data.success ? data.enrolled_courses : [];
    } catch (error) {
        console.error('Error fetching enrollments:', error);
        return [];
    }
}

async function fetchGrades() {
    try {
        const data = await apiFetch(`student_api.php?action=get_grades&student_id=${currentUser.id}&academic_year=${currentAY}&semester=${currentSem}`);
        return data.success ? data.grades : [];
    } catch (error) {
        console.error('Error fetching grades:', error);
        return [];
    }
}

async function fetchSchedule() {
    try {
        const data = await apiFetch(`get_schedule.php?student_id=${currentUser.id}&academic_year=${currentAY}&semester=${currentSem}`);
        return data.success ? data.schedule : [];
    } catch (error) {
        console.error('Error fetching schedule:', error);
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

async function fetchStudentStatus() {
    try {
        console.log('🔍 Fetching student status for:', currentUser.id);
        
        const response = await fetch('assess_student_status.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                student_id: currentUser.id,
                academic_year: currentAY,
                semester: currentSem
            })
        });
        
        const result = await response.json();
        console.log('📊 Status assessment result:', result);
        
        return result.success ? result : null;
    } catch (error) {
        console.error('❌ Error fetching student status:', error);
        return null;
    }
}

/**
 * Check if student can enroll in course based on prerequisites
 */
async function checkCoursePrerequisites(courseId) {
    // Get the currently selected semester
    const selectedSemester = document.getElementById('classes-sem') ? document.getElementById('classes-sem').value : '2';
    const selectedAcademicYear = document.getElementById('classes-ay') ? document.getElementById('classes-ay').value : '2023-2024';
    
    try {
        const response = await fetch('check_prerequisites.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                student_id: currentUser.id,
                course_id: courseId,
                academic_year: selectedAcademicYear,
                semester: selectedSemester  // Use selected semester
            })
        });
        
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error checking prerequisites:', error);
        return { canEnroll: true, failedPrerequisites: [] };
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
    const links = ["Dashboard", "Classes", "Schedule", "Grades"];
    const html = links.map(link => `<a href="#" class="nav-link flex items-center text-blue-200 hover:bg-blue-500/50 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors" data-page="${link}">${ICONS[link] || ''} ${link}</a>`).join('');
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
        
        const notificationList = document.getElementById('notification-list');
        if (notificationList) {
            notificationList.innerHTML = notifs.filter(n => !n.read).slice(0, 5).map(n => `
                <div class="p-4 hover:bg-gray-50 border-b border-gray-100 transition cursor-pointer notification-item">
                    <p class="text-sm text-gray-800 font-medium">${n.text}</p>
                    <span class="text-xs text-blue-600 mt-1 block hover:underline mark-read-btn" data-id="${n.id}">Mark read</span>
                </div>
            `).join('') || '<p class="p-4 text-sm text-gray-500 text-center">No unread notifications.</p>';

            // Add event listeners for mark read buttons
            notificationList.querySelectorAll('.mark-read-btn').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    const id = e.currentTarget.dataset.id;
                    console.log('Mark read clicked for ID:', id);
                    
                    const success = await markNotificationAsRead(id);
                    if (success) {
                        await updateNotifications(); // Refresh notifications
                        await updateMessageBadge(); // Update badge if needed
                    }
                });
            });
        }
    } catch (error) {
        console.error('Error updating notifications:', error);
    }
}

async function markNotificationAsRead(notificationId) {
    try {
        console.log('Marking notification as read:', notificationId);
        
        const response = await fetch('mark_notification_read.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ notification_id: parseInt(notificationId) }) // Ensure it's a number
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

// Page Renderers
async function renderDashboard() {
    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    
    try {
        // Fetch weather and news data
        const [weatherData, newsData] = await Promise.all([
            fetchWeatherData(),
            fetchCampusNews()
        ]);

        // Weather Widget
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
                        <p class="text-lg text-gray-500">Welcome, ${currentUser.name}</p>
                    </div>
                </div>
            </div>
        `;

        // Student Manual Widget
        const manualWidget = `
            <div class="bg-white rounded-lg shadow-lg p-6 mb-6 interactive-card-hover border-l-4 border-blue-600">
                <div class="flex items-center justify-between">
                    <div>
                        <h3 class="text-xl font-bold text-gray-800">Student Manual</h3>
                        <p class="text-gray-600 text-sm mt-1">Access university policies, code of conduct, and guidelines.</p>
                    </div>
                    <button id="download-manual-btn" class="bg-blue-600 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-700 flex items-center">
                        <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V7a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                        </svg>
                        Download PDF
                    </button>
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

        // CAMPUS NEWS SECTION - EXACT COPY FROM FACULTY PORTAL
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

        // COMBINE ALL SECTIONS
        pageContent.innerHTML = weatherWidget + manualWidget + videoWidget + newsSection;
        
        // Add event listener
        document.getElementById('download-manual-btn').addEventListener('click', () => { 
            showCustomAlert("Downloading Student Manual PDF...", "success"); 
        });
        
    } catch (error) {
        console.error('Error rendering dashboard:', error);
        // Fallback content with campus news structure
        pageContent.innerHTML = `
            ${weatherWidget}
            ${manualWidget}
            ${videoWidget}
            <div class="bg-white rounded-lg shadow-lg p-6">
                <h3 class="text-xl font-semibold text-gray-800 mb-4">Campus News</h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div class="bg-white rounded-lg shadow-lg overflow-hidden flex flex-col interactive-card-hover group border border-gray-200">
                        <img src="assets/images/news-default.jpg" alt="Campus News" class="h-48 w-full object-cover">
                        <div class="p-4 flex-grow">
                            <h4 class="font-newspaper text-lg font-semibold text-gray-800 group-hover:text-blue-600 transition">Welcome to New Academic Year</h4>
                            <p class="text-sm text-gray-600 mt-2">The university welcomes all students to the new academic year with exciting opportunities.</p>
                            <p class="text-xs text-gray-400 mt-2">${today}</p>
                        </div>
                    </div>
                    <div class="bg-white rounded-lg shadow-lg overflow-hidden flex flex-col interactive-card-hover group border border-gray-200">
                        <img src="assets/images/news-default.jpg" alt="Campus News" class="h-48 w-full object-cover">
                        <div class="p-4 flex-grow">
                            <h4 class="font-newspaper text-lg font-semibold text-gray-800 group-hover:text-blue-600 transition">Research Symposium Announcement</h4>
                            <p class="text-sm text-gray-600 mt-2">Join us for the annual research symposium showcasing innovative projects.</p>
                            <p class="text-xs text-gray-400 mt-2">${today}</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('download-manual-btn').addEventListener('click', () => { 
            showCustomAlert("Downloading Student Manual PDF...", "success"); 
        });
    }
}

async function renderStudentClasses() {
    try {
        const [enrolledCourses, tuitionData, courses, statusData] = await Promise.all([
            fetchEnrollments(),
            fetchTuition(),
            fetchCourses(),
            fetchStudentStatus()
        ]);

        const totalUnits = enrolledCourses.reduce((sum, courseId) => {
            const course = courses.find(c => c.id === courseId);
            return sum + (course?.units || 0);
        }, 0);

        // ENHANCED STATUS HEADER WITH REGULAR/IRREGULAR CLASSIFICATION
        const studentStatus = statusData?.status || 'Regular';
        const isIrregular = statusData?.is_irregular || false;
        
        const statusHeader = `
            <div class="bg-${isIrregular ? 'orange' : 'blue'}-50 border-l-4 border-${isIrregular ? 'orange' : 'blue'}-600 p-4 mb-6 flex justify-between items-center">
                <div>
                    <p class="text-sm font-bold text-${isIrregular ? 'orange' : 'blue'}-900 uppercase tracking-wide">Enrollment Status: ${studentStatus}</p>
                    <p class="text-2xl font-bold ${totalUnits > MAX_UNITS ? 'text-red-600' : 'text-gray-800'}">${totalUnits} / ${MAX_UNITS} Units</p>
                    <p class="text-xs ${totalUnits > MAX_UNITS ? 'text-red-600 font-semibold' : 'text-gray-500'}">
                        ${totalUnits > MAX_UNITS ? '⚠️ Exceeded maximum units!' : `Minimum Required: ${MIN_UNITS} Units`}
                    </p>
                    ${isIrregular ? `
                        <div class="mt-2 p-2 bg-orange-100 border border-orange-300 rounded">
                            <p class="text-orange-800 text-sm font-semibold">Irregular Student Status</p>
                            <p class="text-orange-700 text-xs">Due to failed prerequisites/corequisites</p>
                        </div>
                    ` : ''}
                </div>
                <div class="text-right">
                    <p class="text-sm text-gray-600">Subjects Enrolled: <span class="font-bold ${totalUnits > MAX_UNITS ? 'text-red-600' : 'text-blue-900'}">${enrolledCourses.length}</span></p>
                    ${totalUnits > MAX_UNITS ? '<p class="text-xs text-red-600 font-semibold mt-1">Please drop some courses</p>' : ''}
                </div>
            </div>`;

        // FILTERS FOR ACADEMIC YEAR AND SEMESTER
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
                <select id="classes-ay" class="border p-2 rounded text-sm bg-white focus:ring-blue-500 focus:border-blue-500">
                    ${ayOptions}
                </select>
                <select id="classes-sem" class="border p-2 rounded text-sm bg-white focus:ring-blue-500 focus:border-blue-500">
                    ${semOptions}
                </select>
            </div>
        `;

        // BATCH ENROLLMENT INTERFACE WITH FILTERS
        const batchEnrollmentInterface = `
            <div class="bg-white rounded-lg shadow-lg p-6 mb-6">
                <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                    <h3 class="text-2xl font-bold text-gray-800">Course Enrollment</h3>
                    <div class="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                        ${filters}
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
                                Enroll Selected
                            </button>
                        </div>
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
                    <div class="text-center py-8 col-span-3">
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
        `;

        // Enrolled courses table
        const enrolledRows = enrolledCourses.map(courseId => {
            const course = courses.find(c => c.id === courseId);
            return course ? [
                course.id,
                course.title,
                `${course.units}`,
                course.schedule,
                course.room,
                course.faculty
            ] : [];
        }).filter(row => row.length > 0);

        const enrolledTable = enrolledRows.length ? 
            renderTable(["Code", "Title", "Units", "Schedule", "Room", "Faculty"], enrolledRows) :
            `<p class="text-gray-500 text-center py-4">No enrolled courses found for ${currentAY} ${currentSem === '1' ? '1st Semester' : '2nd Semester'}.</p>`;

        // Tuition calculation
        const tuitionFee = parseFloat(totalUnits) * parseFloat(tuitionData.assessment_per_unit);
        const miscellaneous = parseFloat(tuitionData.miscellaneous);
        const totalDue = tuitionFee + miscellaneous;
        const tuitionDetails = `
            <div class="space-y-3">
                <div class="flex justify-between text-sm">
                    <span class="text-gray-600">Enrolled Units</span>
                    <span class="font-bold ${totalUnits > MAX_UNITS ? 'text-red-600' : 'text-gray-800'}">${totalUnits}</span>
                </div>
                <div class="flex justify-between text-sm">
                    <span class="text-gray-600">Tuition Fee</span>
                    <span class="font-medium">₱${tuitionFee.toLocaleString()}</span>
                </div>
                <div class="flex justify-between text-sm">
                    <span class="text-gray-600">Miscellaneous</span>
                    <span class="font-medium">₱${tuitionData.miscellaneous.toLocaleString()}</span>
                </div>
                <hr class="my-2 border-gray-200">
                <div class="flex justify-between text-lg font-bold text-blue-700">
                    <span>Total Due</span>
                    <span>₱${totalDue.toLocaleString()}</span>
                </div>
            </div>`;

        // Build the main content
        let mainContent = `
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div class="lg:col-span-3">
                    <div class="bg-white rounded-lg shadow-lg p-6 mb-6">
                        <div class="flex justify-between items-center mb-4">
                            <h3 class="text-lg font-semibold text-gray-800">My Enrolled Classes</h3>
                            <div class="flex space-x-2">
                                <select id="enrolled-ay" class="border p-2 rounded text-sm bg-white focus:ring-blue-500 focus:border-blue-500">
                                    ${ayOptions}
                                </select>
                                <select id="enrolled-sem" class="border p-2 rounded text-sm bg-white focus:ring-blue-500 focus:border-blue-500">
                                    ${semOptions}
                                </select>
                            </div>
                        </div>
                        ${enrolledTable}
                    </div>
                </div>
                <div class="lg:col-span-2">${batchEnrollmentInterface}</div>
                <div class="lg:col-span-1">
                    <div class="bg-white rounded-lg shadow-lg p-6">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4">Tuition Assessment</h3>
                        ${tuitionDetails}
                    </div>
                </div>
            </div>
        `;

        // Add failed requirements display if irregular
        if (isIrregular && statusData.failed_requirements && statusData.failed_requirements.length > 0) {
            const failedReqsSection = `
                <div class="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
                    <h4 class="font-bold text-orange-800 mb-2">Failed Prerequisites/Corequisites</h4>
                    <div class="space-y-2">
                        ${statusData.failed_requirements.map(req => `
                            <div class="text-sm text-orange-700">
                                <span class="font-semibold">${req.current_course}</span>: ${req.reason}
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
            
            // Combine status header, failed requirements, and main content
            pageContent.innerHTML = statusHeader + failedReqsSection + mainContent;
        } else {
            // Regular student - just show status header and main content
            pageContent.innerHTML = statusHeader + mainContent;
        }

        // Load courses with checkboxes
        renderCoursesWithCheckboxes(courses, enrolledCourses);
        setupEnrollmentHandlers();

        // ADD EVENT LISTENERS FOR FILTERS
        document.getElementById('classes-ay').addEventListener('change', (e) => { 
            currentAY = e.target.value; 
            renderStudentClasses(); 
        });
        
        document.getElementById('classes-sem').addEventListener('change', (e) => { 
            currentSem = e.target.value; 
            renderStudentClasses(); 
        });

        document.getElementById('enrolled-ay').addEventListener('change', (e) => { 
            currentAY = e.target.value; 
            renderStudentClasses(); 
        });
        
        document.getElementById('enrolled-sem').addEventListener('change', (e) => { 
            currentSem = e.target.value; 
            renderStudentClasses(); 
        });

    } catch (error) {
        console.error('Error rendering student classes:', error);
        showCustomAlert('Error loading classes data', 'error');
    }
}

async function renderCoursesWithCheckboxes(courses, enrolledCourses) {
    const coursesList = document.getElementById('courses-list');
    const noCoursesMessage = document.getElementById('no-courses-message');

    if (!courses || courses.length === 0) {
        coursesList.classList.add('hidden');
        noCoursesMessage.classList.remove('hidden');
        return;
    }

    coursesList.classList.remove('hidden');
    noCoursesMessage.classList.add('hidden');

    const enrolledCourseIds = enrolledCourses;
    
    // Check prerequisites for all courses
    const coursesWithPrerequisites = await Promise.all(
        courses.map(async (course) => {
            const prerequisiteCheck = await checkCoursePrerequisites(course.id);
            return {
                ...course,
                canEnroll: prerequisiteCheck.canEnroll,
                failedPrerequisites: prerequisiteCheck.failedPrerequisites || []
            };
        })
    );
    
    const coursesHtml = coursesWithPrerequisites.map(course => {
        const isEnrolled = enrolledCourseIds.includes(course.id);
        const isFull = course.current_slots >= course.max_slots;
        const hasFailedPrerequisites = !course.canEnroll || course.failedPrerequisites.length > 0;
        const canEnroll = !isEnrolled && !isFull && !hasFailedPrerequisites;

        return `
            <div class="border rounded-lg p-4 transition-all duration-200 ${
                isEnrolled ? 'bg-green-50 border-green-200' : 
                hasFailedPrerequisites ? 'bg-red-50 border-red-200 cursor-not-allowed' :
                isFull ? 'bg-gray-50 border-gray-200' : 
                'bg-white border-gray-200 hover:shadow-md hover:border-blue-300 cursor-pointer'
            }">
                <div class="flex items-start space-x-3">
                    ${canEnroll ? `
                        <input type="checkbox" 
                               value="${course.id}" 
                               data-units="${course.units}"
                               class="course-checkbox mt-1 h-5 w-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500">
                    ` : `
                        <input type="checkbox" 
                               disabled
                               class="mt-1 h-5 w-5 text-gray-400 rounded border-gray-300 cursor-not-allowed">
                    `}
                    
                    <div class="flex-1 min-w-0">
                        <div class="flex justify-between items-start mb-2">
                            <h4 class="font-bold text-lg ${hasFailedPrerequisites ? 'text-red-800' : 'text-gray-900'} truncate">${course.id}</h4>
                            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                isEnrolled ? 'bg-green-100 text-green-800' :
                                hasFailedPrerequisites ? 'bg-red-100 text-red-800' :
                                isFull ? 'bg-red-100 text-red-800' :
                                'bg-blue-100 text-blue-800'
                            }">
                                ${isEnrolled ? 'Enrolled' : 
                                 hasFailedPrerequisites ? 'Failed Prereq' :
                                 isFull ? 'Full' : 
                                 `${course.units} units`}
                            </span>
                        </div>
                        
                        <h5 class="font-semibold ${hasFailedPrerequisites ? 'text-red-700' : 'text-gray-800'} mb-2">${course.title}</h5>
                        
                        ${hasFailedPrerequisites && course.failedPrerequisites.length > 0 ? `
                            <div class="bg-red-100 border border-red-300 rounded p-2 mb-3">
                                <p class="text-red-700 text-sm font-semibold">Cannot Enroll - Failed Prerequisites:</p>
                                ${course.failedPrerequisites.map(prereq => `
                                    <p class="text-red-600 text-xs mt-1">${prereq.message}</p>
                                `).join('')}
                                <p class="text-red-600 text-xs mt-2 font-semibold">You must retake and pass the failed prerequisites first.</p>
                            </div>
                        ` : ''}
                        
                        <div class="space-y-1 text-sm ${hasFailedPrerequisites ? 'text-red-600' : 'text-gray-600'}">
                            <div class="flex items-center">
                                <svg class="w-4 h-4 mr-2 ${hasFailedPrerequisites ? 'text-red-500' : 'text-gray-400'}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                </svg>
                                ${course.schedule || 'Schedule TBA'}
                            </div>
                            <div class="flex items-center">
                                <svg class="w-4 h-4 mr-2 ${hasFailedPrerequisites ? 'text-red-500' : 'text-gray-400'}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                </svg>
                                ${course.room || 'Room TBA'}
                            </div>
                            <div class="flex items-center">
                                <svg class="w-4 h-4 mr-2 ${hasFailedPrerequisites ? 'text-red-500' : 'text-gray-400'}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                                </svg>
                                ${course.faculty || 'Faculty TBA'}
                            </div>
                        </div>
                        
                        <div class="mt-3 flex justify-between items-center">
                            <span class="text-xs ${hasFailedPrerequisites ? 'text-red-500' : 'text-gray-500'}">
                                Slots: <span class="${course.current_slots >= course.max_slots ? 'text-red-500 font-semibold' : 'text-green-500'}">
                                    ${course.current_slots}/${course.max_slots}
                                </span>
                            </span>
                            ${!canEnroll ? `
                                <span class="text-xs ${
                                    isEnrolled ? 'text-green-600' : 
                                    hasFailedPrerequisites ? 'text-red-600 font-semibold' : 
                                    'text-red-600'
                                } font-medium">
                                    ${isEnrolled ? 'Already enrolled' : 
                                     hasFailedPrerequisites ? 'Failed prerequisites' : 
                                     'Course full'}
                                </span>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    coursesList.innerHTML = coursesHtml;
    updateEnrollmentSummary();
}

function setupEnrollmentHandlers() {
    // Select All
    document.getElementById('select-all-btn').addEventListener('click', () => {
        document.querySelectorAll('.course-checkbox').forEach(checkbox => {
            checkbox.checked = true;
        });
        updateEnrollmentSummary();
    });

    // Deselect All
    document.getElementById('deselect-all-btn').addEventListener('click', () => {
        document.querySelectorAll('.course-checkbox').forEach(checkbox => {
            checkbox.checked = false;
        });
        updateEnrollmentSummary();
    });

    // Enroll Selected
    document.getElementById('enroll-selected-btn').addEventListener('click', enrollSelectedCourses);

    // Update summary when checkboxes change
    document.addEventListener('change', (e) => {
        if (e.target.classList.contains('course-checkbox')) {
            updateEnrollmentSummary();
        }
    });
}

function updateEnrollmentSummary() {
    const selectedCheckboxes = document.querySelectorAll('.course-checkbox:checked');
    const selectedCount = selectedCheckboxes.length;
    const totalUnits = Array.from(selectedCheckboxes).reduce((total, checkbox) => {
        return total + parseInt(checkbox.dataset.units || 0);
    }, 0);

    const summary = document.getElementById('enrollment-summary');
    const selectedCountEl = document.getElementById('selected-count');
    const totalUnitsEl = document.getElementById('total-units');
    const unitWarning = document.getElementById('unit-warning');

    if (selectedCount > 0) {
        summary.classList.remove('hidden');
        selectedCountEl.textContent = selectedCount;
        totalUnitsEl.textContent = totalUnits;

        // Show warning if over unit limit
        if (totalUnits > 24) {
            unitWarning.classList.remove('hidden');
            totalUnitsEl.classList.add('text-red-600', 'font-semibold');
        } else {
            unitWarning.classList.add('hidden');
            totalUnitsEl.classList.remove('text-red-600', 'font-semibold');
        }
    } else {
        summary.classList.add('hidden');
    }
}

async function enrollSelectedCourses() {
    const selectedCheckboxes = document.querySelectorAll('.course-checkbox:checked');
    const selectedCourseIds = Array.from(selectedCheckboxes).map(cb => cb.value);
    const totalUnits = Array.from(selectedCheckboxes).reduce((total, checkbox) => {
        return total + parseInt(checkbox.dataset.units || 0);
    }, 0);

    // Get the currently selected semester from the filter dropdowns
    const selectedSemester = document.getElementById('classes-sem') ? document.getElementById('classes-sem').value : '2';
    const selectedAcademicYear = document.getElementById('classes-ay') ? document.getElementById('classes-ay').value : '2023-2024';

    if (selectedCourseIds.length === 0) {
        showCustomAlert('Please select at least one course to enroll', 'error');
        return;
    }

    if (totalUnits > 24) {
        showCustomAlert(`Cannot enroll in selected courses. Total units (${totalUnits}) exceeds the maximum limit of 24 units.`, 'error');
        return;
    }

    // Show confirmation modal with correct semester info
    const confirmed = await showEnrollmentConfirmation(selectedCourseIds, totalUnits, selectedSemester);
    if (!confirmed) return;

    try {
        const response = await fetch('enroll.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                student_id: currentUser.id,
                course_ids: selectedCourseIds,
                academic_year: selectedAcademicYear,
                semester: selectedSemester  // Use the selected semester, not hardcoded
            })
        });
        
        const result = await response.json();
        
        if (result.success || result.partial_success) {
            let message = '';
            
            if (result.successful_enrollments.length > 0) {
                message += `✅ Successfully enrolled in ${result.successful_enrollments.length} course(s):\n`;
                result.successful_enrollments.forEach(course => {
                    message += `• ${course.course_id} - ${course.course_title} (${course.units} units)\n`;
                });
                message += `\nTotal units: ${result.new_total_units}/24\n`;
            }
            
            if (result.failed_enrollments.length > 0) {
                message += `\n❌ Failed to enroll in ${result.failed_enrollments.length} course(s):\n`;
                result.failed_enrollments.forEach(course => {
                    message += `• ${course.course_id}: ${course.error}\n`;
                });
            }

            if (result.status_assessment) {
                message += `\n📊 Student Status: ${result.status_assessment.status}`;
                if (result.status_assessment.is_irregular) {
                    message += ` (Irregular)`;
                }
            }

            showCustomAlert(message, result.failed_enrollments.length > 0 ? 'warning' : 'success');
            
            // Refresh the courses list
            setTimeout(() => {
                renderStudentClasses();
            }, 2000);
            
        } else {
            showCustomAlert(result.message, 'error');
        }
    } catch (error) {
        console.error('Error enrolling in courses:', error);
        showCustomAlert('Error enrolling in courses', 'error');
    }
}

function showEnrollmentConfirmation(courseIds, totalUnits, semester = '2') {
    return new Promise((resolve) => {
        const semesterText = semester === '1' ? '1st Semester' : '2nd Semester';
        
        // Create confirmation modal
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[200] p-4';
        modal.innerHTML = `
            <div class="bg-white rounded-lg shadow-xl w-full max-w-md">
                <div class="p-6">
                    <h3 class="text-lg font-bold text-gray-900 mb-2">Confirm Enrollment</h3>
                    <p class="text-gray-600 text-sm mb-4">You are about to enroll in ${courseIds.length} course(s) with a total of ${totalUnits} units for <strong>${semesterText}</strong>.</p>
                    <p class="text-xs text-gray-500 mb-4">This will bring your total to <span class="font-semibold">${totalUnits} out of 24 maximum units</span>.</p>
                    <div class="flex justify-end space-x-3">
                        <button id="cancel-enroll-confirm" class="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition">Cancel</button>
                        <button id="confirm-enroll-confirm" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition">Confirm Enrollment</button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        document.getElementById('cancel-enroll-confirm').addEventListener('click', () => {
            document.body.removeChild(modal);
            resolve(false);
        });

        document.getElementById('confirm-enroll-confirm').addEventListener('click', () => {
            document.body.removeChild(modal);
            resolve(true);
        });
    });
}



async function renderStudentSchedule() {
    try {
        const schedule = await fetchSchedule();
        
        const rows = schedule.map(course => [
            course.code,
            course.title,
            course.schedule,
            course.room,
            course.faculty
        ]);
        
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

        pageContent.innerHTML = `
            <div class="bg-white rounded-lg shadow-lg p-6 space-y-6">
                <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <h3 class="text-lg font-semibold text-gray-800">My Class Schedule</h3>
                    <div class="flex space-x-2 items-center">
                        <select id="schedule-ay" class="border p-2 rounded text-sm">${ayOptions}</select>
                        <select id="schedule-sem" class="border p-2 rounded text-sm">${semOptions}</select>
                    </div>
                </div>
                ${rows.length ? renderTable(["Code", "Title", "Schedule", "Room", "Faculty"], rows) : '<p class="text-gray-500 text-center py-4">No schedule found for this term.</p>'}
            </div>
        `;
        
        document.getElementById('schedule-ay').addEventListener('change', (e) => { 
            currentAY = e.target.value; 
            renderStudentSchedule(); 
        });
        
        document.getElementById('schedule-sem').addEventListener('change', (e) => { 
            currentSem = e.target.value; 
            renderStudentSchedule(); 
        });
        
    } catch (error) {
        console.error('Error in renderStudentSchedule:', error);
        pageContent.innerHTML = `
            <div class="bg-white rounded-lg shadow-lg p-6">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">My Class Schedule</h3>
                <p class="text-red-500">Error loading schedule: ${error.message}</p>
            </div>
        `;
    }
}

async function renderStudentGrades() {
    try {
        const grades = await fetchGrades();
        
        const processedGrades = grades.map(g => {
            const course = allCourses.find(c => c.id === g.course_id);
            return {
                code: g.course_id,
                title: course?.title || g.course_id,
                prelim: g.prelim,
                midterm: g.midterm,
                finals: g.finals,
                lastUpdated: g.last_updated
            };
        }).filter(g => g.prelim !== null || g.midterm !== null || g.finals !== null);

        const rows = processedGrades.map(g => {
            const formatGrade = (grade) => {
                if (grade === null || grade === undefined || grade === '') return '-';
                const numGrade = Number(grade);
                return !isNaN(numGrade) ? numGrade.toFixed(2) : '-';
            };
            
            const getGradeColor = (grade) => {
                if (grade === null || grade === undefined || grade === '') return 'text-gray-500';
                const numGrade = Number(grade);
                if (numGrade <= 1.5) return 'text-green-600 font-semibold';
                if (numGrade <= 2.5) return 'text-blue-600';
                if (numGrade <= 3.0) return 'text-yellow-600';
                return 'text-red-600 font-semibold';
            };
            
            const prelimColor = getGradeColor(g.prelim);
            const midtermColor = getGradeColor(g.midterm);
            const finalsColor = getGradeColor(g.finals);
            
            return [
                g.code, 
                g.title, 
                `<span class="${prelimColor}">${formatGrade(g.prelim)}</span>`, 
                `<span class="${midtermColor}">${formatGrade(g.midterm)}</span>`, 
                `<span class="${finalsColor}">${formatGrade(g.finals)}</span>`,
                g.lastUpdated ? new Date(g.lastUpdated).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                }) : 'Not updated'
            ];
        });
        
        const finalGrades = processedGrades
            .map(g => g.finals)
            .filter(grade => grade !== null && grade !== undefined && grade !== '')
            .map(grade => Number(grade))
            .filter(grade => !isNaN(grade));
        
        const gwa = finalGrades.length > 0 ? calculateGWA(finalGrades) : 'N/A';
        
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

        pageContent.innerHTML = `
            <div id="printable-area" class="bg-white rounded-lg shadow-lg p-6 space-y-6">
                <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4">
                     <div><h3 class="text-lg font-semibold text-gray-800">Grade Report</h3><p class="text-sm text-gray-500">${currentUser.name} (${currentUser.id})</p></div>
                     <div class="flex space-x-2 items-center no-print">
                        <div class="bg-green-100 text-green-800 px-3 py-1 rounded font-bold text-sm mr-2">GWA: ${gwa}</div>
                        <select id="grade-ay" class="border p-2 rounded text-sm bg-white">${ayOptions}</select>
                        <select id="grade-sem" class="border p-2 rounded text-sm bg-white">${semOptions}</select>
                        <button id="print-grades" class="bg-gray-800 text-white p-2 rounded hover:bg-gray-700">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path>
                            </svg>
                        </button>
                     </div>
                </div>
                ${rows.length ? renderTable(["Code", "Title", "Prelim", "Midterm", "Finals", "Last Updated"], rows) : '<p class="text-gray-500 text-center py-4">No grades found for this term.</p>'}
            </div>`;
            
        document.getElementById('grade-ay').addEventListener('change', (e) => { currentAY = e.target.value; renderStudentGrades(); });
        document.getElementById('grade-sem').addEventListener('change', (e) => { currentSem = e.target.value; renderStudentGrades(); });
        document.getElementById('print-grades').addEventListener('click', () => window.print());
        
    } catch (error) {
        console.error('Error in renderStudentGrades:', error);
        pageContent.innerHTML = `
            <div class="bg-white rounded-lg shadow-lg p-6">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">My Grades</h3>
                <div class="bg-red-50 border border-red-200 rounded-lg p-4">
                    <p class="text-red-700 font-medium">Error loading grades</p>
                    <p class="text-red-600 text-sm mt-1">${error.message}</p>
                </div>
            </div>
        `;
    }
}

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

// Add helper functions to student.js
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

function renderProfile(isEditing = false) {
    const user = currentUser;
    const fields = [
        { label: "Full Name", value: user.name, id: "name", type: "text" },
        { label: "ID Number", value: user.id, id: "id", type: "text", readonly: true },
        { label: "Email", value: user.email, id: "email", type: "email" },
        { label: "Course", value: user.course, id: "course", type: "text", readonly: true },
        { label: "Year Level", value: user.year, id: "year", type: "text", readonly: true }
    ];
    
    const inputs = fields.map(f => `
        <div class="sm:col-span-1">
            <label for="edit-${f.id}" class="block text-sm font-medium text-gray-700">${f.label}</label>
            <input type="${f.type}" id="edit-${f.id}" value="${f.value}" class="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2 border focus:ring-blue-500" ${f.readonly||!isEditing?'readonly':''}>
        </div>
    `).join('');
    
    const imageSection = isEditing ? `
        <div class="relative group cursor-pointer" onclick="document.getElementById('p-avatar-upload').click()">
            <img id="p-avatar-preview" src="${user.avatar}" class="h-24 w-24 rounded-full border-4 border-white object-cover shadow-sm">
            <div class="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition">
                <span class="text-white text-xs font-bold">Change</span>
            </div>
            <input type="file" id="p-avatar-upload" class="hidden" accept="image/*">
        </div>
    ` : `<img src="${user.avatar}" class="h-24 w-24 rounded-full border-4 border-white object-cover shadow-sm">`;
    
    pageContent.innerHTML = `
        <div class="bg-white rounded-lg shadow-lg overflow-hidden">
            <div class="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 flex flex-col sm:flex-row items-center">
                <div class="mr-6">${imageSection}</div>
                <div class="text-white text-center sm:text-left">
                    <h2 class="text-2xl font-bold">${user.name}</h2>
                    <p class="text-blue-100">${user.email}</p>
                    <p class="text-sm font-medium bg-blue-800/50 inline-block px-3 py-1 rounded-full mt-2">${user.role.toUpperCase()}</p>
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
        document.getElementById('save-p').addEventListener('click', () => {
            currentUser.name = document.getElementById('edit-name').value; 
            currentUser.email = document.getElementById('edit-email').value;
            const newImg = document.getElementById('p-avatar-preview')?.dataset.newImage; 
            if(newImg) currentUser.avatar = newImg;
            localStorage.setItem('currentUser', JSON.stringify(currentUser)); 
            updateUserInfo(); 
            renderProfile(false); 
            showCustomAlert("Profile updated!", "success");
        });
        document.getElementById('cancel-p').addEventListener('click', () => renderProfile(false));
    } else {
        document.getElementById('edit-p').addEventListener('click', () => renderProfile(true));
    }
}

async function renderAllNotifications() {
    try {
        const notifs = await fetchNotifications();
        const list = notifs.map(n => `
            <li class="p-4 bg-white border-b hover:bg-gray-50 flex justify-between items-center">
                <div>
                    <p class="text-sm text-gray-800 font-medium">${n.text}</p>
                    <span class="text-xs text-gray-400 block mt-1">${n.time}</span>
                </div>
                ${!n.read ? 
                    `<button class="text-xs text-blue-600 font-bold hover:underline mark-read-btn" data-id="${n.id}">Mark read</button>` : 
                    '<span class="text-xs text-green-500">Read</span>'
                }
            </li>
        `).join('');
        
        pageContent.innerHTML = `
            <div class="bg-white rounded-lg shadow-lg p-6">
                <h3 class="text-xl font-bold mb-4 text-gray-800">All Notifications</h3>
                <ul class="divide-y divide-gray-100 border rounded-lg overflow-hidden">${list}</ul>
            </div>`;
            
        // Add event listeners for mark read buttons
        document.querySelectorAll('.mark-read-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const id = e.currentTarget.dataset.id;
                await markNotificationAsRead(id);
                await renderAllNotifications(); // Refresh the list
                await updateNotifications(); // Update the notification dropdown
            });
        });
    } catch (error) {
        console.error('Error rendering notifications:', error);
        pageContent.innerHTML = '<div class="text-red-500">Error loading notifications</div>';
    }
}

// Event Listeners
document.addEventListener('click', (e) => {
    // Message Icon
    if (e.target.closest('#messages-button')) {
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
        openedMessage = null;

        document.querySelectorAll('[data-page]').forEach(l => l.classList.remove('bg-blue-700', 'text-white'));
        document.querySelectorAll(`[data-page="${page}"]`).forEach(l => l.classList.add('bg-blue-700', 'text-white'));

        if (page === 'Dashboard') renderDashboard();
        else if (page === 'Classes') renderStudentClasses();
        else if (page === 'Schedule') renderStudentSchedule();
        else if (page === 'Grades') renderStudentGrades();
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

// Enrollment Confirmation
document.getElementById('cancel-enroll-btn').addEventListener('click', () => { 
    document.getElementById('enroll-confirm-modal').classList.add('hidden'); 
    pendingEnrollCourseId = null; 
});

document.getElementById('confirm-enroll-btn').addEventListener('click', async () => { 
    if(!pendingEnrollCourseId) {
        console.error('No pending course ID');
        return;
    }

    const btn = document.getElementById('confirm-enroll-btn');
    const originalText = btn.textContent;
    btn.textContent = 'Enrolling...';
    btn.disabled = true;

    try {
        const enrollmentData = { 
            student_id: currentUser.id, 
            course_id: pendingEnrollCourseId,
            academic_year: "2023-2024",
            semester: "2"
        };
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);
        
        const response = await fetch('enroll.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(enrollmentData),
            signal: controller.signal
        });

        clearTimeout(timeoutId);
        
        const responseText = await response.text();
        let result;
        try {
            result = JSON.parse(responseText);
        } catch (parseError) {
            throw new Error('Server returned invalid JSON');
        }
        
                if (result.success) {
    let successMessage = result.message || "Successfully enrolled!";
    
    // ADDED: Show student status if available
    if (result.student_status) {
        successMessage += ` (Status: ${result.student_status})`;
    }
    
    showCustomAlert(successMessage, "success"); 
    await fetchCourses(); // Refresh courses data
    if (pageTitle.textContent === 'Classes') {
        await renderStudentClasses(); // This will now show the updated status
    }
} else {
    // IMPROVED: Show prerequisite errors with better formatting
    if (result.message && result.message.includes('Prerequisite requirements')) {
        // Format the prerequisite error message
        const formattedMessage = result.message.replace(/\n/g, '<br>• ');
        showCustomAlert(formattedMessage, "error", 8000); // Longer display for complex errors
    } else {
        showCustomAlert(result.message || "Enrollment failed", "error");
    }
}
        
    } catch (error) {
        console.error('Enrollment error:', error);
        showCustomAlert("Connection error: " + error.message, "error");
    } finally {
        btn.textContent = originalText;
        btn.disabled = false;
        document.getElementById('enroll-confirm-modal').classList.add('hidden');
        pendingEnrollCourseId = null;
    }
});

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
async function initStudentData() {
    try {
        await fetchCourses();
        await updateNotifications();
        await updateMessageBadge();
        renderDashboard();
    } catch (error) {
        console.error('Error initializing student data:', error);
    }
}

// Start the application
updateUserInfo();
renderNavLinks();
initStudentData();