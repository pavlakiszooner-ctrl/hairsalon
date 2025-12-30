/**
 * Data Manager Module
 * Handles all localStorage operations for bookings and clients
 * Provides a clean interface for data persistence
 */

const STORAGE_KEYS = {
    BOOKINGS: 'salon_bookings',
    CLIENTS: 'salon_clients',
    AUTH: 'salon_auth'
};

// Admin credentials (in production, this would be handled server-side)
const ADMIN_PASSWORD = 'admin2025';

class DataManager {
    // ===== Authentication =====
    
    static authenticateAdmin(password) {
        if (password === ADMIN_PASSWORD) {
            const session = {
                authenticated: true,
                timestamp: new Date().toISOString()
            };
            sessionStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(session));
            return true;
        }
        return false;
    }

    static checkAuth() {
        const session = sessionStorage.getItem(STORAGE_KEYS.AUTH);
        if (!session) return false;
        
        try {
            const authData = JSON.parse(session);
            return authData.authenticated === true;
        } catch (e) {
            return false;
        }
    }

    static logout() {
        sessionStorage.removeItem(STORAGE_KEYS.AUTH);
    }

    // ===== Bookings Management =====
    
    static getBookings() {
        const bookings = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
        return bookings ? JSON.parse(bookings) : [];
    }

    static saveBooking(bookingData) {
        const bookings = this.getBookings();
        
        const booking = {
            id: this.generateId(),
            ...bookingData,
            status: 'pending',
            createdAt: new Date().toISOString()
        };
        
        bookings.push(booking);
        localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
        
        // Also update client records
        this.updateOrCreateClient(bookingData);
        
        return booking;
    }

    static updateBooking(id, updates) {
        const bookings = this.getBookings();
        const index = bookings.findIndex(b => b.id === id);
        
        if (index !== -1) {
            bookings[index] = { ...bookings[index], ...updates };
            localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
            
            // Update client visit count if status changed to completed
            if (updates.status === 'completed') {
                this.updateClientVisits(bookings[index].clientEmail);
            }
            
            return bookings[index];
        }
        
        return null;
    }

    static deleteBooking(id) {
        const bookings = this.getBookings();
        const filtered = bookings.filter(b => b.id !== id);
        localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(filtered));
    }

    static getBookingsByStatus(status) {
        const bookings = this.getBookings();
        return status === 'all' 
            ? bookings 
            : bookings.filter(b => b.status === status);
    }

    static getBookingStats() {
        const bookings = this.getBookings();
        return {
            pending: bookings.filter(b => b.status === 'pending').length,
            confirmed: bookings.filter(b => b.status === 'confirmed').length,
            completed: bookings.filter(b => b.status === 'completed').length,
            cancelled: bookings.filter(b => b.status === 'cancelled').length,
            total: bookings.length
        };
    }

    // ===== Clients Management =====
    
    static getClients() {
        const clients = localStorage.getItem(STORAGE_KEYS.CLIENTS);
        return clients ? JSON.parse(clients) : [];
    }

    static updateOrCreateClient(bookingData) {
        const clients = this.getClients();
        const existingIndex = clients.findIndex(c => c.email === bookingData.clientEmail);
        
        if (existingIndex !== -1) {
            // Update existing client
            clients[existingIndex].lastVisit = new Date().toISOString();
            clients[existingIndex].phone = bookingData.clientPhone;
        } else {
            // Create new client
            const client = {
                id: this.generateId(),
                name: bookingData.clientName,
                email: bookingData.clientEmail,
                phone: bookingData.clientPhone,
                firstVisit: new Date().toISOString(),
                lastVisit: new Date().toISOString(),
                totalVisits: 0,
                notes: ''
            };
            clients.push(client);
        }
        
        localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
    }

    static updateClientVisits(email) {
        const clients = this.getClients();
        const index = clients.findIndex(c => c.email === email);
        
        if (index !== -1) {
            clients[index].totalVisits += 1;
            clients[index].lastVisit = new Date().toISOString();
            localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
        }
    }

    static updateClientNotes(email, notes) {
        const clients = this.getClients();
        const index = clients.findIndex(c => c.email === email);
        
        if (index !== -1) {
            clients[index].notes = notes;
            localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
            return clients[index];
        }
        
        return null;
    }

    static getClientByEmail(email) {
        const clients = this.getClients();
        return clients.find(c => c.email === email);
    }

    static getClientBookings(email) {
        const bookings = this.getBookings();
        return bookings
            .filter(b => b.clientEmail === email)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    static searchClients(query) {
        const clients = this.getClients();
        const lowercaseQuery = query.toLowerCase();
        
        return clients.filter(c => 
            c.name.toLowerCase().includes(lowercaseQuery) ||
            c.email.toLowerCase().includes(lowercaseQuery) ||
            c.phone.includes(query)
        );
    }

    // ===== Utility Functions =====
    
    static generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    static clearAllData() {
        localStorage.removeItem(STORAGE_KEYS.BOOKINGS);
        localStorage.removeItem(STORAGE_KEYS.CLIENTS);
    }

    // ===== Demo Data Generator =====
    
    static initializeDemoData() {
        // Only initialize if no data exists
        if (this.getBookings().length === 0) {
            const demoBookings = [
                {
                    clientName: 'Sarah Johnson',
                    clientEmail: 'sarah.j@email.com',
                    clientPhone: '(555) 123-4567',
                    serviceType: 'balayage',
                    appointmentDate: '2025-01-05',
                    appointmentTime: '10:00',
                    notes: 'First time client, wants natural-looking highlights'
                },
                {
                    clientName: 'Michael Chen',
                    clientEmail: 'mchen@email.com',
                    clientPhone: '(555) 234-5678',
                    serviceType: 'mens-cut',
                    appointmentDate: '2025-01-06',
                    appointmentTime: '14:00',
                    notes: ''
                },
                {
                    clientName: 'Emily Rodriguez',
                    clientEmail: 'emily.r@email.com',
                    clientPhone: '(555) 345-6789',
                    serviceType: 'bridal',
                    appointmentDate: '2025-01-15',
                    appointmentTime: '09:00',
                    notes: 'Wedding on January 20th, trial run for bridal updo'
                }
            ];

            demoBookings.forEach(booking => this.saveBooking(booking));
        }
    }
}

export default DataManager;
