# Salon Elite - Hair Salon Website

A professional, production-ready hair salon website with client booking functionality and an admin dashboard. Built with vanilla JavaScript, HTML5, and CSS3.

## 🎯 Features

### Public Site
- **Multi-page website** with Home, Services, and Bookings pages
- **Professional design** with mobile-first, responsive layout
- **Client booking widget** with comprehensive form validation
- **Real-time validation** with clear error states
- **Success/error feedback** for form submissions
- **Semantic HTML** and accessible markup (ARIA labels, roles)
- **Clean navigation** with active page indicators

### Admin Dashboard (Private)
- **Secure authentication** with password protection
- **Session management** using sessionStorage
- **Booking management**:
  - View all bookings with filtering by status
  - Confirm, complete, or cancel bookings
  - Real-time statistics dashboard
  - Detailed booking information display
- **Client management**:
  - Client list with search functionality
  - Visit history tracking
  - Client notes system
  - Detailed client profiles with booking history
- **Role-based access** (public vs admin views)

### Technical Features
- **Data persistence** using localStorage (no backend required)
- **Modular JavaScript** with ES6 modules
- **Reusable form validation** system
- **Clean separation** of concerns (data layer, validation, UI)
- **Production-ready code** structure
- **Prepared for backend integration** (easy to swap localStorage with API calls)

## 📁 Project Structure

```
my-javascript-app/
├── index.html              # Home page
├── services.html           # Services listing page
├── bookings.html           # Booking form page
├── admin-login.html        # Admin login page
├── admin-dashboard.html    # Admin dashboard
├── styles.css              # Main stylesheet (responsive, mobile-first)
└── js/
    ├── data-manager.js     # Data persistence layer (localStorage wrapper)
    ├── form-validator.js   # Reusable form validation module
    ├── bookings.js         # Booking widget logic
    ├── admin-login.js      # Admin authentication logic
    └── admin-dashboard.js  # Dashboard functionality
```

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- A local web server (recommended) or simply open HTML files

### Installation

1. **Clone or download** the project files

2. **Serve the files** using a local server:

   **Option 1: Using Python**
   ```bash
   # Python 3
   python -m http.server 8000
   
   # Python 2
   python -m SimpleHTTPServer 8000
   ```

   **Option 2: Using Node.js (http-server)**
   ```bash
   npx http-server -p 8000
   ```

   **Option 3: Using VS Code Live Server**
   - Install "Live Server" extension
   - Right-click `index.html` → "Open with Live Server"

3. **Access the site**:
   - Public site: `http://localhost:8000`
   - Admin login: `http://localhost:8000/admin-login.html`

### Admin Access

**Demo Password:** `admin2025`

The admin credentials are stored in [data-manager.js](js/data-manager.js#L12). In a production environment, this would be handled server-side with proper authentication.

## 💻 Usage

### For Clients (Public Site)

1. **Browse Services**: Navigate to the Services page to view available services and pricing
2. **Book Appointment**:
   - Go to "Book Now" page
   - Fill out the booking form with your details
   - Select desired service, date, and time
   - Add any special notes
   - Submit the form
3. **Confirmation**: You'll see a success message confirming your booking request

### For Administrators

1. **Login**: Go to admin-login.html and enter the password
2. **View Dashboard**: 
   - See booking statistics (pending, confirmed, completed)
   - Filter bookings by status
   - View detailed booking information
3. **Manage Bookings**:
   - **Confirm** pending bookings
   - **Complete** confirmed appointments
   - **Cancel** bookings if needed
4. **Manage Clients**:
   - Switch to "Clients" tab
   - Search for specific clients
   - Click on a client to view:
     - Contact information
     - Complete booking history
     - Visit count
   - Add and save client notes

## 🎨 Design Highlights

- **Color Scheme**: Elegant gold/brown palette with professional styling
- **Typography**: System font stack for optimal performance
- **Responsive Breakpoints**:
  - Mobile: < 480px
  - Tablet: 481px - 768px
  - Desktop: > 768px
- **Interactive Elements**: Hover effects, smooth transitions, subtle shadows
- **Accessibility**: ARIA labels, semantic HTML, keyboard navigation support

## 🔧 Technical Implementation

### Data Storage (localStorage)

The app uses localStorage to persist:
- **Bookings**: All appointment requests with status tracking
- **Clients**: Client information, visit history, and notes

Data structure:
```javascript
// Booking object
{
  id: "unique-id",
  clientName: "John Doe",
  clientEmail: "john@email.com",
  clientPhone: "(555) 123-4567",
  serviceType: "mens-cut",
  appointmentDate: "2025-01-15",
  appointmentTime: "14:00",
  notes: "Special requests...",
  status: "pending", // pending, confirmed, completed, cancelled
  createdAt: "2025-01-01T10:00:00.000Z"
}

// Client object
{
  id: "unique-id",
  name: "John Doe",
  email: "john@email.com",
  phone: "(555) 123-4567",
  firstVisit: "2025-01-01T10:00:00.000Z",
  lastVisit: "2025-01-15T14:00:00.000Z",
  totalVisits: 5,
  notes: "Prefers short cuts..."
}
```

### Form Validation

The `FormValidator` class provides:
- Real-time validation on blur
- Error clearing on input
- Multiple validation rules (required, email, phone, date, minLength)
- Accessible error messages with ARIA attributes
- Custom error message display

### Authentication

Simple password-based authentication using:
- sessionStorage for session management
- Password check in DataManager
- Automatic redirect for protected pages
- Logout functionality

## 🔄 Future Backend Integration

The code is structured to easily integrate with a backend:

1. **Replace DataManager methods** with API calls:
   ```javascript
   // Current (localStorage)
   static saveBooking(bookingData) {
     // localStorage logic
   }

   // Future (API)
   static async saveBooking(bookingData) {
     const response = await fetch('/api/bookings', {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify(bookingData)
     });
     return response.json();
   }
   ```

2. **Add proper authentication** (JWT, OAuth, etc.)
3. **Implement server-side validation**
4. **Add email notifications** for booking confirmations
5. **Implement payment processing** if needed

## 📱 Browser Support

- Chrome/Edge: Latest 2 versions
- Firefox: Latest 2 versions
- Safari: Latest 2 versions
- Mobile browsers: iOS Safari, Chrome Mobile

## 🔒 Security Notes

**Current Implementation (Demo)**:
- Password stored in client-side code
- Session management using sessionStorage
- No encryption or hashing

**For Production**:
- Implement proper authentication (server-side)
- Use HTTPS
- Add CSRF protection
- Implement rate limiting
- Use secure session management
- Hash passwords with bcrypt or similar
- Add input sanitization on backend

## 📝 Code Style

- **ES6+ JavaScript** with modern syntax
- **Module pattern** for code organization
- **Class-based architecture** for maintainability
- **Clear naming conventions** (camelCase for variables, PascalCase for classes)
- **Comprehensive comments** explaining complex logic
- **Separation of concerns** (data, validation, UI)

## 🎓 Learning Highlights

This project demonstrates:
- ✅ Modular JavaScript architecture
- ✅ Client-side form validation
- ✅ localStorage for data persistence
- ✅ Role-based access control
- ✅ Responsive CSS design
- ✅ Semantic HTML and accessibility
- ✅ Event handling and DOM manipulation
- ✅ Session management
- ✅ Search and filter functionality
- ✅ Modal dialogs
- ✅ Real-time UI updates

## 📄 License

This is a demo project created for educational and portfolio purposes.

## 👨‍💻 Author

Created as a professional demo of front-end development skills showcasing vanilla JavaScript, HTML5, and CSS3 capabilities.

---

**Demo Password:** `admin2025`

**Note**: This is a client-side demo application. For production use, implement proper backend authentication, server-side validation, and secure data storage.
