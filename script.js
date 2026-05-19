// script.js - Shared Utilities

const API_BASE = 'https://juvo-el1s.onrender.com/api/v1';

// Storage helpers
function saveToken(token, userType) {
    localStorage.setItem('access_token', token);
    localStorage.setItem('user_type', userType);
}

function getToken() {
    return localStorage.getItem('access_token');
}

function getUserType() {
    return localStorage.getItem('user_type');
}

function clearToken() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_type');
}

function isAuthenticated() {
    return !!getToken();
}

// API Request wrapper
async function apiRequest(endpoint, method = 'GET', data = null, requiresAuth = true) {
    const url = `${API_BASE}${endpoint}`;
    const headers = { 'Content-Type': 'application/json' };
    
    if (requiresAuth) {
        const token = getToken();
        if (!token) {
            if (!window.location.pathname.includes('login') && !window.location.pathname.includes('register')) {
                window.location.href = '/login.html';
            }
            throw new Error('No token found');
        }
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    const options = { method, headers };
    if (data) options.body = JSON.stringify(data);
    
    try {
        const response = await fetch(url, options);
        
        if (response.status === 401) {
            clearToken();
            window.location.href = '/login.html';
            throw new Error('Session expired');
        }
        
        const responseData = await response.json().catch(() => ({}));
        
        if (!response.ok) {
            throw new Error(responseData.detail || responseData.message || `HTTP ${response.status}`);
        }
        
        return responseData;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Toast notifications
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.remove(), 3000);
}

// Loading spinner
let loadingCount = 0;
function showLoading() {
    loadingCount++;
    if (loadingCount === 1) {
        let spinner = document.getElementById('global-spinner');
        if (!spinner) {
            spinner = document.createElement('div');
            spinner.id = 'global-spinner';
            spinner.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.5);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 9999;
            `;
            spinner.innerHTML = '<div class="spinner" style="width: 40px; height: 40px; border-width: 3px;"></div>';
            document.body.appendChild(spinner);
        }
    }
}

function hideLoading() {
    loadingCount--;
    if (loadingCount === 0) {
        const spinner = document.getElementById('global-spinner');
        if (spinner) spinner.remove();
    }
}

// Format helpers
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatTime(timeString) {
    if (!timeString) return 'N/A';
    return timeString.slice(0, 5);
}

function getStatusBadgeClass(status) {
    const classes = {
        'pending': 'status-pending',
        'confirmed': 'status-confirmed',
        'in_progress': 'status-in_progress',
        'completed': 'status-completed',
        'cancelled': 'status-cancelled'
    };
    return classes[status] || 'status-pending';
}

function formatStatus(status) {
    return status.replace('_', ' ').toUpperCase();
}