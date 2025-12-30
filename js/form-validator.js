/**
 * Form Validator Module
 * Provides client-side validation for booking forms
 */

class FormValidator {
    constructor(form) {
        this.form = form;
        this.errors = {};
    }

    // Validation rules
    static rules = {
        required: (value) => {
            return value.trim() !== '';
        },

        email: (value) => {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(value);
        },

        phone: (value) => {
            // Accept various phone formats
            const phoneRegex = /^[\d\s()+-]+$/;
            const digitsOnly = value.replace(/\D/g, '');
            return phoneRegex.test(value) && digitsOnly.length >= 10;
        },

        minLength: (value, min) => {
            return value.length >= min;
        },

        date: (value) => {
            if (!value) return false;
            const selectedDate = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            return selectedDate >= today;
        }
    };

    // Error messages
    static messages = {
        required: 'This field is required',
        email: 'Please enter a valid email address',
        phone: 'Please enter a valid phone number',
        minLength: (min) => `Minimum ${min} characters required`,
        date: 'Please select a future date'
    };

    validateField(field) {
        const fieldName = field.name;
        const value = field.value;
        const fieldRules = this.getFieldRules(field);

        let error = null;

        for (const rule of fieldRules) {
            if (rule.type === 'required' && !FormValidator.rules.required(value)) {
                error = FormValidator.messages.required;
                break;
            }

            if (value && rule.type === 'email' && !FormValidator.rules.email(value)) {
                error = FormValidator.messages.email;
                break;
            }

            if (value && rule.type === 'phone' && !FormValidator.rules.phone(value)) {
                error = FormValidator.messages.phone;
                break;
            }

            if (value && rule.type === 'minLength' && !FormValidator.rules.minLength(value, rule.value)) {
                error = FormValidator.messages.minLength(rule.value);
                break;
            }

            if (rule.type === 'date' && !FormValidator.rules.date(value)) {
                error = FormValidator.messages.date;
                break;
            }
        }

        if (error) {
            this.errors[fieldName] = error;
            this.showError(field, error);
            return false;
        } else {
            delete this.errors[fieldName];
            this.clearError(field);
            return true;
        }
    }

    getFieldRules(field) {
        const rules = [];

        if (field.hasAttribute('required')) {
            rules.push({ type: 'required' });
        }

        if (field.type === 'email') {
            rules.push({ type: 'email' });
        }

        if (field.type === 'tel') {
            rules.push({ type: 'phone' });
        }

        if (field.type === 'date') {
            rules.push({ type: 'date' });
        }

        if (field.hasAttribute('minlength')) {
            rules.push({ 
                type: 'minLength', 
                value: parseInt(field.getAttribute('minlength'))
            });
        }

        return rules;
    }

    showError(field, message) {
        field.classList.add('error');
        const errorElement = document.getElementById(`${field.id}-error`);
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.setAttribute('aria-invalid', 'true');
        }
    }

    clearError(field) {
        field.classList.remove('error');
        const errorElement = document.getElementById(`${field.id}-error`);
        if (errorElement) {
            errorElement.textContent = '';
            errorElement.removeAttribute('aria-invalid');
        }
    }

    validateForm() {
        this.errors = {};
        const fields = this.form.querySelectorAll('input[required], select[required], textarea[required]');
        
        let isValid = true;

        fields.forEach(field => {
            if (!this.validateField(field)) {
                isValid = false;
            }
        });

        return isValid;
    }

    getFormData() {
        const formData = new FormData(this.form);
        const data = {};
        
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }
        
        return data;
    }

    reset() {
        this.errors = {};
        this.form.reset();
        
        const errorElements = this.form.querySelectorAll('.error-message');
        errorElements.forEach(el => {
            el.textContent = '';
            el.removeAttribute('aria-invalid');
        });

        const errorFields = this.form.querySelectorAll('.error');
        errorFields.forEach(field => {
            field.classList.remove('error');
        });
    }
}

export default FormValidator;
