import React from 'react';
import type { Room } from '../types';
import styles from './RoomCell.module.css';

interface RoomCellProps {
    room: Room;
    isSelected?: boolean;
}

export const RoomCell: React.FC<RoomCellProps> = ({ room, isSelected }) => {
    let statusClass = '';
    if (room.occupied) statusClass = styles.occupied;
    if (isSelected) statusClass = styles.selected;

    return (
        <div
            className={`${styles.room} ${statusClass} ${isSelected ? styles.justBooked : ''}`}
            title={`Room ${room.id} (Floor ${room.floor})`}
        >
            {room.id}
        </div>
    );
};
