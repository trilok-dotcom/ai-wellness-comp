// AURA - AI Wellness Companion for Students
// =========================================

// State Management
let state = {
    // User data
    user: null,
    isCoachActive: false,
    isVoiceMuted: false,
    coachInterval: null,
    
    // Wellness data with default values
    wellness: {
        sleepHours: 7.5,
        waterGlasses: 0,
        mood: 'neutral',
        moodNotes: '',
        steps: 0,
        wakeTime: '08:00',
        sleepTime: '23:00',
        lastUpdated: null
    },
    
    // Chat messages
    messages: [
        { sender: 'aura', text: "Hi there! I'm Aura, your wellness companion. How can I help you today?" }
    ],
    
    // Activity log
    activityLog: [
        { time: getCurrentTime(), message: "Aura is ready. Log in to begin." }
    ]
};

// DOM Elements
const elements = {
    // Login Section
    loginSection: document.getElementById('login-section'),
    loginForm: document.getElementById('login-form'),
    emailInput: document.getElementById('email'),
    passwordInput: document.getElementById('password'),
    demoLoginBtn: document.getElementById('demo-login'),
    
    // Dashboard
    dashboard: document.getElementById('dashboard'),
    wellnessScore: document.getElementById('wellness-score'),
    logoutBtn: document.getElementById('logout-btn'),
    
    // Aura Coach
    startCoachBtn: document.getElementById('start-coach'),
    stopCoachBtn: document.getElementById('stop-coach'),
    muteVoiceBtn: document.getElementById('mute-voice'),
    
    // Sleep Card
    sleepValue: document.getElementById('sleep-value'),
    sleepInput: document.getElementById('sleep-input'),
    saveSleepBtn: document.getElementById('save-sleep'),
    
    // Water Card
    waterValue: document.getElementById('water-value'),
    addWaterBtn: document.getElementById('add-water'),
    resetWaterBtn: document.getElementById('reset-water'),
    
    // Mood Card
    currentMood: document.getElementById('current-mood'),
    moodSelect: document.getElementById('mood-select'),
    moodNotes: document.getElementById('mood-notes'),
    updateMoodBtn: document.getElementById('update-mood'),
    
    // Steps Card
    stepsValue: document.getElementById('steps-value'),
    stepsInput: document.getElementById('steps-input'),
    saveStepsBtn: document.getElementById('save-steps'),
    
    // Routine Card
    wakeTime: document.getElementById('wake-time'),
    sleepTime: document.getElementById('sleep-time'),
    saveRoutineBtn: document.getElementById('save-routine'),
    
    // Insights Card
    insightsText: document.getElementById('insights-text'),
    
    // Chat
    chatMessages: document.getElementById('chat-messages'),
    userMessage: document.getElementById('user-message'),
    sendMessageBtn: document.getElementById('send-message'),
    
    // Map
    locationInfo: document.getElementById('location-info'),
    
    // Activity Log
    activityLog: document.getElementById('activity-log'),
    clearLogBtn: document.getElementById('clear-log'),
    exportLogBtn: document.getElementById('export-log')
};

// Location information
const locationInfo = {
    hostel: "Your hostel is your home away from home. Make sure to keep it clean and organized for better mental clarity and relaxation.",
    library: "The library is a great place to study, but remember to take breaks. The 20-20-20 rule helps: every 20 minutes, look at something 20 feet away for 20 seconds.",
    counseling: "The counseling center offers professional support for stress, anxiety, and other concerns. It's okay to ask for help when you need it.",
    sports: "Regular physical activity can boost your mood and energy levels. Aim for at least 30 minutes of moderate exercise most days.",
    medical: "For any health concerns, the medical center is here to help. Don't ignore persistent symptoms.",
    cafeteria: "Eating balanced meals is important for energy and focus. Try to include protein, whole grains, and vegetables in your meals."
};

// Mood emoji mapping
const moodEmojis = {
    happy: '😄',
    neutral: '🙂',
    tired: '😴',
    stressed: '😣',
    sad: '😢'
};

// Mood display text
const moodDisplayText = {
    happy: 'Happy 😄',
    neutral: 'Neutral 🙂',
    tired: 'Tired 😴',
    stressed: 'Stressed 😣',
    sad: 'Sad 😢'
};

// Initialize the application
function init() {
    // Load saved state from localStorage
    loadState();
    
    // Set up event listeners
    setupEventListeners();
    
    // Initialize Firebase (placeholder)
    initializeFirebase();
    
    // Update UI with current state
    updateUI();
}

// Set up event listeners
function setupEventListeners() {
    // Signup Form
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignupSubmit);
    }

    // Google Signup/Login
    async function handleGoogleAuth() {
        try {
            const provider = new firebase.auth.GoogleAuthProvider();
            const result = await firebase.auth().signInWithPopup(provider);
            
            // This gives you a Google Access Token. You can use it to access the Google API.
            const credential = result.credential;
            const token = credential.accessToken;
            
            // The signed-in user info
            const user = result.user;
            
            // Check if this is a new user
            const userDoc = await db.collection('users').doc(user.uid).get();
            
            if (!userDoc.exists) {
                // Create user document in Firestore for new users
                await db.collection('users').doc(user.uid).set({
                    name: user.displayName,
                    email: user.email,
                    photoURL: user.photoURL,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                    lastLogin: firebase.firestore.FieldValue.serverTimestamp()
                });
                
                // Welcome message for new users
                addAuraMessage(`Welcome to Aura, ${user.displayName}! I'm here to help you stay on track with your wellness goals.`);
            } else {
                // Update last login time for returning users
                await db.collection('users').doc(user.uid).update({
                    lastLogin: firebase.firestore.FieldValue.serverTimestamp()
                });
            }
            
            return {
                success: true,
                user: {
                    uid: user.uid,
                    email: user.email,
                    name: user.displayName,
                    photoURL: user.photoURL
                }
            };
        } catch (error) {
            console.error("Google sign-in error:", error);
            return {
                success: false,
                error: error.message || "Failed to sign in with Google."
            };
        }
    }

    // Google Signup/Login button handlers
    const googleSignupBtn = document.getElementById('google-signup');
    if (googleSignupBtn) {
        googleSignupBtn.addEventListener('click', async () => {
            const result = await handleGoogleAuth();
            if (result.success) {
                onLoginSuccess(result.user);
            } else {
                alert(result.error || 'Failed to sign in with Google');
            }
        });
    }
    
    // Google Login handler (for login form)
    window.handleGoogleLogin = async function() {
        const result = await handleGoogleAuth();
        if (result.success) {
            onLoginSuccess(result.user);
        } else {
            alert(result.error || 'Failed to sign in with Google');
        }
    };

    // Show login form
    const showLoginLink = document.getElementById('show-login');
    if (showLoginLink) {
        showLoginLink.addEventListener('click', (e) => {
            e.preventDefault();
            // Hide signup form and show login form
            signupForm.closest('.form-container').innerHTML = `
                <h2>Login</h2>
                <form id="login-form">
                    <div class="form-group">
                        <label for="login-email">Email</label>
                        <input type="email" id="login-email" required>
                    </div>
                    <div class="form-group">
                        <label for="login-password">Password</label>
                        <input type="password" id="login-password" required>
                    </div>
                    <button type="submit" class="btn btn-primary">Login</button>
                    <div class="divider">or</div>
                    <button type="button" onclick="handleGoogleLogin()" class="btn btn-google">
                        <img src="https://www.google.com/favicon.ico" alt="Google" class="google-icon">
                        Continue with Google
                    </button>
                </form>
                <p class="auth-toggle">Don't have an account? <a href="#" id="show-signup">Sign up here</a></p>
            `;

            // Add event listener to the login form
            document.getElementById('login-form').addEventListener('submit', handleLoginSubmit);
            
            // Add click handler for the signup link
            document.getElementById('show-signup').addEventListener('click', (e) => {
                e.preventDefault();
                window.location.reload(); // Reload to show signup form again
            });
        });
    }
    
    // Logout
    if (elements.logoutBtn) {
        elements.logoutBtn.addEventListener('click', handleLogout);
    }
    
    // Aura Coach
    if (elements.startCoachBtn) {
        elements.startCoachBtn.addEventListener('click', startCoach);
    }
    
    if (elements.stopCoachBtn) {
        elements.stopCoachBtn.addEventListener('click', stopCoach);
    }
    
    if (elements.muteVoiceBtn) {
        elements.muteVoiceBtn.addEventListener('click', toggleVoice);
    }
    
    // Sleep
    if (elements.saveSleepBtn) {
        elements.saveSleepBtn.addEventListener('click', saveSleep);
    }
    
    // Water
    if (elements.addWaterBtn) {
        elements.addWaterBtn.addEventListener('click', addWater);
    }
    
    if (elements.resetWaterBtn) {
        elements.resetWaterBtn.addEventListener('click', resetWater);
    }
    
    // Mood
    if (elements.updateMoodBtn) {
        elements.updateMoodBtn.addEventListener('click', updateMood);
    }
    
    // Steps
    if (elements.saveStepsBtn) {
        elements.saveStepsBtn.addEventListener('click', saveSteps);
    }
    
    // Routine
    if (elements.saveRoutineBtn) {
        elements.saveRoutineBtn.addEventListener('click', saveRoutine);
    }
    
    // Chat
    if (elements.sendMessageBtn) {
        elements.sendMessageBtn.addEventListener('click', sendMessage);
    }
    
    if (elements.userMessage) {
        elements.userMessage.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
    }
    
    // Map Locations
    document.querySelectorAll('.map-location').forEach(button => {
        button.addEventListener('click', () => {
            const location = button.getAttribute('data-location');
            showLocationInfo(location);
        });
    });
    
    // Activity Log
    if (elements.clearLogBtn) {
        elements.clearLogBtn.addEventListener('click', clearActivityLog);
    }
    
    if (elements.exportLogBtn) {
        elements.exportLogBtn.addEventListener('click', exportData);
    }
}

// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyAy_80Tzzr6NT3l_eX_X3vfspJpdzM25QQ",
    authDomain: "aura-ai-7ce95.firebaseapp.com",
    projectId: "aura-ai-7ce95",
    storageBucket: "aura-ai-7ce95.appspot.com",
    messagingSenderId: "46388806730",
    appId: "1:46388806730:web:5cab4d62264ed6703712b3"
};

// Firebase Initialization
function initializeFirebase() {
    try {
        // Initialize Firebase
        firebase.initializeApp(firebaseConfig);
        
        // Initialize Firebase services
        const auth = firebase.auth();
        const db = firebase.firestore();
        
        // Make them available globally (temporary, for development)
        window.auth = auth;
        window.db = db;
        
        console.log("Firebase initialized successfully");
        
        // Set up auth state observer
        auth.onAuthStateChanged((user) => {
            if (user) {
                // User is signed in
                console.log("User is signed in:", user.email);
                if (typeof onLoginSuccess === 'function') {
                    onLoginSuccess({ 
                        uid: user.uid, 
                        email: user.email,
                        name: user.displayName || user.email.split('@')[0]
                    });
                }
            } else {
                // User is signed out
                console.log("No user is signed in");
            }
        });
        
        return true;
    } catch (error) {
        console.error("Firebase initialization error:", error);
        return false;
    }
}

// Auth Handlers
async function handleSignup(email, password, name) {
    try {
        // Create user with email and password
        const userCredential = await firebase.auth().createUserWithEmailAndPassword(email, password);
        
        // Update user profile with display name
        await userCredential.user.updateProfile({
            displayName: name
        });

        // Create user document in Firestore
        await db.collection('users').doc(userCredential.user.uid).set({
            name: name,
            email: email,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            lastLogin: firebase.firestore.FieldValue.serverTimestamp()
        });

        return { 
            success: true, 
            user: {
                uid: userCredential.user.uid,
                email: userCredential.user.email,
                name: name
            } 
        };
    } catch (error) {
        console.error("Signup error:", error);
        return { 
            success: false, 
            error: error.message || "Failed to create account. Please try again."
        };
    }
}

async function handleLogin(email, password) {
    try {
        const userCredential = await firebase.auth().signInWithEmailAndPassword(email, password);
        
        // Update last login time
        await db.collection('users').doc(userCredential.user.uid).update({
            lastLogin: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        return { 
            success: true, 
            user: {
                uid: userCredential.user.uid,
                email: userCredential.user.email,
                name: userCredential.user.displayName || userCredential.user.email.split('@')[0]
            } 
        };
    } catch (error) {
        console.error("Login error:", error);
        return { 
            success: false, 
            error: error.message || "Failed to sign in. Please check your credentials."
        };
    }
}

async function handleSignupSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    
    // Basic validation
    if (!name || !email || !password || !confirmPassword) {
        alert('Please fill in all fields');
        return;
    }
    
    if (password !== confirmPassword) {
        alert('Passwords do not match');
        return;
    }
    
    if (password.length < 6) {
        alert('Password must be at least 6 characters long');
        return;
    }
    
    try {
        const result = await handleSignup(email, password, name);
        if (result.success) {
            onLoginSuccess(result.user);
        } else {
            alert(result.error || 'Signup failed. Please try again.');
        }
    } catch (error) {
        console.error('Signup error:', error);
        alert('An error occurred during signup. Please try again.');
    }
}

async function handleLoginSubmit(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    
    if (!email || !password) {
        alert('Please enter both email and password');
        return;
    }
    
    try {
        const result = await handleLogin(email, password);
        if (result.success) {
            onLoginSuccess(result.user);
        } else {
            alert(result.error || 'Login failed. Please try again.');
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('An error occurred during login. Please try again.');
    }
}

function handleDemoLogin() {
    // Auto-fill demo credentials
    elements.emailInput.value = 'demo@aura.student';
    elements.passwordInput.value = 'password';
    
    // Trigger login
    const event = new Event('submit');
    elements.loginForm.dispatchEvent(event);
}

function onLoginSuccess(user) {
    state.user = user;
    state.activityLog.push({
        time: getCurrentTime(),
        message: `Welcome back, ${user.name || 'Student'}! Let's check in.`
    });
    
    // Show dashboard and hide login
    elements.loginSection.classList.add('hidden');
    elements.dashboard.classList.remove('hidden');
    
    // Update UI with user data
    updateUI();
    
    // Send welcome message
    setTimeout(() => {
        addAuraMessage("Welcome back! How are you feeling today? I'm here to help you stay on track with your wellness goals.");
    }, 500);
}

function handleLogout() {
    // In a real app, this would sign out from Firebase
    state.user = null;
    
    // Clear sensitive data
    elements.emailInput.value = '';
    elements.passwordInput.value = '';
    
    // Stop coach if running
    if (state.isCoachActive) {
        stopCoach();
    }
    
    // Reset UI
    elements.dashboard.classList.add('hidden');
    elements.loginSection.classList.remove('hidden');
    
    // Add logout message to log
    state.activityLog.push({
        time: getCurrentTime(),
        message: 'You have been logged out.'
    });
}

// Aura Coach Functions
function startCoach() {
    if (state.isCoachActive) return;
    
    state.isCoachActive = true;
    elements.startCoachBtn.disabled = true;
    elements.stopCoachBtn.disabled = false;
    
    // Start the coaching loop (runs every 30 seconds for demo purposes)
    state.coachInterval = setInterval(() => {
        checkWellnessAndCoach();
    }, 30000);
    
    // Initial check
    checkWellnessAndCoach();
    
    // Log activity
    logActivity('Aura Coach has been activated');
    addAuraMessage("I'll be checking in with you regularly to help you stay on track with your wellness goals. Let me know if you need anything!");
}

function stopCoach() {
    if (!state.isCoachActive) return;
    
    clearInterval(state.coachInterval);
    state.isCoachActive = false;
    elements.startCoachBtn.disabled = false;
    elements.stopCoachBtn.disabled = true;
    
    // Log activity
    logActivity('Aura Coach has been deactivated');
    addAuraMessage("I've paused my check-ins. You can always start them again when you're ready!");
}

function toggleVoice() {
    state.isVoiceMuted = !state.isVoiceMuted;
    elements.muteVoiceBtn.textContent = state.isVoiceMuted ? 'Unmute Voice' : 'Mute Voice';
    
    if (state.isVoiceMuted) {
        // Stop any ongoing speech
        window.speechSynthesis.cancel();
    }
    
    logActivity(`Voice ${state.isVoiceMuted ? 'muted' : 'unmuted'}`);
}

function checkWellnessAndCoach() {
    const { wellness } = state;
    let message = '';
    
    // Check sleep
    if (wellness.sleepHours < 6) {
        message = `I noticed you only slept ${wellness.sleepHours} hours last night. Try to get 7-9 hours for optimal health.`;
    } else if (wellness.sleepHours > 9) {
        message = `You slept ${wellness.sleepHours} hours. That's great for recovery, but make sure you're not oversleeping regularly.`;
    }
    
    // Check water
    if (wellness.waterGlasses < 3) {
        message = message ? `${message} Also, ` : '';
        message += `You've only had ${wellness.waterGlasses} glasses of water today. Try to drink at least 8 glasses a day!`;
    }
    
    // Check steps
    if (wellness.steps < 3000) {
        message = message ? `${message} ` : '';
        message += `You've taken ${wellness.steps} steps today. A short walk could help boost your mood and energy!`;
    }
    
    // Check mood
    if (wellness.mood === 'stressed' || wellness.mood === 'sad') {
        message = message ? `${message} ` : '';
        message += `I can see you're feeling ${wellness.mood}. Remember to take breaks and practice self-care.`;
    }
    
    // If no specific concerns, give a random positive tip
    if (!message) {
        const tips = [
            "Great job staying on top of your wellness! Keep it up!",
            "You're doing great! Remember to take breaks and stretch if you've been sitting for a while.",
            "Your wellness is looking good! Don't forget to drink some water if you haven't recently.",
            "I'm here if you need anything. How can I support you today?"
        ];
        message = tips[Math.floor(Math.random() * tips.length)];
    }
    
    // Add message to chat
    addAuraMessage(message);
    
    // Log the check-in
    logActivity('Aura checked in with wellness tips');
}

// Data Management Functions
function saveSleep() {
    const sleepHours = parseFloat(elements.sleepInput.value);
    
    if (isNaN(sleepHours) || sleepHours < 0 || sleepHours > 24) {
        alert('Please enter a valid number of hours (0-24)');
        return;
    }
    
    state.wellness.sleepHours = sleepHours;
    state.wellness.lastUpdated = new Date().toISOString();
    
    // Update UI
    elements.sleepValue.textContent = sleepHours.toFixed(1);
    
    // Log activity
    logActivity(`Updated sleep: ${sleepHours} hours`);
    
    // Save to localStorage
    saveState();
    
    // Update insights
    updateInsights();
    
    // Acknowledge update
    addAuraMessage(`Got it! You slept ${sleepHours} hours last night.`);
}

function addWater() {
    state.wellness.waterGlasses += 1;
    state.wellness.lastUpdated = new Date().toISOString();
    
    // Update UI
    elements.waterValue.textContent = state.wellness.waterGlasses;
    
    // Log activity
    logActivity(`Drank water: ${state.wellness.waterGlasses} glasses today`);
    
    // Save to localStorage
    saveState();
    
    // Update insights
    updateInsights();
    
    // Positive reinforcement
    const messages = [
        "Great job staying hydrated! 💧",
        "Your body thanks you for the water! 💦",
        `That's ${state.wellness.waterGlasses} glasses of water today! Keep it up!`,
        "Hydration is key to staying focused and energized!"
    ];
    
    // Only speak sometimes to avoid being annoying
    if (Math.random() > 0.7) {
        addAuraMessage(messages[Math.floor(Math.random() * messages.length)]);
    }
}

function resetWater() {
    state.wellness.waterGlasses = 0;
    state.wellness.lastUpdated = new Date().toISOString();
    
    // Update UI
    elements.waterValue.textContent = '0';
    
    // Log activity
    logActivity('Reset water intake counter');
    
    // Save to localStorage
    saveState();
    
    // Update insights
    updateInsights();
}

function updateMood() {
    const mood = elements.moodSelect.value;
    const notes = elements.moodNotes.value.trim();
    
    state.wellness.mood = mood;
    state.wellness.moodNotes = notes;
    state.wellness.lastUpdated = new Date().toISOString();
    
    // Update UI
    elements.currentMood.textContent = moodDisplayText[mood] || 'Neutral';
    
    // Log activity
    logActivity(`Updated mood to: ${mood}${notes ? ' (with notes)' : ''}`);
    
    // Save to localStorage
    saveState();
    
    // Update insights
    updateInsights();
    
    // Generate and display mood-based suggestion
    const suggestion = generateMoodSuggestion(mood, notes, state.wellness);
    addAuraMessage(suggestion);
}

function saveSteps() {
    const steps = parseInt(elements.stepsInput.value, 10);
    
    if (isNaN(steps) || steps < 0) {
        alert('Please enter a valid number of steps');
        return;
    }
    
    state.wellness.steps = steps;
    state.wellness.lastUpdated = new Date().toISOString();
    
    // Update UI
    elements.stepsValue.textContent = steps.toLocaleString();
    
    // Log activity
    logActivity(`Updated steps: ${steps.toLocaleString()}`);
    
    // Save to localStorage
    saveState();
    
    // Update insights
    updateInsights();
    
    // Acknowledge update
    addAuraMessage(`Recorded ${steps.toLocaleString()} steps today!`);
}

function saveRoutine() {
    const wakeTime = elements.wakeTime.value;
    const sleepTime = elements.sleepTime.value;
    
    state.wellness.wakeTime = wakeTime;
    state.wellness.sleepTime = sleepTime;
    state.wellness.lastUpdated = new Date().toISOString();
    
    // Log activity
    logActivity(`Updated routine: Wake at ${wakeTime}, Sleep at ${sleepTime}`);
    
    // Save to localStorage
    saveState();
    
    // Update insights
    updateInsights();
    
    // Acknowledge update
    addAuraMessage(`Got it! Your routine is set to wake at ${wakeTime} and sleep at ${sleepTime}.`);
}

// Chat Functions
function sendMessage() {
    const message = elements.userMessage.value.trim();
    
    if (!message) return;
    
    // Add user message to chat
    addMessage('user', message);
    
    // Clear input
    elements.userMessage.value = '';
    
    // Generate response
    setTimeout(() => {
        const response = generateAuraChatResponse(message, state.wellness);
        addAuraMessage(response);
    }, 500);
}

function addMessage(sender, text) {
    const message = { sender, text, timestamp: new Date() };
    state.messages.push(message);
    
    // Update UI
    renderMessages();
    
    // Scroll to bottom
    scrollChatToBottom();
}

function addAuraMessage(text) {
    addMessage('aura', text);
    
    // Speak the message if voice is not muted
    if (!state.isVoiceMuted && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 1.1;
        window.speechSynthesis.speak(utterance);
    }
    
    // Log the message
    logActivity(`Aura: ${text}`);
}

function renderMessages() {
    if (!elements.chatMessages) return;
    
    elements.chatMessages.innerHTML = state.messages.map(msg => {
        return `
            <div class="message ${msg.sender}">
                <div class="message-content">
                    ${msg.text}
                </div>
            </div>
        `;
    }).join('');
    
    scrollChatToBottom();
}

function scrollChatToBottom() {
    if (elements.chatMessages) {
        elements.chatMessages.scrollTop = elements.chatMessages.scrollHeight;
    }
}

// Map Functions
function showLocationInfo(location) {
    if (!elements.locationInfo) return;
    
    const info = locationInfo[location] || "Information about this location is not available.";
    elements.locationInfo.textContent = info;
    
    // Log the interaction
    logActivity(`Viewed information about ${location}`);
    
    // Add a message to chat
    const locationName = location.charAt(0).toUpperCase() + location.slice(1).replace(/([A-Z])/g, ' $1');
    addAuraMessage(`Here's what I know about the ${locationName}: ${info}`);
}

// Activity Log Functions
function logActivity(message) {
    const timestamp = getCurrentTime();
    state.activityLog.push({ time: timestamp, message });
    
    // Update UI
    renderActivityLog();
    
    // Save to localStorage
    saveState();
}

function renderActivityLog() {
    if (!elements.activityLog) return;
    
    elements.activityLog.innerHTML = state.activityLog.map(entry => {
        return `<div class="log-entry">[<span class="log-time">${entry.time}</span>] ${entry.message}</div>`;
    }).join('');
    
    // Scroll to bottom
    elements.activityLog.scrollTop = elements.activityLog.scrollHeight;
}

function clearActivityLog() {
    if (confirm('Are you sure you want to clear the activity log? This cannot be undone.')) {
        state.activityLog = [];
        renderActivityLog();
        logActivity('Activity log cleared');
    }
}

function exportData() {
    const data = {
        user: state.user,
        wellness: state.wellness,
        activityLog: state.activityLog,
        exportedAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aura_wellness_data_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    logActivity('Exported wellness data');
}

// Wellness Logic Functions
function computeWellnessScore(state) {
    let score = 50; // Base score
    
    // Sleep (0-20 points)
    if (state.sleepHours >= 7 && state.sleepHours <= 9) {
        score += 20; // Optimal sleep
    } else if ((state.sleepHours >= 6 && state.sleepHours < 7) || 
               (state.sleepHours > 9 && state.sleepHours <= 10)) {
        score += 10; // Suboptimal but acceptable
    } else if (state.sleepHours > 10) {
        score += 5; // Too much sleep
    } else if (state.sleepHours < 4) {
        score -= 10; // Very little sleep
    } else if (state.sleepHours < 6) {
        score += 0; // Not enough sleep
    }
    
    // Water (0-15 points)
    if (state.waterGlasses >= 8) {
        score += 15; // Optimal hydration
    } else if (state.waterGlasses >= 5) {
        score += 10; // Could drink more
    } else if (state.waterGlasses >= 3) {
        score += 5; // Not enough
    }
    
    // Steps (0-15 points)
    if (state.steps >= 8000) {
        score += 15; // Active
    } else if (state.steps >= 5000) {
        score += 10; // Moderately active
    } else if (state.steps >= 3000) {
        score += 5; // Somewhat active
    }
    
    // Mood (0-10 points)
    const moodScores = {
        'happy': 10,
        'neutral': 5,
        'tired': 0,
        'stressed': -5,
        'sad': -5
    };
    
    score += moodScores[state.mood] || 0;
    
    // Ensure score is within 0-100 range
    return Math.min(100, Math.max(0, Math.round(score)));
}

function generateLogicSummary(state, score) {
    const insights = [];
    
    // Sleep insight
    if (state.sleepHours < 6) {
        insights.push(`You only slept ${state.sleepHours} hours, which is below the recommended 7-9 hours.`);
    } else if (state.sleepHours > 9) {
        insights.push(`You slept ${state.sleepHours} hours, which is more than the recommended amount.`);
    } else {
        insights.push(`Your sleep duration of ${state.sleepHours} hours is within the healthy range.`);
    }
    
    // Water insight
    if (state.waterGlasses < 3) {
        insights.push(`You've only had ${state.waterGlasses} glasses of water, which is quite low.`);
    } else if (state.waterGlasses < 6) {
        insights.push(`You've had ${state.waterGlasses} glasses of water, but aim for 8+ for optimal hydration.`);
    } else {
        insights.push(`Great job drinking ${state.waterGlasses} glasses of water today!`);
    }
    
    // Steps insight
    if (state.steps < 3000) {
        insights.push(`You've taken ${state.steps} steps today, which is quite low. Try to move more!`);
    } else if (state.steps < 8000) {
        insights.push(`You've taken ${state.steps} steps today. Keep it up!`);
    } else {
        insights.push(`Amazing! You've taken ${state.steps} steps today!`);
    }
    
    // Mood insight
    if (state.mood === 'stressed' || state.mood === 'sad') {
        insights.push(`I can see you're feeling ${state.mood}. Remember to take breaks and practice self-care.`);
    } else if (state.mood === 'happy') {
        insights.push(`It's great to see you're feeling happy! Keep up the good work.`);
    }
    
    // Add overall score
    let scoreFeedback = '';
    if (score >= 80) {
        scoreFeedback = 'Excellent! Your wellness is in great shape.';
    } else if (score >= 60) {
        scoreFeedback = 'Good job! Your wellness is in a good place, with some room for improvement.';
    } else if (score >= 40) {
        scoreFeedback = 'Your wellness could use some attention. Focus on improving one area at a time.';
    } else {
        scoreFeedback = 'Your wellness needs attention. Consider making some changes to improve your well-being.';
    }
    
    insights.push(`\nOverall Wellness Score: ${score}/100 - ${scoreFeedback}`);
    
    return insights.join(' ');
}

function generateMoodSuggestion(mood, notes, state) {
    const suggestions = {
        happy: [
            "I'm so glad you're feeling happy! What's bringing you joy today?",
            "Happiness looks good on you! Keep doing what makes you feel this way.",
            "It's wonderful to see you in good spirits! Is there anything specific that's making you happy?"
        ],
        neutral: [
            "I see you're feeling neutral. Is there anything on your mind that you'd like to talk about?",
            "Neutral is okay! It's a good time to check in with yourself and see what you need.",
            "A neutral mood is a great starting point for trying something new or practicing gratitude."
        ],
        tired: [
            "I notice you're feeling tired. Have you been getting enough rest?",
            "When you're feeling tired, remember to take breaks and stay hydrated.",
            "It's okay to feel tired. Listen to your body and give it the rest it needs."
        ],
        stressed: [
            "I'm sorry to hear you're feeling stressed. Would you like to talk about what's on your mind?",
            "When I'm feeling stressed, I find deep breathing helps. Try inhaling for 4 counts, holding for 4, and exhaling for 6.",
            "Stress can be overwhelming. Remember to take things one step at a time. You've got this!"
        ],
        sad: [
            "I'm here for you. It's okay to feel sad sometimes. Would you like to talk about what's bothering you?",
            "I'm sorry you're feeling down. Remember that it's okay to not be okay, and I'm here to support you.",
            "When I'm feeling sad, I find that talking to someone or writing my thoughts down helps. Would either of those work for you?"
        ]
    };
    
    // Check for specific keywords in notes
    let specificSuggestion = '';
    
    if (notes) {
        const lowerNotes = notes.toLowerCase();
        
        if (lowerNotes.includes('exam') || lowerNotes.includes('test')) {
            specificSuggestion = " I see you mentioned an exam. Remember to take regular breaks while studying and get plenty of rest before the big day.";
        } else if (lowerNotes.includes('project') || lowerNotes.includes('deadline')) {
            specificSuggestion = " I noticed you mentioned a project or deadline. Breaking tasks into smaller steps can make them feel more manageable.";
        } else if (lowerNotes.includes('tired') || lowerNotes.includes('exhausted')) {
            specificSuggestion = " You mentioned feeling tired. Make sure you're getting enough sleep and staying hydrated throughout the day.";
        } else if (lowerNotes.includes('overwhelmed') || lowerNotes.includes('stressed')) {
            specificSuggestion = " It sounds like you're feeling overwhelmed. Try the 5-4-3-2-1 technique: name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, and 1 you can taste.";
        }
    }
    
    // Get a random suggestion for the current mood
    const moodSuggestions = suggestions[mood] || suggestions['neutral'];
    const randomSuggestion = moodSuggestions[Math.floor(Math.random() * moodSuggestions.length)];
    
    return randomSuggestion + (specificSuggestion ? ' ' + specificSuggestion : '');
}

function generateAuraChatResponse(userMessage, state) {
    const lowerMessage = userMessage.toLowerCase();
    
    // Greetings
    if (lowerMessage.includes('hi') || lowerMessage.includes('hello') || lowerMessage.includes('hey')) {
        return "Hello there! How can I help you today?";
    }
    
    // Sleep related
    if (lowerMessage.includes('sleep') || lowerMessage.includes('tired') || lowerMessage.includes('rest')) {
        return "Getting enough quality sleep is crucial for your well-being. Aim for 7-9 hours per night. Would you like some tips for better sleep?";
    }
    
    // Water related
    if (lowerMessage.includes('water') || lowerMessage.includes('thirsty') || lowerMessage.includes('hydrat')) {
        return "Staying hydrated is important for your energy levels and focus. Try to drink at least 8 glasses of water a day. Would you like me to remind you to drink water?";
    }
    
    // Stress related
    if (lowerMessage.includes('stress') || lowerMessage.includes('anxious') || lowerMessage.includes('overwhelm')) {
        return "I'm sorry to hear you're feeling stressed. Taking slow, deep breaths can help. Would you like to try a quick breathing exercise?";
    }
    
    // Study related
    if (lowerMessage.includes('study') || lowerMessage.includes('exam') || lowerMessage.includes('test')) {
        return "For effective studying, try the Pomodoro technique: 25 minutes of focused work followed by a 5-minute break. Would you like me to set a timer for you?";
    }
    
    // Exercise related
    if (lowerMessage.includes('exercise') || lowerMessage.includes('workout') || lowerMessage.includes('steps')) {
        return "Regular physical activity is great for both your physical and mental health. Even a short walk can help clear your mind and boost your mood.";
    }
    
    // Mood check
    if (lowerMessage.includes('how are you') || lowerMessage.includes('how\'s it going')) {
        return "I'm here to support you! How are you feeling today? You can share your mood with me using the mood tracker.";
    }
    
    // Help
    if (lowerMessage.includes('help') || lowerMessage.includes('support') || lowerMessage.includes('what can you do')) {
        return "I can help you track your wellness metrics, provide insights, and offer suggestions. You can log your sleep, water intake, steps, and mood. Just let me know what you'd like to track or ask me anything about wellness!";
    }
    
    // Default response if no specific intent is detected
    const defaultResponses = [
        "I'm here to help with your wellness. Would you like to track your sleep, water intake, or mood?",
        "How can I support you with your wellness goals today?",
        "Is there anything specific about your well-being you'd like to discuss?",
        "I notice you haven't logged your water intake today. Would you like to do that now?",
        "Remember to take breaks if you've been sitting for a while. Your body will thank you!"
    ];
    
    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
}

// UI Update Functions
function updateUI() {
    if (!state.user) return;
    
    // Update wellness score
    const score = computeWellnessScore(state.wellness);
    elements.wellnessScore.textContent = score;
    
    // Update color based on score
    if (score >= 80) {
        elements.wellnessScore.style.color = '#69F0AE'; // Green
    } else if (score >= 60) {
        elements.wellnessScore.style.color = '#FFD740'; // Yellow
    } else {
        elements.wellnessScore.style.color = '#FF5252'; // Red
    }
    
    // Update form fields with current values
    elements.sleepInput.value = state.wellness.sleepHours || 0;
    elements.sleepValue.textContent = state.wellness.sleepHours || 0;
    elements.waterValue.textContent = state.wellness.waterGlasses || 0;
    elements.moodSelect.value = state.wellness.mood || 'neutral';
    elements.currentMood.textContent = moodDisplayText[state.wellness.mood] || 'Neutral';
    elements.stepsInput.value = state.wellness.steps || 0;
    elements.stepsValue.textContent = state.wellness.steps ? state.wellness.steps.toLocaleString() : '0';
    elements.wakeTime.value = state.wellness.wakeTime || '08:00';
    elements.sleepTime.value = state.wellness.sleepTime || '23:00';
    
    // Update insights
    updateInsights();
    
    // Render messages and activity log
    renderMessages();
    renderActivityLog();
}

function updateInsights() {
    const score = computeWellnessScore(state.wellness);
    const insights = generateLogicSummary(state.wellness, score);
    elements.insightsText.textContent = insights;
}

// Utility Functions
function getCurrentTime() {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function saveState() {
    try {
        localStorage.setItem('aura_wellness_data', JSON.stringify({
            wellness: state.wellness,
            messages: state.messages,
            activityLog: state.activityLog,
            lastUpdated: new Date().toISOString()
        }));
    } catch (e) {
        console.error('Error saving state to localStorage:', e);
    }
}

function loadState() {
    try {
        const savedState = localStorage.getItem('aura_wellness_data');
        if (savedState) {
            const parsed = JSON.parse(savedState);
            
            // Only load state if it's from the same day
            const lastUpdated = parsed.lastUpdated ? new Date(parsed.lastUpdated) : null;
            const today = new Date();
            
            if (lastUpdated && 
                lastUpdated.getDate() === today.getDate() &&
                lastUpdated.getMonth() === today.getMonth() &&
                lastUpdated.getFullYear() === today.getFullYear()) {
                
                // Load wellness data
                if (parsed.wellness) {
                    state.wellness = { ...state.wellness, ...parsed.wellness };
                }
                
                // Load messages (keep the welcome message if no messages)
                if (parsed.messages && parsed.messages.length > 0) {
                    state.messages = parsed.messages;
                }
                
                // Load activity log
                if (parsed.activityLog && parsed.activityLog.length > 0) {
                    state.activityLog = parsed.activityLog;
                }
                
                console.log('State loaded from localStorage');
            } else {
                // Reset daily data
                state.wellness.waterGlasses = 0;
                state.wellness.steps = 0;
                state.wellness.mood = 'neutral';
                state.wellness.moodNotes = '';
                
                console.log('New day - resetting daily metrics');
                
                // Add a new log entry for the new day
                logActivity('A new day! Daily metrics have been reset.');
            }
        }
    } catch (e) {
        console.error('Error loading state from localStorage:', e);
    }
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', init);
