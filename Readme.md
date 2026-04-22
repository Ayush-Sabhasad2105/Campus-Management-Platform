# Felicity IIIT - Event Management Platform

A comprehensive, full-stack event management platform built for IIIT. This platform facilitates seamless event discovery, digital ticket generation, merchandise sales, real-time discussions, and organizer dashboard management. 

---

## Setup and Installation Instructions

Follow these steps to run the project locally on your machine.

### Prerequisites
* Node.js (v16 or higher)
* MongoDB Atlas account (or local MongoDB server)
* Gmail Account (with an App Password generated for sending emails)

### 1. Backend Setup
1. Open a terminal and navigate to the backend directory:
   cd backend

2. Install the required backend dependencies:
   npm install

3. Create a .env file in the root of the backend folder and add the following variables:
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_super_secret_jwt_key
   EMAIL_USER=your_gmail_address@gmail.com
   EMAIL_PASS=your_16_character_app_password

4. Start the backend server:
   node server.js
   (You should see "MongoDB Connected" in the terminal).

### 2. Frontend Setup
1. Open a new, separate terminal and navigate to the frontend directory:
   cd frontend

2. Install the required frontend dependencies:
   npm install

3. Start the Vite development server:
   npm run dev

4. Open your browser and navigate to http://localhost:5173 (or the port provided by Vite).

---

## Libraries, Frameworks, and Modules

### Frontend Architecture (React + Vite)
* Vite: Chosen over Create React App (CRA) for significantly faster Hot Module Replacement (HMR) and optimized build times.
* Tailwind CSS: Used for all UI styling. Justification: It provides utility-first CSS classes that allow for rapid UI prototyping directly within JSX, ensuring consistent design systems without the context-switching overhead of traditional CSS files.
* React Router DOM: Justification: Essential for creating a single-page application (SPA) experience. It manages secure routing between Participant, Organizer, and Admin dashboards without full page reloads.
* Axios: Justification: Chosen over the native fetch API because it automatically transforms JSON data, provides cleaner syntax for authorization headers (JWT tokens), and simplifies error handling through the .catch() block.
* qrcode.react: Justification: A lightweight, reliable library to dynamically generate SVG/Canvas QR codes on the client side based on uniquely generated Ticket IDs.
* html5-qrcode: Justification: Used for the Organizer Check-In feature. It effortlessly accesses device webcams to scan and decode digital tickets directly in the browser.

### Backend Architecture (Node.js + Express)
* Express.js: Justification: A minimalist web framework that makes setting up RESTful API routes, middleware (like JWT verification), and JSON parsing incredibly fast and readable.
* Mongoose: Justification: An Object Data Modeling (ODM) library for MongoDB. It enforces strict schemas (e.g., ensuring registrationCount cannot exceed limit), validating data before it ever hits the database.
* Bcryptjs: Justification: Crucial for security. It hashes user passwords with a salt before storing them in the database, protecting against data breaches.
* JsonWebToken (JWT): Justification: Implements stateless authentication. Instead of storing session variables on the server, JWT securely encrypts user roles and IDs into a token passed via HTTP headers.
* Nodemailer: Justification: The industry standard for sending automated emails from Node.js. Used to send digital tickets and temporary passwords.
* Socket.io: Justification: Enables WebSockets for the Real-Time Discussion Forum, allowing bi-directional, persistent communication so users see messages instantly without refreshing.

---

## Advanced Features Implementation (Tiers A, B, and C)

### Tier A: Core Advanced Features

1. QR Scanner & Attendance Tracking
* Justification: Manual attendance entry creates bottlenecks at event entry points. A built-in scanner dramatically improves logistical efficiency for Organizers.
* Implementation Approach: The frontend uses html5-qrcode to access the organizer's camera. Upon scanning a participant's ticket, the decoded eventId and ticketId are securely POSTed to a custom backend check-in route.
* Technical Decisions: The database query explicitly verifies that the ticket matches the specific event being scanned to prevent users from using tickets from other events. Once validated, the participant's attendance boolean is flipped to true.

2. Merchandise Payment Approval Workflow
* Justification: Merchandise often requires manual verification of payment screenshots (e.g., UPI transfers) before confirming an order, preventing fraudulent stock depletion.
* Implementation Approach: The registration state machine was expanded. Instead of immediately creating an Approved ticket, merchandise purchases default to a Pending state. The Organizer dashboard includes an approval table to review these orders.
* Technical Decisions: The backend was strictly programmed to pause the generation of the QR code and the Nodemailer confirmation email until the Organizer explicitly triggers the Approve endpoint.

### Tier B: Real-Time & Communication Features

1. Real-Time Discussion Forum
* Justification: Fosters community engagement and allows organizers to broadcast rapid updates or answer FAQs instantly on the Event Details page.
* Implementation Approach: Integrated socket.io to attach a WebSocket server alongside the Express REST API. 
* Technical Decisions: Utilized Socket.io's "Rooms" feature. When a user navigates to an event page, their socket automatically joins a room named after the eventId. This ensures chat messages are broadcasted only to users currently viewing that specific event, optimizing server bandwidth.

2. Organizer Password Reset Workflow
* Justification: System administrators need a secure, auditable way to restore organizer access without manually editing database hashes.
* Implementation Approach: Organizers submit a reset request. Admins view a specialized dashboard of pending requests. Upon Admin approval, the backend uses Node's crypto module to generate a secure random password.
* Technical Decisions: The new temporary password is automatically hashed via bcryptjs before hitting the database, and nodemailer immediately dispatches the raw password to the organizer's registered email, ensuring Admins never actually see the plain-text passwords.

### Tier C: Integration & Enhancement Features

1. Add to Calendar Integration
* Justification: High user-experience value with zero server overhead. It ensures participants don't forget the events they registered for.
* Implementation Approach: Built dynamic URL generators on the frontend that format the event's name, description, and dates into Google Calendar's exact hyperlink template parameters.
* Technical Decisions: Handled entirely on the client side to save backend processing power. Dates are explicitly converted to standard ISO formats to ensure proper timezone handling when the external calendar application opens.