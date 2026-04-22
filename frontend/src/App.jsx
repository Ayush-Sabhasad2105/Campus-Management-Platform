import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import ManageClubs from './pages/ManageClubs';
import CreateEvent from './pages/CreateEvent';
import OngoingEvents from './pages/OngoingEvents';
import OrganizerProfile from './pages/OrganizerProfile';
import EditEvent from './pages/EditEvent';
import EventDetails from './pages/Eventdetails';
import PasswordResets from './pages/PasswordResets';
import RequestReset from './pages/RequestReset';
import BrowseEvents from './pages/BrowseEvents';
import ParticipantEventDetails from './pages/ParticipantEventDetails';
import Profile from './pages/ParticipantProfile';
import ParticipantClubs from './pages/Participantclubs';
import ParticipantOrganizerDetail from './pages/ParticipantOrganizerDetail';
import OrganizerScanner from './pages/Organizerscanner';
import OrganizerMerchOrders from './pages/OrganizerMerchOrders';

import Admindashboard from './pages/Admindashboard';
import Organizerdashboard from './pages/Organizerdashboard';
import Participantdashboard from './pages/Participantdashboard';

function App() {

  return (

    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/admin/dashboard" element={<Admindashboard />} />
        <Route path="/admin/password-resets" element={<PasswordResets />} />
        <Route path="/admin/manage-clubs" element={<ManageClubs />} />
        <Route path="/organizer/dashboard" element={<Organizerdashboard />} />
        <Route path="/organizer/create-event" element={<CreateEvent />} />
        <Route path="/organizer/ongoing-events" element={<OngoingEvents />} />
        <Route path="/organizer/profile" element={<OrganizerProfile />} />
        <Route path="/organizer/edit-event/:id" className="hover:text-blue-200" element={<EditEvent />} />
        <Route path="/organizer/event/:id" element={<EventDetails />} />
        <Route path="/organizer/scan/:id" element={<OrganizerScanner />} />
        <Route path="/organizer/events/:id/merch" element={<OrganizerMerchOrders />} />
        <Route path="/participant/dashboard" element={<Participantdashboard />} />
        <Route path="/participant/browse" element={<BrowseEvents />} />
        <Route path="/participant/event/:id" element={<ParticipantEventDetails />} />
        <Route path="/participant/profile" element={<Profile />} />
        <Route path="/participant/clubs" element={<ParticipantClubs />} />
        <Route path="/participant/clubs/:id" element={<ParticipantOrganizerDetail />} />
        <Route path="/request-reset" element={<RequestReset />} />

      </Routes>
    </Router>
  );
}

export default App;