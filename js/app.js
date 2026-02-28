// Global variables to track initial loading
let hasFetchedData = false;

// State Management
const state = {
    currentRoute: 'onboarding',
    lecturers: [],
    tickets: [],
    students: null
};

// DOM Elements
const elements = {
    sidebar: document.getElementById('sidebar'),
    openSidebarBtn: document.getElementById('open-sidebar'),
    closeSidebarBtn: document.getElementById('close-sidebar'),
    mobileOverlay: document.getElementById('mobile-overlay'),
    navLinks: document.querySelectorAll('.nav-link'),
    appContent: document.getElementById('app-content'),
    pageTitle: document.getElementById('page-title'),
    ticketCount: document.getElementById('nav-ticket-count')
};

// Utility Functions
const updateTicketCount = () => {
    const openTickets = state.tickets.filter(t => t.status === 'Open').length;
    elements.ticketCount.textContent = openTickets;
    elements.ticketCount.style.display = openTickets > 0 ? 'inline-block' : 'none';
};

// Router Logic
const router = {
    init: async () => {
        elements.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const route = link.dataset.route;
                if (route) {
                    router.navigate(route);
                    if (window.innerWidth < 1024) closeSidebar();
                }
            });
        });

        // Preload Data from DB on first load
        try {
            const [lecRes, tktRes, stuRes] = await Promise.all([
                fetch('api/get_lecturers.php').then(res => res.json()),
                fetch('api/get_tickets.php').then(res => res.json()),
                fetch('api/get_students.php').then(res => res.json())
            ]);

            if (lecRes && lecRes.success) {
                state.lecturers = lecRes.data;
            }
            if (tktRes && tktRes.success) {
                state.tickets = tktRes.data;
            }
            if (stuRes && stuRes.success) {
                state.students = stuRes.data;
            }
            hasFetchedData = true;
        } catch (error) {
            console.error("Error fetching data:", error);
        }

        // Initial render
        updateTicketCount();
        router.navigate(state.currentRoute);
    },

    navigate: (route) => {
        state.currentRoute = route;

        // Update active nav link
        elements.navLinks.forEach(link => {
            if (link.dataset.route === route) {
                link.classList.add('active-nav-link');
            } else {
                link.classList.remove('active-nav-link');
            }
        });

        // Add exit animation class if content exists
        if (elements.appContent.children.length > 0) {
            elements.appContent.innerHTML = '';
        }

        // Render new view
        setTimeout(() => {
            let viewHtml = '';
            let title = '';

            switch (route) {
                case 'onboarding':
                    viewHtml = views.onboarding();
                    title = 'Lecturer Onboarding';
                    break;
                case 'lecturers':
                    viewHtml = views.lecturers();
                    title = 'Lecturers Analytics';
                    break;
                case 'students':
                    viewHtml = views.students();
                    title = 'Students Analytics';
                    break;
                case 'support':
                    viewHtml = views.support();
                    title = 'Support Ticketing';
                    break;
            }

            elements.pageTitle.textContent = title;
            elements.appContent.innerHTML = viewHtml;

            // Add view transition
            const contentChild = elements.appContent.firstElementChild;
            if (contentChild) {
                contentChild.classList.add('animate-fade-in');
            }

            // Initialize scripts for specific views
            if (route === 'onboarding') initOnboardingForm();
            if (route === 'lecturers') initLecturersTable();
            if (route === 'students') initStudentsView();
            if (route === 'support') initSupportForm();

        }, 50);
    }
};

// Sidebar Logic
const openSidebar = () => {
    elements.sidebar.classList.remove('-translate-x-full');
    elements.mobileOverlay.classList.remove('hidden');
    // slight delay to allow display:block to apply before animating opacity
    setTimeout(() => {
        elements.mobileOverlay.classList.remove('opacity-0');
        elements.mobileOverlay.classList.add('opacity-100');
    }, 10);
};

const closeSidebar = () => {
    elements.sidebar.classList.add('-translate-x-full');
    elements.mobileOverlay.classList.remove('opacity-100');
    elements.mobileOverlay.classList.add('opacity-0');
    setTimeout(() => {
        elements.mobileOverlay.classList.add('hidden');
    }, 300); // match transition duration
};

elements.openSidebarBtn.addEventListener('click', openSidebar);
elements.closeSidebarBtn.addEventListener('click', closeSidebar);
elements.mobileOverlay.addEventListener('click', closeSidebar);

// Views HTML Templates
const views = {
    onboarding: () => `
        <div class="max-w-3xl mx-auto">
            <div class="mb-8">
                <h2 class="text-3xl font-heading font-bold text-white mb-2">Add New Lecturer</h2>
                <p class="text-slate-400">Invite a new lecturer to the FRED platform by filling out their details below.</p>
            </div>
            
            <div class="glass-card rounded-2xl p-6 lg:p-8 relative overflow-hidden">
                <!-- Decorative element -->
                <div class="absolute top-0 right-0 w-32 h-32 bg-brand-green opacity-10 rounded-full blur-[40px] -mr-10 -mt-10"></div>
                
                <form id="onboarding-form" class="space-y-6 relative z-10">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        
                        <!-- Full Name -->
                        <div class="space-y-2">
                            <label for="fullName" class="block text-sm font-medium text-slate-300">Full Name <span class="text-brand-green">*</span></label>
                            <div class="relative">
                                <i class="fa-regular fa-user absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"></i>
                                <input type="text" id="fullName" name="fullName" placeholder="e.g. Dr. Jane Doe" class="w-full bg-brand-dark/50 border border-brand-border rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-brand-green focus:ring-1 focus:ring-brand-green outline-none transition-all" required>
                            </div>
                            <p class="text-xs text-red-500 hidden" id="err-fullName">Please enter a valid full name.</p>
                        </div>

                        <!-- Email Address -->
                        <div class="space-y-2">
                            <label for="email" class="block text-sm font-medium text-slate-300">Email Address <span class="text-brand-green">*</span></label>
                            <div class="relative">
                                <i class="fa-regular fa-envelope absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"></i>
                                <input type="email" id="email" name="email" placeholder="jane@univ.edu" class="w-full bg-brand-dark/50 border border-brand-border rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-brand-green focus:ring-1 focus:ring-brand-green outline-none transition-all" required>
                            </div>
                            <p class="text-xs text-red-500 hidden" id="err-email">Please enter a valid email address.</p>
                        </div>

                        <!-- Phone Number -->
                        <div class="space-y-2">
                            <label for="phone" class="block text-sm font-medium text-slate-300">Phone Number <span class="text-brand-green">*</span></label>
                            <div class="relative">
                                <i class="fa-solid fa-phone absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm"></i>
                                <input type="tel" id="phone" name="phone" placeholder="+234 800 000 0000" class="w-full bg-brand-dark/50 border border-brand-border rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-brand-green focus:ring-1 focus:ring-brand-green outline-none transition-all" required>
                            </div>
                            <p class="text-xs text-red-500 hidden" id="err-phone">Please enter a valid phone number.</p>
                        </div>

                        <!-- Department/Subject Area -->
                        <div class="space-y-2">
                            <label for="department" class="block text-sm font-medium text-slate-300">Department <span class="text-brand-green">*</span></label>
                            <div class="relative">
                                <i class="fa-solid fa-building-columns absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm"></i>
                                <select id="department" name="department" class="w-full bg-brand-dark/50 border border-brand-border rounded-lg py-2.5 pl-10 pr-4 text-white focus:border-brand-green focus:ring-1 focus:ring-brand-green outline-none transition-all appearance-none cursor-pointer" required>
                                    <option value="" disabled selected>Select a department</option>
                                    <option value="Computer Science">Computer Science</option>
                                    <option value="Engineering">Engineering</option>
                                    <option value="Mathematics">Mathematics</option>
                                    <option value="Physics">Physics</option>
                                    <option value="Biology">Biology</option>
                                    <option value="Business">Business</option>
                                </select>
                                <i class="fa-solid fa-chevron-down absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none text-xs"></i>
                            </div>
                            <p class="text-xs text-red-500 hidden" id="err-department">Please select a department.</p>
                        </div>
                    </div>

                    <div class="pt-4 flex items-center justify-end gap-4 border-t border-white/5">
                        <button type="button" class="px-5 py-2.5 rounded-lg font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors">Cancel</button>
                        <button type="submit" id="submit-btn" class="px-6 py-2.5 rounded-lg font-medium text-brand-darker bg-brand-green hover:bg-[#32e612] shadow-[0_0_15px_rgba(56, 241, 123,0.3)] hover:shadow-[0_0_20px_rgba(56, 241, 123,0.5)] transition-all flex items-center justify-center gap-2 min-w-[140px]">
                            <span>Onboard Lecturer</span>
                            <i class="fa-solid fa-arrow-right"></i>
                        </button>
                    </div>
                </form>

                <!-- Success State Overlay (Hidden by default) -->
                <div id="success-overlay" class="absolute inset-0 bg-brand-card/95 backdrop-blur-md z-20 flex flex-col items-center justify-center hidden opacity-0 transition-opacity duration-300 rounded-2xl">
                    <div class="w-20 h-20 bg-brand-green/20 rounded-full flex items-center justify-center mb-6 animate-[pulse_2s_infinite]">
                        <div class="w-14 h-14 bg-brand-green rounded-full flex items-center justify-center text-brand-darker shadow-[0_0_20px_rgba(56, 241, 123,0.6)]">
                            <i class="fa-solid fa-check text-2xl font-bold"></i>
                        </div>
                    </div>
                    <h3 class="text-2xl font-heading font-bold text-white mb-2">Lecturer Added!</h3>
                    <p class="text-slate-400 text-center max-w-sm mb-8">An invitation email has been sent to the new lecturer to set up their account.</p>
                    <button id="add-another-btn" class="px-6 py-2.5 rounded-lg font-medium text-white border border-brand-border hover:border-brand-green hover:bg-brand-green/10 transition-all">
                        Add Another Lecturer
                    </button>
                </div>
            </div>
        </div>
    `,
    lecturers: () => `
        <div class="space-y-6">
            <div class="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between mb-2">
                <div>
                    <h2 class="text-3xl font-heading font-bold text-white mb-2">Lecturers Overview</h2>
                    <p class="text-slate-400">Manage and view analytics for all onboarded lecturers.</p>
                </div>
                <button onclick="router.navigate('onboarding')" class="px-4 py-2 bg-brand-green/20 text-brand-green border border-brand-green/50 rounded-lg hover:bg-brand-green hover:text-white transition-all flex items-center gap-2">
                    <i class="fa-solid fa-plus"></i> New Lecturer
                </button>
            </div>

            <!-- KPI Cards -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div class="glass-card rounded-2xl p-6 relative overflow-hidden group">
                    <div class="absolute -right-6 -top-6 w-24 h-24 bg-brand-green/10 rounded-full blur-[20px] group-hover:bg-brand-green/20 transition-all"></div>
                    <div class="flex items-center justify-between mb-4 relative z-10">
                        <p class="text-slate-400 font-medium">Total Lecturers</p>
                        <div class="w-10 h-10 rounded-lg bg-brand-green/10 text-brand-green flex items-center justify-center">
                            <i class="fa-solid fa-users text-lg"></i>
                        </div>
                    </div>
                    <h3 class="text-4xl font-heading font-bold text-white relative z-10" id="kpi-total-lecturers">0</h3>
                    <p class="text-sm text-brand-green mt-2 relative z-10"><i class="fa-solid fa-arrow-trend-up"></i> +12% this month</p>
                </div>
                <div class="glass-card rounded-2xl p-6 relative overflow-hidden group">
                    <div class="absolute -right-6 -top-6 w-24 h-24 bg-brand-green/10 rounded-full blur-[20px] group-hover:bg-brand-green/20 transition-all"></div>
                    <div class="flex items-center justify-between mb-4 relative z-10">
                        <p class="text-slate-400 font-medium">Active Departments</p>
                        <div class="w-10 h-10 rounded-lg bg-brand-green/10 text-brand-green flex items-center justify-center">
                            <i class="fa-solid fa-building-columns text-lg"></i>
                        </div>
                    </div>
                    <h3 class="text-4xl font-heading font-bold text-white relative z-10">6</h3>
                    <p class="text-sm text-brand-green mt-2 relative z-10">Across 3 faculties</p>
                </div>
                <div class="glass-card rounded-2xl p-6 relative overflow-hidden group">
                    <div class="absolute -right-6 -top-6 w-24 h-24 bg-blue-500/10 rounded-full blur-[20px] group-hover:bg-blue-500/20 transition-all"></div>
                    <div class="flex items-center justify-between mb-4 relative z-10">
                        <p class="text-slate-400 font-medium">Avg. Rating</p>
                        <div class="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                            <i class="fa-solid fa-star text-lg"></i>
                        </div>
                    </div>
                    <h3 class="text-4xl font-heading font-bold text-white relative z-10">4.8</h3>
                    <p class="text-sm text-blue-400 mt-2 relative z-10">Based on student feedback</p>
                </div>
            </div>

            <!-- Data Table -->
            <div class="glass-card rounded-2xl border-none overflow-hidden mt-8 flex flex-col">
                <div class="p-6 border-b border-brand-border flex flex-col sm:flex-row gap-4 justify-between items-center bg-brand-dark/50">
                    <h3 class="text-lg font-heading font-semibold text-white">Lecturers Directory</h3>
                    <div class="relative w-full sm:w-72">
                        <i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"></i>
                        <input type="text" id="lecturer-search" placeholder="Search by name or email..." class="w-full bg-brand-darker border border-brand-border rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green transition-all text-white">
                    </div>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-sm whitespace-nowrap">
                        <thead class="text-xs text-slate-400 uppercase bg-brand-darker/50">
                            <tr>
                                <th scope="col" class="px-6 py-4 font-semibold">Name</th>
                                <th scope="col" class="px-6 py-4 font-semibold">Department</th>
                                <th scope="col" class="px-6 py-4 font-semibold">Join Date</th>
                                <th scope="col" class="px-6 py-4 font-semibold">Status</th>
                                <th scope="col" class="px-6 py-4 font-semibold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody id="lecturers-table-body" class="divide-y divide-brand-border/50">
                            <!-- Rows injected via JS -->
                        </tbody>
                    </table>
                </div>
                <div class="p-4 border-t border-brand-border flex items-center justify-between bg-brand-dark/50 text-sm text-slate-400">
                    <span id="lecturers-showing-text">Showing 5 entries</span>
                    <div class="flex gap-1">
                        <button class="px-3 py-1 rounded bg-brand-dark hover:bg-brand-border hover:text-white transition-colors disabled:opacity-50" disabled>Prev</button>
                        <button class="px-3 py-1 rounded bg-brand-green text-white">1</button>
                        <button class="px-3 py-1 rounded bg-brand-dark hover:bg-brand-border hover:text-white transition-colors disabled:opacity-50" disabled>Next</button>
                    </div>
                </div>
            </div>
        </div>
    `,
    students: () => `
        <div class="space-y-6">
            <div class="mb-4">
                <h2 class="text-3xl font-heading font-bold text-white mb-2">Students Analytics</h2>
                <p class="text-slate-400">Track student engagement, registrations, and platform usage.</p>
            </div>

            <!-- Metrics Grid -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <!-- Card 1 -->
                <div class="glass-card rounded-2xl p-6 relative overflow-hidden group">
                    <div class="absolute -right-6 -bottom-6 w-24 h-24 bg-brand-green/10 rounded-full blur-[20px] group-hover:bg-brand-green/20 transition-all"></div>
                    <div class="flex items-center gap-4 mb-4">
                        <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-green to-purple-900 flex items-center justify-center text-white shadow-[0_0_15px_rgba(56, 241, 123,0.3)]">
                            <i class="fa-solid fa-graduation-cap text-xl"></i>
                        </div>
                        <div>
                            <p class="text-slate-400 text-sm font-medium">Total Registered</p>
                            <h3 class="text-2xl font-heading font-bold text-white" id="metric-total-reg">...</h3>
                        </div>
                    </div>
                    <div class="w-full bg-brand-darker rounded-full h-1.5 mt-4">
                        <div class="bg-brand-green h-1.5 rounded-full" style="width: 85%"></div>
                    </div>
                    <p class="text-xs text-slate-500 mt-2">85% of target goal</p>
                </div>
                
                <!-- Card 2 -->
                <div class="glass-card rounded-2xl p-6 relative overflow-hidden group">
                    <div class="absolute -right-6 -bottom-6 w-24 h-24 bg-brand-green/10 rounded-full blur-[20px] group-hover:bg-brand-green/20 transition-all"></div>
                    <div class="flex items-center gap-4 mb-4">
                        <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-[#38F17B] to-green-900 flex items-center justify-center text-brand-darker shadow-[0_0_15px_rgba(56, 241, 123,0.3)]">
                            <i class="fa-solid fa-user-check text-xl"></i>
                        </div>
                        <div>
                            <p class="text-slate-400 text-sm font-medium">Active Users</p>
                            <h3 class="text-2xl font-heading font-bold text-white" id="metric-active-users">...</h3>
                        </div>
                    </div>
                    <div class="flex items-center gap-2 mt-4 text-sm">
                        <span class="text-brand-green bg-brand-green/10 px-2 py-0.5 rounded flex items-center gap-1">
                            <i class="fa-solid fa-arrow-up text-xs"></i> 24%
                        </span>
                        <span class="text-slate-500">vs last week</span>
                    </div>
                </div>

                <!-- Card 3 -->
                <div class="glass-card rounded-2xl p-6 relative overflow-hidden group">
                    <div class="absolute -right-6 -bottom-6 w-24 h-24 bg-blue-500/10 rounded-full blur-[20px] group-hover:bg-blue-500/20 transition-all"></div>
                    <div class="flex items-center gap-4 mb-4">
                        <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-900 flex items-center justify-center text-white shadow-[0_0_15px_rgba(59,130,246,0.3)]">
                            <i class="fa-solid fa-clock text-xl"></i>
                        </div>
                        <div>
                            <p class="text-slate-400 text-sm font-medium">Avg. Session Time</p>
                            <h3 class="text-2xl font-heading font-bold text-white" id="metric-avg-session">...</h3>
                        </div>
                    </div>
                    <div class="flex items-center gap-2 mt-4 text-sm">
                        <span class="text-brand-green bg-brand-green/10 px-2 py-0.5 rounded flex items-center gap-1">
                            <i class="fa-solid fa-arrow-up text-xs"></i> 5m
                        </span>
                        <span class="text-slate-500">vs last week</span>
                    </div>
                </div>

                <!-- Card 4 -->
                <div class="glass-card rounded-2xl p-6 relative overflow-hidden group">
                    <div class="absolute -right-6 -bottom-6 w-24 h-24 bg-pink-500/10 rounded-full blur-[20px] group-hover:bg-pink-500/20 transition-all"></div>
                    <div class="flex items-center gap-4 mb-4">
                        <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-pink-900 flex items-center justify-center text-white shadow-[0_0_15px_rgba(236,72,153,0.3)]">
                            <i class="fa-solid fa-book-open text-xl"></i>
                        </div>
                        <div>
                            <p class="text-slate-400 text-sm font-medium">Course Completion</p>
                            <h3 class="text-2xl font-heading font-bold text-white" id="metric-course-comp">...</h3>
                        </div>
                    </div>
                    <div class="w-full bg-brand-darker rounded-full h-1.5 mt-4">
                        <div class="bg-pink-500 h-1.5 rounded-full" id="metric-course-bar" style="width: 0%"></div>
                    </div>
                </div>
            </div>

            <!-- Engagement Chart & Recent Activity -->
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
                <div class="lg:col-span-2 glass-card rounded-2xl p-6">
                    <h3 class="text-lg font-heading font-semibold text-white mb-6">Weekly Engagement Heatmap</h3>
                    <div class="flex items-end gap-2 h-64 border-b border-l border-brand-border/50 pb-2 pl-2">
                        <!-- CSS Chart Columns -->
                        <div class="flex-1 bg-brand-darker hover:bg-brand-dark transition-colors rounded-t-lg relative group">
                            <div class="absolute bottom-0 w-full bg-brand-green/80 group-hover:bg-brand-green transition-all rounded-t-lg" style="height: 40%"></div>
                            <span class="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-brand-dark text-xs p-1 rounded transition-opacity">Mon</span>
                        </div>
                        <div class="flex-1 bg-brand-darker hover:bg-brand-dark transition-colors rounded-t-lg relative group">
                            <div class="absolute bottom-0 w-full bg-brand-green/80 group-hover:bg-brand-green transition-all rounded-t-lg" style="height: 65%"></div>
                            <span class="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-brand-dark text-xs p-1 rounded transition-opacity">Tue</span>
                        </div>
                        <div class="flex-1 bg-brand-darker hover:bg-brand-dark transition-colors rounded-t-lg relative group">
                            <div class="absolute bottom-0 w-full bg-brand-green/80 group-hover:bg-brand-green transition-all rounded-t-lg shadow-[0_0_10px_rgba(56, 241, 123,0.5)]" style="height: 90%"></div>
                            <span class="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-brand-dark text-xs p-1 rounded transition-opacity text-brand-green">Wed</span>
                        </div>
                        <div class="flex-1 bg-brand-darker hover:bg-brand-dark transition-colors rounded-t-lg relative group">
                            <div class="absolute bottom-0 w-full bg-brand-green/80 group-hover:bg-brand-green transition-all rounded-t-lg" style="height: 55%"></div>
                            <span class="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-brand-dark text-xs p-1 rounded transition-opacity">Thu</span>
                        </div>
                        <div class="flex-1 bg-brand-darker hover:bg-brand-dark transition-colors rounded-t-lg relative group">
                            <div class="absolute bottom-0 w-full bg-brand-green/80 group-hover:bg-brand-green transition-all rounded-t-lg" style="height: 75%"></div>
                            <span class="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-brand-dark text-xs p-1 rounded transition-opacity">Fri</span>
                        </div>
                        <div class="flex-1 bg-brand-darker hover:bg-brand-dark transition-colors rounded-t-lg relative group">
                            <div class="absolute bottom-0 w-full bg-brand-green/40 group-hover:bg-brand-green/60 transition-all rounded-t-lg" style="height: 30%"></div>
                            <span class="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-brand-dark text-xs p-1 rounded transition-opacity">Sat</span>
                        </div>
                        <div class="flex-1 bg-brand-darker hover:bg-brand-dark transition-colors rounded-t-lg relative group">
                            <div class="absolute bottom-0 w-full bg-brand-green/40 group-hover:bg-brand-green/60 transition-all rounded-t-lg" style="height: 25%"></div>
                            <span class="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-brand-dark text-xs p-1 rounded transition-opacity">Sun</span>
                        </div>
                    </div>
                </div>

                <div class="glass-card rounded-2xl p-6">
                    <h3 class="text-lg font-heading font-semibold text-white mb-6">Recent Registrations</h3>
                    <div class="space-y-4" id="recent-students-list">
                        <div class="text-center py-4 text-slate-500 text-sm"><i class="fa-solid fa-circle-notch fa-spin"></i> Loading...</div>
                    </div>
                    <button class="w-full mt-6 py-2 rounded-lg border border-brand-border text-sm text-slate-300 hover:text-white hover:bg-white/5 transition-colors">View All Students</button>
                </div>
            </div>
        </div>
    `,
    support: () => `
        <div class="animate-fade-in text-white">Support coming soon...</div>
    `
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    router.init();
});

// View Specific Logic: Onboarding
function initOnboardingForm() {
    const form = document.getElementById('onboarding-form');
    const submitBtn = document.getElementById('submit-btn');
    const successOverlay = document.getElementById('success-overlay');
    const addAnotherBtn = document.getElementById('add-another-btn');

    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Basic Client-Side Validation
        const name = document.getElementById('fullName').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const dept = document.getElementById('department').value;

        let isValid = true;

        if (name.length < 3) {
            document.getElementById('err-fullName').classList.remove('hidden');
            isValid = false;
        } else {
            document.getElementById('err-fullName').classList.add('hidden');
        }

        if (!/^\S+@\S+\.\S+$/.test(email)) {
            document.getElementById('err-email').classList.remove('hidden');
            isValid = false;
        } else {
            document.getElementById('err-email').classList.add('hidden');
        }

        if (phone.length < 10) {
            document.getElementById('err-phone').classList.remove('hidden');
            isValid = false;
        } else {
            document.getElementById('err-phone').classList.add('hidden');
        }

        if (!dept) {
            document.getElementById('err-department').classList.remove('hidden');
            isValid = false;
        } else {
            document.getElementById('err-department').classList.add('hidden');
        }

        if (isValid) {
            // Loading state
            const originalBtnText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Processing...';
            submitBtn.disabled = true;

            // API Call
            fetch('api/add_lecturer.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, phone, department: dept })
            })
                .then(res => res.json())
                .then(data => {
                    if (data.success) {
                        // Update state
                        state.lecturers.unshift({
                            id: data.id,
                            name: name,
                            email: email,
                            dept: dept,
                            joinDate: new Date().toISOString().split('T')[0],
                            status: 'active'
                        });

                        // Show Success State
                        successOverlay.classList.remove('hidden');
                        setTimeout(() => {
                            successOverlay.classList.remove('opacity-0');
                            successOverlay.classList.add('opacity-100');
                        }, 10);

                        // Reset form
                        form.reset();
                    } else {
                        alert("Error: " + data.error);
                    }
                })
                .catch(err => {
                    console.error("Error adding lecturer", err);
                    alert("Failed to add lecturer.");
                })
                .finally(() => {
                    submitBtn.innerHTML = originalBtnText;
                    submitBtn.disabled = false;
                });
        }
    });

    addAnotherBtn.addEventListener('click', () => {
        successOverlay.classList.remove('opacity-100');
        successOverlay.classList.add('opacity-0');
        setTimeout(() => {
            successOverlay.classList.add('hidden');
        }, 300);
    });
}

// View Specific Logic: Lecturers Table
function initLecturersTable() {
    const tableBody = document.getElementById('lecturers-table-body');
    const searchInput = document.getElementById('lecturer-search');
    const totalKpi = document.getElementById('kpi-total-lecturers');
    const showingText = document.getElementById('lecturers-showing-text');

    if (!tableBody) return;

    // Update KPI
    if (totalKpi) totalKpi.textContent = state.lecturers.length;

    const renderTable = (data) => {
        tableBody.innerHTML = '';
        if (data.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="5" class="px-6 py-8 text-center text-slate-500">No lecturers found matching your criteria.</td></tr>';
            showingText.textContent = 'Showing 0 entries';
            return;
        }

        showingText.textContent = `Showing ${data.length} entries`;

        data.forEach(lecturer => {
            const row = document.createElement('tr');
            row.className = 'hover:bg-brand-dark/30 transition-colors group';
            row.innerHTML = `
                <td class="px-6 py-4">
                    <div class="flex items-center gap-3">
                        <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(lecturer.name)}&background=1e293b&color=fff" class="w-8 h-8 rounded-full border border-brand-border group-hover:border-brand-green transition-colors">
                        <div>
                            <p class="font-medium text-white">${lecturer.name}</p>
                            <p class="text-xs text-slate-400">${lecturer.email}</p>
                        </div>
                    </div>
                </td>
                <td class="px-6 py-4">
                    <span class="px-2.5 py-1 rounded-full text-xs font-medium bg-white/5 border border-white/10 text-slate-300">
                        ${lecturer.dept}
                    </span>
                </td>
                <td class="px-6 py-4 text-slate-400 text-sm">
                    ${new Date(lecturer.joinDate).toLocaleDateString()}
                </td>
                <td class="px-6 py-4">
                    <span class="status-badge ${lecturer.status === 'active' ? 'status-active text-brand-green' : 'status-closed text-slate-400'} text-xs font-medium">
                        ${lecturer.status.charAt(0).toUpperCase() + lecturer.status.slice(1)}
                    </span>
                </td>
                <td class="px-6 py-4 text-right">
                    <button class="text-slate-500 hover:text-brand-green p-2 transition-colors" title="Edit">
                        <i class="fa-regular fa-pen-to-square text-sm"></i>
                    </button>
                    <button class="text-slate-500 hover:text-red-400 p-2 transition-colors" title="Delete">
                        <i class="fa-regular fa-trash-can text-sm"></i>
                    </button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    };

    // Initial Render
    renderTable(state.lecturers);

    // Search Logic
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            const filtered = state.lecturers.filter(l =>
                l.name.toLowerCase().includes(term) ||
                l.email.toLowerCase().includes(term)
            );
            renderTable(filtered);
        });
    }
}

// View Specific Logic: Students Analytics
function initStudentsView() {
    const listContainer = document.getElementById('recent-students-list');
    if (!state.students || !listContainer) return;

    // Render Metrics
    document.getElementById('metric-total-reg').textContent = state.students.metrics.totalRegistered.toLocaleString();
    document.getElementById('metric-active-users').textContent = state.students.metrics.activeUsers.toLocaleString();
    document.getElementById('metric-avg-session').textContent = state.students.metrics.avgSessionTime;
    document.getElementById('metric-course-comp').textContent = state.students.metrics.courseCompletion;
    document.getElementById('metric-course-bar').style.width = state.students.metrics.courseCompletion;

    // Render Recent Registrations
    listContainer.innerHTML = '';

    if (state.students.recent.length === 0) {
        listContainer.innerHTML = '<p class="text-sm text-slate-500 text-center">No recent students.</p>';
        return;
    }

    state.students.recent.forEach(student => {
        // Just rotating some background colors for the avatars visually
        const colors = ['1e293b', '064e3b', '312e81', '4c1d95', '831843'];
        const randomColor = colors[student.id % colors.length];

        const item = document.createElement('div');
        item.className = 'flex items-center gap-3';
        item.innerHTML = `
            <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(student.initials)}&background=${randomColor}&color=fff" class="w-10 h-10 rounded-full shadow-sm" alt="avatar">
            <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-white truncate">${student.name}</p>
                <p class="text-xs text-slate-400 truncate">${student.course} (${student.year})</p>
            </div>
            <span class="text-xs text-slate-500 whitespace-nowrap">${student.timeAgo}</span>
        `;
        listContainer.appendChild(item);
    });
}

// View Specific Logic: Support Tickets
function initSupportForm() {
    const form = document.getElementById('support-form');
    const tableBody = document.getElementById('tickets-table-body');
    const submitBtn = document.getElementById('ticket-submit-btn');

    if (!form || !tableBody) return;

    const renderTable = () => {
        tableBody.innerHTML = '';
        if (state.tickets.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="5" class="px-6 py-8 text-center text-slate-500">No support tickets found.</td></tr>';
            return;
        }

        // Sort by date roughly
        // We'll map through them to keep the original index for updating
        let ticketsArr = state.tickets.slice().reverse();

        ticketsArr.forEach((ticket) => {
            const originalIndex = state.tickets.findIndex(t => t.id === ticket.id);
            const row = document.createElement('tr');
            row.className = 'hover:bg-brand-dark/30 transition-colors group';
            row.innerHTML = `
                <td class="px-6 py-4 font-medium text-white">${ticket.id}</td>
                <td class="px-6 py-4 text-slate-300">${ticket.email}</td>
                <td class="px-6 py-4 text-slate-300 truncate max-w-[200px]" title="${ticket.title}">${ticket.title}</td>
                <td class="px-6 py-4">
                    <span class="status-badge ${ticket.status === 'Open' ? 'status-active text-brand-green' : 'status-closed text-slate-400'} text-xs font-medium">
                        ${ticket.status}
                    </span>
                </td>
                <td class="px-6 py-4 text-slate-400 text-sm border-b-0 flex items-center justify-between">
                    <span>${ticket.date}</span>
                    ${ticket.status === 'Open' ? `<button onclick="closeTicket('${ticket.id}', ${originalIndex})" class="text-xs bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white px-2 py-1 rounded transition-colors delay-75 shadow-sm ml-2">Close</button>` : `<span class="px-2 py-1 ml-2 text-xs text-slate-600"><i class="fa-solid fa-check"></i></span>`}
                </td>
            `;
            tableBody.appendChild(row);
        });
    };

    renderTable();

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const email = document.getElementById('ticket-email').value.trim();
        const category = document.getElementById('ticket-category').value;
        const desc = document.getElementById('ticket-desc').value.trim();

        if (email && category && desc) {
            const originalBtnText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Submitting...';
            submitBtn.disabled = true;

            fetch('api/add_ticket.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, category, description: desc })
            })
                .then(res => res.json())
                .then(data => {
                    if (data.success) {
                        const newTicket = {
                            id: data.id,
                            email: email,
                            title: data.title,
                            status: 'Open',
                            date: new Date().toISOString().split('T')[0]
                        };

                        // Unshift to put it at the very top (or reverse sorts later)
                        state.tickets.push(newTicket);
                        updateTicketCount();
                        renderTable();

                        form.reset();
                    } else {
                        alert("Error: " + data.error);
                    }
                })
                .catch(error => {
                    console.error("Error submitting ticket", error);
                    alert("Failed to submit ticket.");
                })
                .finally(() => {
                    submitBtn.innerHTML = originalBtnText;
                    submitBtn.disabled = false;
                });
        }
    });
}

// Make closeTicket global so inline onclick can access it
window.closeTicket = function (ticketId, index) {
    if (!confirm('Are you sure you want to close this ticket?')) return;

    fetch('api/update_ticket.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: ticketId, status: 'Closed' })
    })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                // Mutate state
                state.tickets[index].status = 'Closed';
                updateTicketCount();
                renderTable(); // Re-render rows
            } else {
                alert("Failed to close ticket: " + data.error);
            }
        })
        .catch(err => {
            console.error(err);
            alert("Error updating ticket.");
        });
};
