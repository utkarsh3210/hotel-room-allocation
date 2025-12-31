import { useState, useEffect } from 'react';
import { generateRooms, bookRooms } from './utils/bookingLogic';
import type { Room } from './types';
import { HotelGrid } from './components/HotelGrid';
import { Controls } from './components/Controls';
import { Modal } from './components/Modal';
import './index.css';

function App() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [lastBookedIds, setLastBookedIds] = useState<string[]>([]);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [modalTitle, setModalTitle] = useState("Notice");

  const showModal = (msg: string, title = "Notice") => {
    setModalMessage(msg);
    setModalTitle(title);
    setModalOpen(true);
  };

  useEffect(() => {
    // Initialize rooms
    setRooms(generateRooms());
  }, []);

  const handleBook = (count: number) => {
    // Logic:
    // 1. Find best rooms
    // 2. Mark them as occupied
    // 3. Update state

    // We pass current rooms to bookRooms
    const booked = bookRooms(rooms, count);

    if (booked.length === 0) {
      showModal("Not enough contiguous or optimal rooms available!", "Booking Failed");
      return;
    }

    const bookedIds = booked.map(r => r.id);
    setLastBookedIds(bookedIds);

    // Update rooms state
    setRooms(prev => prev.map(r => {
      if (bookedIds.includes(r.id)) {
        return { ...r, occupied: true };
      }
      return r;
    }));
  };

  const handleReset = () => {
    setRooms(generateRooms()); // Reset to all empty
    setLastBookedIds([]);
  };

  const handleRandom = () => {
    // Random occupancy
    // Generate fresh rooms, then Randomly mark some as occupied
    const newRooms = generateRooms();
    newRooms.forEach(r => {
      if (Math.random() < 0.3) { // 30% occupancy
        r.occupied = true;
      }
    });
    setRooms(newRooms);
    setLastBookedIds([]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '10px' }}>
        <span style={{ color: 'var(--accent-primary)' }}>Hotel </span> Room <span style={{ color: 'var(--accent-primary)' }}>Reservation </span> System
      </h1>

      <Controls
        onBook={handleBook}
        onReset={handleReset}
        onRandom={handleRandom}
        onError={(msg) => showModal(msg, "Input Error")}
      />

      <HotelGrid rooms={rooms} lastBookedIds={lastBookedIds} />

      <Modal
        isOpen={modalOpen}
        title={modalTitle}
        message={modalMessage}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}

export default App;
