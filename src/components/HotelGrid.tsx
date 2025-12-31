import React from 'react';
import type { Room } from '../types';
import { RoomCell } from './RoomCell';
import styles from './HotelGrid.module.css';

interface HotelGridProps {
    rooms: Room[];
    lastBookedIds: string[];
}

export const HotelGrid: React.FC<HotelGridProps> = ({ rooms, lastBookedIds }) => {
    // Group rooms by floor
    const floors = React.useMemo(() => {
        const map: { [key: number]: Room[] } = {};
        rooms.forEach(r => {
            if (!map[r.floor]) map[r.floor] = [];
            map[r.floor].push(r);
        });
        // Return keys 10 down to 1
        return Object.keys(map).map(Number).sort((a, b) => b - a);
    }, [rooms]);

    // Helper to get rooms for a floor sorted by number
    const getRoomsForFloor = (f: number) => {
        return rooms.filter(r => r.floor === f).sort((a, b) => a.number - b.number);
    };

    return (
        <div className={styles.gridContainer}>
            <div className={styles.stairsLift}>
                Stairs / Lift
            </div>
            <div className={styles.floorsContainer}>
                {floors.map(floorNum => (
                    <div key={floorNum} className={styles.floorRow}>
                        <div className={styles.floorLabel}>Floor {floorNum}</div>
                        {getRoomsForFloor(floorNum).map(room => (
                            <div key={room.id}>
                                <RoomCell
                                    room={room}
                                    isSelected={lastBookedIds.includes(room.id)}
                                />
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
};
