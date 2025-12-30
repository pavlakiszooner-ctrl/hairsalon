/**
 * Admin Dashboard Script
 * Handles booking management and client management
 */

import DataManager from './data-manager.js';

class AdminDashboard {
    constructor() {
        this.currentView = 'bookings';
        this.currentFilter = 'all';
        this.currentClientEmail = null;
        
        this.init();
    }

    init() {
        // Check authentication
        if (!DataManager.checkAuth()) {
            window.location.href = 'admin-login.html';
            return;
        }

        // Initialize demo data if needed
        DataManager.initializeDemoData();

        // Setup navigation
        this.setupNavigation();

        // Setup logout
        document.getElementById('logoutBtn').addEventListener('click', () => this.handleLogout());

        // Setup filters
        document.getElementById('statusFilter').addEventListener('change', (e) => {
            this.currentFilter = e.target.value;
            this.renderBookings();
        });

        // Setup client search
        const searchInput = document.getElementById('clientSearch');
        let searchTimeout;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                this.renderClients(e.target.value);
            }, 300);
        });

        // Setup modal
        this.setupModal();

        // Initial render
        this.renderBookings();
        this.renderClients();
    }

    setupNavigation() {
        const navButtons = document.querySelectorAll('.nav-btn');
        
        navButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const view = btn.dataset.view;
                this.switchView(view);
                
                // Update active state
                navButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
    }

    switchView(view) {
        this.currentView = view;
        
        // Hide all views
        document.querySelectorAll('.admin-view').forEach(v => {
            v.classList.remove('active');
        });
        
        // Show selected view
        const viewElement = document.getElementById(`${view}View`);
        if (viewElement) {
            viewElement.classList.add('active');
        }

        // Render appropriate content
        if (view === 'bookings') {
            this.renderBookings();
        } else if (view === 'clients') {
            this.renderClients();
        }
    }

    handleLogout() {
        DataManager.logout();
        window.location.href = 'admin-login.html';
    }

    // ===== Bookings Management =====

    renderBookings() {
        const stats = DataManager.getBookingStats();
        
        // Update stats
        document.getElementById('pendingCount').textContent = stats.pending;
        document.getElementById('confirmedCount').textContent = stats.confirmed;
        document.getElementById('completedCount').textContent = stats.completed;
        document.getElementById('totalBookings').textContent = stats.total;

        // Render bookings list
        const bookings = DataManager.getBookingsByStatus(this.currentFilter);
        const listElement = document.getElementById('bookingsList');

        if (bookings.length === 0) {
            listElement.innerHTML = `
                <div class="empty-state">
                    <p>No bookings found${this.currentFilter !== 'all' ? ' for this status' : ''}.</p>
                </div>
            `;
            return;
        }

        // Sort by date (most recent first)
        bookings.sort((a, b) => {
            const dateA = new Date(a.appointmentDate + ' ' + a.appointmentTime);
            const dateB = new Date(b.appointmentDate + ' ' + b.appointmentTime);
            return dateB - dateA;
        });

        listElement.innerHTML = bookings.map(booking => this.createBookingCard(booking)).join('');

        // Attach event listeners
        this.attachBookingListeners();
    }

    createBookingCard(booking) {
        const serviceNames = {
            'womens-cut': "Women's Haircut",
            'mens-cut': "Men's Haircut",
            'childrens-cut': "Children's Haircut",
            'full-color': 'Full Color',
            'highlights': 'Highlights',
            'balayage': 'Balayage',
            'blowout': 'Blowout',
            'updo': 'Updo',
            'bridal': 'Bridal Styling',
            'deep-conditioning': 'Deep Conditioning',
            'keratin': 'Keratin Treatment',
            'scalp-treatment': 'Scalp Treatment'
        };

        const serviceName = serviceNames[booking.serviceType] || booking.serviceType;
        const formattedDate = this.formatDate(booking.appointmentDate);
        const formattedTime = this.formatTime(booking.appointmentTime);

        return `
            <div class="booking-item" data-booking-id="${booking.id}">
                <div class="booking-header">
                    <div class="booking-client">
                        <h3>${this.escapeHtml(booking.clientName)}</h3>
                        <p>${this.escapeHtml(booking.clientEmail)} • ${this.escapeHtml(booking.clientPhone)}</p>
                    </div>
                    <span class="booking-status ${booking.status}">${booking.status}</span>
                </div>
                
                <div class="booking-details">
                    <div class="booking-detail">
                        <span class="booking-detail-label">Service</span>
                        <span class="booking-detail-value">${serviceName}</span>
                    </div>
                    <div class="booking-detail">
                        <span class="booking-detail-label">Date</span>
                        <span class="booking-detail-value">${formattedDate}</span>
                    </div>
                    <div class="booking-detail">
                        <span class="booking-detail-label">Time</span>
                        <span class="booking-detail-value">${formattedTime}</span>
                    </div>
                    <div class="booking-detail">
                        <span class="booking-detail-label">Requested</span>
                        <span class="booking-detail-value">${this.formatDate(booking.createdAt)}</span>
                    </div>
                </div>

                ${booking.notes ? `
                    <div class="booking-notes">
                        <strong>Notes:</strong> ${this.escapeHtml(booking.notes)}
                    </div>
                ` : ''}

                <div class="booking-actions">
                    ${booking.status === 'pending' ? `
                        <button class="action-btn confirm" data-action="confirm">Confirm</button>
                    ` : ''}
                    ${booking.status === 'confirmed' ? `
                        <button class="action-btn complete" data-action="complete">Complete</button>
                    ` : ''}
                    ${booking.status !== 'cancelled' && booking.status !== 'completed' ? `
                        <button class="action-btn cancel" data-action="cancel">Cancel</button>
                    ` : ''}
                </div>
            </div>
        `;
    }

    attachBookingListeners() {
        const bookingItems = document.querySelectorAll('.booking-item');
        
        bookingItems.forEach(item => {
            const bookingId = item.dataset.bookingId;
            const actionButtons = item.querySelectorAll('.action-btn');
            
            actionButtons.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const action = btn.dataset.action;
                    this.handleBookingAction(bookingId, action);
                });
            });
        });
    }

    handleBookingAction(bookingId, action) {
        const statusMap = {
            'confirm': 'confirmed',
            'complete': 'completed',
            'cancel': 'cancelled'
        };

        const newStatus = statusMap[action];
        if (newStatus) {
            DataManager.updateBooking(bookingId, { status: newStatus });
            this.renderBookings();
        }
    }

    // ===== Clients Management =====

    renderClients(searchQuery = '') {
        const clients = searchQuery 
            ? DataManager.searchClients(searchQuery)
            : DataManager.getClients();

        const listElement = document.getElementById('clientsList');

        if (clients.length === 0) {
            listElement.innerHTML = `
                <div class="empty-state">
                    <p>No clients found${searchQuery ? ' matching your search' : ''}.</p>
                </div>
            `;
            return;
        }

        // Sort by last visit (most recent first)
        clients.sort((a, b) => new Date(b.lastVisit) - new Date(a.lastVisit));

        listElement.innerHTML = clients.map(client => this.createClientCard(client)).join('');

        // Attach event listeners
        this.attachClientListeners();
    }

    createClientCard(client) {
        const totalBookings = DataManager.getClientBookings(client.email).length;
        
        return `
            <div class="client-card" data-client-email="${client.email}">
                <div class="client-card-header">
                    <div>
                        <div class="client-name">${this.escapeHtml(client.name)}</div>
                        <div class="client-contact">${this.escapeHtml(client.email)}</div>
                        <div class="client-contact">${this.escapeHtml(client.phone)}</div>
                    </div>
                </div>
                
                <div class="client-stats">
                    <div class="client-stat">
                        <div class="client-stat-value">${client.totalVisits}</div>
                        <div class="client-stat-label">Visits</div>
                    </div>
                    <div class="client-stat">
                        <div class="client-stat-value">${totalBookings}</div>
                        <div class="client-stat-label">Bookings</div>
                    </div>
                </div>
            </div>
        `;
    }

    attachClientListeners() {
        const clientCards = document.querySelectorAll('.client-card');
        
        clientCards.forEach(card => {
            card.addEventListener('click', () => {
                const email = card.dataset.clientEmail;
                this.showClientDetails(email);
            });
        });
    }

    showClientDetails(email) {
        this.currentClientEmail = email;
        const client = DataManager.getClientByEmail(email);
        const bookings = DataManager.getClientBookings(email);

        if (!client) return;

        const modalBody = document.getElementById('clientModalBody');
        const modalTitle = document.getElementById('clientModalTitle');

        modalTitle.textContent = client.name;

        modalBody.innerHTML = `
            <div class="client-detail-section">
                <h4>Contact Information</h4>
                <div class="client-info-grid">
                    <div class="client-info-item">
                        <span class="client-info-label">Email</span>
                        <span class="client-info-value">${this.escapeHtml(client.email)}</span>
                    </div>
                    <div class="client-info-item">
                        <span class="client-info-label">Phone</span>
                        <span class="client-info-value">${this.escapeHtml(client.phone)}</span>
                    </div>
                    <div class="client-info-item">
                        <span class="client-info-label">Total Visits</span>
                        <span class="client-info-value">${client.totalVisits}</span>
                    </div>
                    <div class="client-info-item">
                        <span class="client-info-label">Last Visit</span>
                        <span class="client-info-value">${this.formatDate(client.lastVisit)}</span>
                    </div>
                </div>
            </div>

            <div class="client-detail-section">
                <h4>Booking History</h4>
                ${bookings.length > 0 ? `
                    <div class="visit-history">
                        ${bookings.map(booking => `
                            <div class="visit-item">
                                <div class="visit-info">
                                    <div class="visit-date">${this.formatDate(booking.appointmentDate)} at ${this.formatTime(booking.appointmentTime)}</div>
                                    <div class="visit-service">${this.getServiceName(booking.serviceType)}</div>
                                </div>
                                <span class="booking-status ${booking.status}">${booking.status}</span>
                            </div>
                        `).join('')}
                    </div>
                ` : '<p>No booking history</p>'}
            </div>

            <div class="client-detail-section">
                <h4>Client Notes</h4>
                <div class="client-notes-section">
                    <textarea 
                        id="clientNotes" 
                        class="client-notes" 
                        placeholder="Add notes about this client..."
                    >${this.escapeHtml(client.notes || '')}</textarea>
                    <button class="save-notes-btn" id="saveNotesBtn">Save Notes</button>
                </div>
            </div>
        `;

        // Show modal
        document.getElementById('clientModal').classList.add('active');

        // Attach save notes listener
        document.getElementById('saveNotesBtn').addEventListener('click', () => {
            this.saveClientNotes();
        });
    }

    saveClientNotes() {
        const notes = document.getElementById('clientNotes').value;
        DataManager.updateClientNotes(this.currentClientEmail, notes);
        
        // Show feedback
        const saveBtn = document.getElementById('saveNotesBtn');
        const originalText = saveBtn.textContent;
        saveBtn.textContent = 'Saved!';
        saveBtn.style.backgroundColor = 'var(--success-color)';
        
        setTimeout(() => {
            saveBtn.textContent = originalText;
            saveBtn.style.backgroundColor = '';
        }, 2000);
    }

    setupModal() {
        const modal = document.getElementById('clientModal');
        const closeBtn = modal.querySelector('.modal-close');

        // Close on X button
        closeBtn.addEventListener('click', () => {
            modal.classList.remove('active');
        });

        // Close on backdrop click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('active')) {
                modal.classList.remove('active');
            }
        });
    }

    getServiceName(serviceType) {
        const serviceNames = {
            'womens-cut': "Women's Haircut",
            'mens-cut': "Men's Haircut",
            'childrens-cut': "Children's Haircut",
            'full-color': 'Full Color',
            'highlights': 'Highlights',
            'balayage': 'Balayage',
            'blowout': 'Blowout',
            'updo': 'Updo',
            'bridal': 'Bridal Styling',
            'deep-conditioning': 'Deep Conditioning',
            'keratin': 'Keratin Treatment',
            'scalp-treatment': 'Scalp Treatment'
        };
        return serviceNames[serviceType] || serviceType;
    }

    // ===== Utility Functions =====

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
    }

    formatTime(timeString) {
        const [hours, minutes] = timeString.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    }

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new AdminDashboard();
});
