/**
 * Admin Login Script
 * Handles admin authentication
 */

import DataManager from './data-manager.js';
import FormValidator from './form-validator.js';

class AdminLogin {
    constructor() {
        this.form = document.getElementById('loginForm');
        this.messageElement = document.getElementById('loginMessage');
        this.passwordInput = document.getElementById('adminPassword');
        
        this.init();
    }

    init() {
        // Check if already authenticated
        if (DataManager.checkAuth()) {
            window.location.href = 'admin-dashboard.html';
            return;
        }

        // Handle form submission
        this.form.addEventListener('submit', (e) => this.handleLogin(e));

        // Clear error on input
        this.passwordInput.addEventListener('input', () => {
            this.hideMessage();
            this.passwordInput.classList.remove('error');
            document.getElementById('adminPassword-error').textContent = '';
        });
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const password = this.passwordInput.value.trim();

        // Basic validation
        if (!password) {
            this.showError('Please enter a password');
            this.passwordInput.classList.add('error');
            return;
        }

        // Attempt authentication
        if (DataManager.authenticateAdmin(password)) {
            this.showMessage('Login successful! Redirecting...', 'success');
            
            // Redirect to dashboard after short delay
            setTimeout(() => {
                window.location.href = 'admin-dashboard.html';
            }, 1000);
        } else {
            this.showError('Invalid password. Please try again.');
            this.passwordInput.classList.add('error');
            this.passwordInput.value = '';
            this.passwordInput.focus();
        }
    }

    showMessage(text, type) {
        this.messageElement.textContent = text;
        this.messageElement.className = `form-message ${type}`;
        this.messageElement.style.display = 'block';
    }

    showError(text) {
        this.showMessage(text, 'error');
        document.getElementById('adminPassword-error').textContent = text;
    }

    hideMessage() {
        this.messageElement.style.display = 'none';
        this.messageElement.className = 'form-message';
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new AdminLogin();
});
