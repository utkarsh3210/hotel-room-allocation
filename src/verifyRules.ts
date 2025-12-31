import { generateRooms, bookRooms } from './utils/bookingLogic';
import type { Room } from './types';

function runScenarioTests() {
    console.log('--- Verifying Booking Rules ---');

    // Helper to setup specific rooms
    function setupHotel(availableIds: string[]): Room[] {
        const rooms = generateRooms();
        rooms.forEach(r => {
            r.occupied = !availableIds.includes(r.id);
        });
        return rooms;
    }

    // --- Scenario 1 ---
    // Available: Floor 1: 101, 102, 105, 106.
    // Request 4.
    // Expect: 101, 102, 105, 106 (Same Floor, Min Span)
    const sc1Ids = ['101', '102', '105', '106', '201', '202']; // Add distractors
    const hotel1 = setupHotel(sc1Ids);
    console.log('\nScenario 1: Request 4. Available: 101, 102, 105, 106 (Floor 1).');
    const res1 = bookRooms(hotel1, 4);
    const ids1 = res1.map(r => r.id).sort((a, b) => Number(a) - Number(b)); // Num sort
    console.log('Selected:', ids1.join(', '));

    if (ids1.join(',') === '101,102,105,106') {
        console.log('✅ Rule 3 Passed: Minimized total travel time on same floor.');
    } else {
        console.error('❌ Failed Scenario 1');
    }

    // --- Scenario 2 (User's Example 3) ---
    // "If only 2 rooms are available on Floor 1 (101, 102)"
    // "The system will select rooms 201, 202 from Floor 2" (assuming Request 4 and Floor 2 has 201, 202)
    // Interpretation: Split booking 101, 102 + 201, 202.
    const sc2Ids = ['101', '102', '201', '202', '301', '302']; // Only 2 on Flr 1, 2 on Flr 2.
    const hotel2 = setupHotel(sc2Ids);
    console.log('\nScenario 2: Request 4. Available: 101, 102 (F1), 201, 202 (F2).');
    const res2 = bookRooms(hotel2, 4);
    const ids2 = res2.map(r => r.id).sort((a, b) => Number(a) - Number(b));
    console.log('Selected:', ids2.join(', '));

    const expected2 = ['101', '102', '201', '202'];
    if (ids2.join(',') === expected2.join(',')) {
        console.log('✅ Rule 4 Passed: Spanned across floors minimizing combined vertical/horizontal time.');
    } else {
        console.error('❌ Failed Scenario 2. Got: ' + ids2.join(', '));
    }
}

runScenarioTests();
