/**
 * Bookings Page Script
 * Handles booking form submission and validation
 */

import DataManager from './data-manager.js';
import FormValidator from './form-validator.js';

class BookingWidget {
    constructor() {
        this.form = document.getElementById('bookingForm');
        this.messageElement = document.getElementById('formMessage');
        this.validator = new FormValidator(this.form);
        
        this.init();
    }

    init() {
        // Set minimum date to today
        const dateInput = document.getElementById('appointmentDate');
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);

        // Add real-time validation
        this.setupRealTimeValidation();

        // Handle form submission
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    setupRealTimeValidation() {
        const fields = this.form.querySelectorAll('input, select, textarea');
        
        fields.forEach(field => {
            // Validate on blur (when user leaves the field)
            field.addEventListener('blur', () => {
                if (field.value || field.hasAttribute('required')) {
                    this.validator.validateField(field);
                }
            });

            // Clear error on input
            field.addEventListener('input', () => {
                if (field.classList.contains('error')) {
                    this.validator.clearError(field);
                }
            });
        });
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        // Hide any previous messages
        this.hideMessage();

        // Validate form
        if (!this.validator.validateForm()) {
            this.showMessage('Please correct the errors above', 'error');
            // Focus on first error field
            const firstError = this.form.querySelector('.error');
            if (firstError) {
                firstError.focus();
            }
            return;
        }

        // Get form data
        const formData = this.validator.getFormData();

        try {
            // Save booking
            const booking = DataManager.saveBooking(formData);
            
            // Show success message
            this.showMessage(
                'Booking request submitted successfully! We\'ll contact you shortly to confirm your appointment.',
                'success'
            );

            // Reset form
            this.validator.reset();

            // Scroll to message
            this.messageElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

            // Optional: Log for demo purposes
            console.log('Booking created:', booking);

        } catch (error) {
            console.error('Error saving booking:', error);
            this.showMessage(
                'An error occurred while submitting your booking. Please try again.',
                'error'
            );
        }
    }

    showMessage(text, type) {
        this.messageElement.textContent = text;
        this.messageElement.className = `form-message ${type}`;
        this.messageElement.style.display = 'block';
    }

    hideMessage() {
        this.messageElement.style.display = 'none';
        this.messageElement.className = 'form-message';
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new BookingWidget();
});
