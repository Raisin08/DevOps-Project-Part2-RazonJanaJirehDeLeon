// Import required modules and utilities
const fs = require('fs').promises;
const { filterTasks } = require('../utils/JanaUtil');

// Mock the file system
jest.mock('fs', () => ({
    promises: {
        readFile: jest.fn(),
        writeFile: jest.fn(),
    }
}))

describe('Unit Tests for Task Filtering', () => {
    // Reset mocks before each test
    beforeEach(() => {
        jest.resetAllMocks();
    });

    describe('Positive Test Cases', () => {
        // Test Case 1: Filter tasks by category
        it('filterTasks should return tasks matching the selected category', async () => {
            const mockData = JSON.stringify([
                { id: 't001', name: 'Revise CMATH', categoryId: '1' },
                { id: 't002', name: 'Buy Groceries', categoryId: '2' },
                { id: 't003', name: 'Complete DVOPS Project Part 2', categoryId: '1' }
            ]);

            fs.readFile.mockResolvedValue(mockData);

            const req = {
                query: {
                    categoryId: '1'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await filterTasks(req, res);
            expect(res.status).toHaveBeenCalledWith(200);

            // Exract response
            const response = res.json.mock.calls[0][0];

            // Verify filtered tasks
            expect(response.length).toEqual(2);
            expect(response.map(task => task.id)).toEqual([
                't001', 't003'
            ]);
        });
    });
});