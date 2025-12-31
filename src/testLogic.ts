import { generateRooms, bookRooms } from './utils/bookingLogic';
import type { Room } from './types';

function runTests() {
    console.log('Running Tests...');
    let passed = 0;
    let total = 0;

    function assert(condition: boolean, msg: string) {
        total++;
        if (condition) {
            // console.log(`✅ ${msg}`);
            passed++;
        } else {
            console.error(`❌ ${msg}`);
        }
    }

    // Helper to make specific rooms available, others occupied
    function setupHotel(availableIds: string[]): Room[] {
        const rooms = generateRooms();
        rooms.forEach(r => {
            r.occupied = !availableIds.includes(r.id);
        });
        return rooms;
    }

    // Logic sanity check
    const allRooms = generateRooms();
    assert(allRooms.length === 97, 'Hotel has 97 rooms');

    // Case 1: Same Floor Optimization
    // Floor 1: 101, 102, 105, 106. Request 4.
    // Should select 101, 102, 105, 106
    const case1Ids = ['101', '102', '105', '106', '201', '202'];
    // Added 201, 202 to distract. But Floor 1 has 4 rooms. Request 4.
    // Priority 1: Same floor.
    // Floor 1 has 4 rooms. They satisfy count. They should be picked.
    const hotel1 = setupHotel(case1Ids);
    const res1 = bookRooms(hotel1, 4);
    const res1Ids = res1.map(r => r.id).sort();
    assert(res1Ids.join(',') === '101,102,105,106', 'Case 1: Same Floor priority');

    // Case 2: Cross Floor Optimization
    // Floor 1: 101, 102 (Only 2)
    // Floor 2: 201, 202, 203, 210
    // Floor 3: 301, 302
    // Request 4.
    // Available on Floor 1: 2 rooms (Not enough)
    // Available on Floor 2: 4 rooms (Enough! Should pick Floor 2?)
    // Wait, Prompt Example 2 says:
    // "If only 2 rooms are available on Floor 1 (e.g. 101, 102): The system will select rooms 201, 202 from Floor 2... because..."
    // Wait, the prompt implies "If rooms are NOT available on the same floor...".
    // A floor IS available (Floor 2 has 201, 202, 203, 210).
    // So it should pick Floor 2 (Same Floor Priority).
    // My Logic: "Priority is to book rooms on the same floor first."
    // So if Floor 2 has 4 rooms, it should pick Floor 2.
    // But the example says: "The system will select rooms 201, 202 from Floor 2" -- wait, "select rooms 201, 202 from Floor 2" implies it selected {101, 102, 201, 202}?
    // Ah, the example scenario text:
    // "If only 2 rooms are available on Floor 1... The system will select rooms 201, 202 from Floor 2 ... as this minimizes ... travel times."
    // This implies the booking is 101, 102 AND 201, 202.
    // Because the user wanted 4 rooms.
    // Floor 1 has 2. Floor 2 has 4.
    // Why didn't it take all 4 from Floor 2?
    // "Priority is to book rooms on the same floor first."
    // Rule 4: "If the required number of rooms is unavailable on ANY ONE floor, booking should span across floors..."
    // So if Floor 2 has 4 rooms, it IS available on "one floor". So it should take Floor 2.
    // UNLESS the prompt example assumes Floor 2 ALSO doesn't have 4 rooms?
    // Example Scenario 1 was: Floor 2: 201, 202, 203, 210.
    // Example Scenario 3 (Scenario 2 in my list): "If only 2 rooms are available on Floor 1..."
    // It doesn't explicitly modify Floor 2 state from Scenario 1.
    // IF floor 2 has 4 rooms, taking all 4 on Floor 2 is "Same Floor".
    // Taking 2 on Floor 1 and 2 on Floor 2 is "Cross Floor".
    // Rule 2 says "Priority is to book rooms on the same floor first."
    // So Floor 2 *should* be preferred over split.
    // UNLESS "Priority is to book rooms on the same floor first" means "Minimize the number of floors used"? Or "Try to find a single floor solution".
    // If Floor 2 has 4 rooms, that is a single floor solution.
    // Split 1+2 is a multi-floor solution.
    // So Floor 2 should win.

    // BUT, maybe the Example assumes Floor 2 is also full/limited?
    // "If only 2 rooms are available on Floor 1..." -- Does not mention Floor 2 availability changes.
    // Maybe I should assume strict adherence to Rule 2.
    // If a single floor can satisfy, do it.

    // Let's test "Split" case.
    // Setup: Floor 1 has 101, 102. Floor 2 has 201, 202.
    // Request 4.
    // Neither floor has 4.
    // Should pick 101, 102, 201, 202.
    const case2Ids = ['101', '102', '201', '202', '301', '302']; // Floor 3 as distractor.
    const hotel2 = setupHotel(case2Ids);
    const res2 = bookRooms(hotel2, 4);
    const res2Ids = res2.map(r => r.id).sort();
    assert(res2Ids.join(',') === '101,102,201,202', 'Case 2: Cross Floor Split (Min Travel)');

    console.log(`Passed: ${passed}/${total}`);
}

runTests();
