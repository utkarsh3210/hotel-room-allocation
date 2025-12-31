import type { Room } from '../types';

export const FLOORS = 10;
export const ROOMS_PER_FLOOR = [10, 10, 10, 10, 10, 10, 10, 10, 10, 7];

// Generate initial hotel state
export const generateRooms = (): Room[] => {
    const rooms: Room[] = [];
    for (let f = 1; f <= FLOORS; f++) {
        const count = ROOMS_PER_FLOOR[f - 1];
        for (let r = 1; r <= count; r++) {
            const roomNumber = f * 100 + r;
            // Floor 10 rooms are 1001-1007.
            // Logic: 1 * 100 + 10 = 110. Correct.
            // 10 * 100 + 1 = 1001. Correct.

            rooms.push({
                id: roomNumber.toString(),
                floor: f,
                number: r,
                occupied: false,
            });
        }
    }
    return rooms;
};

// Calculate cost between two rooms
export const calculateCost = (r1: Room, r2: Room): number => {
    const vertical = Math.abs(r1.floor - r2.floor) * 2;
    const horizontal = Math.abs(r1.number - r2.number) * 1;
    return vertical + horizontal;
};


// Helper: Calculate total travel time for a set of rooms (Sum of pairwise)
export const calculateClusterScore = (rooms: Room[]): number => {
    let score = 0;
    for (let i = 0; i < rooms.length; i++) {
        for (let j = i + 1; j < rooms.length; j++) {
            score += calculateCost(rooms[i], rooms[j]);
        }
    }
    return score;
};

export const bookRooms = (allRooms: Room[], count: number): Room[] => {
    const availableRooms = allRooms.filter(r => !r.occupied);
    if (availableRooms.length < count) {
        return []; // Not enough rooms
    }

    // 1. Try Same Floor
    const roomsByFloor: { [key: number]: Room[] } = {};
    for (const r of availableRooms) {
        if (!roomsByFloor[r.floor]) roomsByFloor[r.floor] = [];
        roomsByFloor[r.floor].push(r);
    }

    let bestSameFloorRooms: Room[] | null = null;
    let minSpan = Infinity;

    // Sort floor keys to ensure lower floors are checked first/last as needed
    const floors = Object.keys(roomsByFloor).map(Number).sort((a, b) => a - b);

    for (const f of floors) {
        const floorRooms = roomsByFloor[f];
        if (floorRooms.length >= count) {
            floorRooms.sort((a, b) => a.number - b.number);
            for (let i = 0; i <= floorRooms.length - count; i++) {
                const window = floorRooms.slice(i, i + count);
                const span = window[window.length - 1].number - window[0].number;
                // Strict less: prefers lower floor found first
                if (span < minSpan) {
                    minSpan = span;
                    bestSameFloorRooms = window;
                }
            }
        }
    }

    if (bestSameFloorRooms) {
        return bestSameFloorRooms;
    }

    // 2. Cross-Floor (Min-Travel-Time Cluster)
    // Heuristic: Iterate every available room as a Pivot, find nearest neighbors, score.

    let bestCluster: Room[] | null = null;
    let minClusterScore = Infinity;

    // Sort available rooms for deterministic behavior
    availableRooms.sort((a, b) => {
        if (a.floor !== b.floor) return a.floor - b.floor;
        return a.number - b.number;
    });

    for (const pivot of availableRooms) {
        // Calculate distance from pivot to all other rooms
        const others = availableRooms.filter(r => r.id !== pivot.id).map(r => ({
            room: r,
            dist: calculateCost(pivot, r)
        }));

        // Sort by distance ASC
        others.sort((a, b) => {
            if (a.dist !== b.dist) return a.dist - b.dist;
            // Tie-break: closer to ground or smaller number
            if (a.room.floor !== b.room.floor) return Math.abs(a.room.floor - pivot.floor) - Math.abs(b.room.floor - pivot.floor);
            return a.room.number - b.room.number;
        });

        // Take top (count - 1)
        if (others.length < count - 1) continue;

        const candidateSet = [pivot, ...others.slice(0, count - 1).map(o => o.room)];

        // Calculate full score (sum of pairwise)
        const score = calculateClusterScore(candidateSet);

        if (score < minClusterScore) {
            minClusterScore = score;
            bestCluster = candidateSet;
        }
    }

    return bestCluster || [];
};

