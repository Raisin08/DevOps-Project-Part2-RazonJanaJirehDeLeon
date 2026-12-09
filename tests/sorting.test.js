// Import required modules and utilities
const fs = require('fs').promises;
const { sortTasks } = require('../utils/JanaUtil');

// Mock the file system
jest.mock('fs', () => ({
    promises: {
        readFile: jest.fn(),
        writeFile: jest.fn(),
    }
}))

describe('Unit Tests for Task Sorting', () => {
    // Reset mocks before each test
    beforeEach(() => {
        jest.resetAllMocks();
    });

    describe('Positive Test Cases', () => {
        // Test Case 1: Sort tasks by name in ascending order (A-Z)
        it('sortTasks should sort tasks by name in ascending order (A-Z)', async () => {
            const mockData = JSON.stringify([
                { id: 't001', name: 'Revise CMATH' },
                { id: 't002', name: 'Buy Groceries' },
                { id: 't003', name: 'Complete DVOPS Project Part 2' }
            ]);

            fs.readFile.mockResolvedValue(mockData);

            const req = {
                query: {
                    sortBy: 'name',
                    order: 'asc'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await sortTasks(req, res);
            expect(res.status).toHaveBeenCalledWith(200);

            // Extract response
            const response = res.json.mock.calls[0][0];

            // Verify sorted order
            expect(response.length).toEqual(3);
            expect(response.map(task => task.name)).toEqual([
                'Buy Groceries',
                'Complete DVOPS Project Part 2',
                'Revise CMATH'
            ]);
        });

        // Test Case 2: Sort tasks by name in descending order
        it('sortTasks should sort tasks by name in descending order (Z-A)', async () => {

            const mockData = JSON.stringify([
                { id: 't001', name: 'Revise CMATH' },
                { id: 't002', name: 'Buy Groceries' },
                { id: 't003', name: 'Complete DVOPS Project Part 2' }
            ]);

            fs.readFile.mockResolvedValue(mockData);

            const req = {
                query: {
                    sortBy: 'name',
                    order: 'desc'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await sortTasks(req, res);

            expect(res.status).toHaveBeenCalledWith(200);

            const response = res.json.mock.calls[0][0];

            expect(response.length).toEqual(3);
            expect(response.map(task => task.name)).toEqual([
                'Revise CMATH',
                'Complete DVOPS Project Part 2',
                'Buy Groceries'
            ]);
        });

        // Test Case 3: Sort tasks by priority in ascending order
        it('sortTasks should sort tasks from high to low priority', async () => {
            const mockData = JSON.stringify([
                { id: 't001', name: 'Revise CMATH', priorityId: '2' },
                { id: 't002', name: 'Buy Groceries', priorityId: '3' },
                { id: 't003', name: 'Complete DVOPS Project Part 2', priorityId: '1' }
            ]);

            fs.readFile.mockResolvedValue(mockData);

            const req = {
                query: {
                    sortBy: 'priority',
                    order: 'asc'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await sortTasks(req, res);

            expect(res.status).toHaveBeenCalledWith(200);

            const response = res.json.mock.calls[0][0];

            expect(response.length).toEqual(3);
            expect(response.map(task => task.priorityId)).toEqual([
                '1', '2', '3'
            ]);
            expect(response.map(task => task.id)).toEqual([
                't003', 't001', 't002'
            ]);
        });

        // Test Case 4: Sort tasks by priority in descending order
        it('sortTasks should sort tasks from low to high priority', async () => {
            const mockData = JSON.stringify([
                { id: 't001', name: 'Revise Mathematics', priorityId: '2' },
                { id: 't002', name: 'Buy Groceries', priorityId: '3' }, 
                { id: 't003', name: 'Complete Report', priorityId: '1' }
            ]);

            fs.readFile.mockResolvedValue(mockData);

            const req = {
                query: {
                    sortBy: 'priority',
                    order: 'desc'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await sortTasks(req, res);

            expect(res.status).toHaveBeenCalledWith(200);

            const response = res.json.mock.calls[0][0];

            expect(response.length).toEqual(3);
            expect(response.map(task => task.priorityId)).toEqual([
                '3', '2', '1'
            ]);
            expect(response.map(task => task.id)).toEqual([
                't002', 't001', 't003'
            ]);
        });

        // Test Case 5: Sort tasks by date in ascending order
        it('sortTasks should sort tasks from earliest to latest date', async () => {
            const mockData = JSON.stringify([
                { id: 't001', name: 'Revise CMATH', year: '2026', month: 'Nov', hour: '14:00' },
                { id: 't002', name: 'Buy Groceries', year: '2027', month: 'Jan', hour: '10:00' },
                { id: 't003', name: 'Complete DVOPS Project Part 2', year: '2026', month: 'Dec', hour: '09:00' },
                { id: 't004', name: 'Finish FWEB MVP', year: '2027', month: 'Jan', hour: '17:00' },
                { id: 't005', name: 'Submit SCA Assignment', year: '2026', month: 'Nov', hour: '09:30' }
            ]);

            fs.readFile.mockResolvedValue(mockData);

            const req = {
                query: {
                    sortBy: 'date',
                    order: 'asc'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await sortTasks(req, res);
            expect(res.status).toHaveBeenCalledWith(200);

            const response = res.json.mock.calls[0][0];

            expect(response.length).toEqual(5);
            expect(response.map(task => task.id)).toEqual([
                't005', 't001', 't003', 't002', 't004'
            ]);
        })

        // Test Case 6: Sort tasks by date in descending order
        it('sortTasks should sort tasks from latest to earliest date', async () => {
            const mockData = JSON.stringify([
                { id: 't001', name: 'Revise CMATH', year: '2026', month: 'Nov', hour: '14:00' },
                { id: 't002', name: 'Buy Groceries', year: '2027', month: 'Jan', hour: '10:00' },
                { id: 't003', name: 'Complete DVOPS Project Part 2', year: '2026', month: 'Dec', hour: '09:00' },
                { id: 't004', name: 'Finish FWEB MVP', year: '2027', month: 'Jan', hour: '17:00' },
                { id: 't005', name: 'Submit SCA Assignment', year: '2026', month: 'Nov', hour: '09:30' }
            ]);

            fs.readFile.mockResolvedValue(mockData);

            const req = {
                query: {
                    sortBy: 'date',
                    order: 'desc'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await sortTasks(req, res);
            expect(res.status).toHaveBeenCalledWith(200);

            const response = res.json.mock.calls[0][0];

            expect(response.length).toEqual(5);
            expect(response.map(task => task.id)).toEqual([
                't004', 't002', 't003', 't001', 't005'
            ]);
        })
    });

    describe('Negative Test Cases', () => {
        // Test Case 7: Invalid sorting field
        it('sortTasks should return 400 for an invalid sorting field', async () => {
            const req = {
                query: {
                    sortBy: 'category',
                    order: 'asc'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await sortTasks(req, res);
            expect(res.status).toHaveBeenCalledWith(400);

            const response = res.json.mock.calls[0][0];

            expect(response.message).toEqual('Invalid sorting field. Use name, priority or date.');
            expect(fs.readFile).not.toHaveBeenCalled();
        });

        // Test Case 8: Invalid sorting order
        it('sortTasks should return 400 for an invalid sorting order', async () => {
            const req = {
                query: {
                    sortBy: 'name',
                    order: 'random'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await sortTasks(req, res);
            expect(res.status).toHaveBeenCalledWith(400);

            const response = res.json.mock.calls[0][0];
            expect(response.message).toEqual('Invalid sorting order. Use asc or desc.');
            expect(fs.readFile).not.toHaveBeenCalled();
        });

        // Test Case 9: Invalid sorting field and order
        it('sortTasks should reject an invalid sorting field before an invalid order', async () => {
            const req = {
                query: {
                    sortBy: 'invalidField',
                    order: 'invalidOrder'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await sortTasks(req, res);
            expect(res.status).toHaveBeenCalledWith(400);

            const response = res.json.mock.calls[0][0];
            expect(response.message).toEqual('Invalid sorting field. Use name, priority or date.');
            expect(fs.readFile).not.toHaveBeenCalled();
        });
    });

    describe('Edge Cases', () => {
        // Test Case 10: Sort an empty task list
        it('sortTasks should return an empty array when there are no tasks', async () => {
            const mockData = JSON.stringify([]);
            fs.readFile.mockResolvedValue(mockData);

            const req = {
                query: {
                    sortBy: 'name',
                    order: 'asc'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await sortTasks(req, res);
            expect(res.status).toHaveBeenCalledWith(200);

            const response = res.json.mock.calls[0][0];
            expect(response).toEqual([]);
        });

        // Test Case 11: Sort a single task
        it('sortTasks should return the original task when only one task exists', async () => {

            const mockData = JSON.stringify([
                { id: 't001', name: 'Complete DVOPS Project Part 2' }
            ]);

            fs.readFile.mockResolvedValue(mockData);

            const req = {
                query: {
                    sortBy: 'name',
                    order: 'desc'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await sortTasks(req, res);
            expect(res.status).toHaveBeenCalledWith(200);

            const response = res.json.mock.calls[0][0];

            expect(response.length).toEqual(1);
            expect(response).toEqual(JSON.parse(mockData));
        });

        // Test Case 12: Case-insensitive name sorting
        it('sortTasks should sort task names regardless of letter casing', async () => {

            const mockData = JSON.stringify([
                { id: 't001', name: 'machine Research' },
                { id: 't002', name: 'IoT project' },
                { id: 't003', name: 'amdt assignment' },
                { id: 't004', name: 'Complete DVOPS Project Part 2' }
            ]);

            fs.readFile.mockResolvedValue(mockData);

            const req = {
                query: {
                    sortBy: 'name',
                    order: 'asc'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await sortTasks(req, res);
            expect(res.status).toHaveBeenCalledWith(200);

            const response = res.json.mock.calls[0][0];

            expect(response.length).toEqual(4);
            expect(response.map(task => task.name)).toEqual([
                'amdt assignment', 'Complete DVOPS Project Part 2', 'IoT project', 'machine Research'
            ]);
        });

        // Test Case 13: Sort tasks with identical priorities
        it('sortTasks should preserve the relative order of tasks with equal priorities', async () => {
            const mockData = JSON.stringify([
                { id: 't001', name: 'Revise CMATH', priorityId: '2' },
                { id: 't002', name: 'Complete DVOPS Project Part 2', priorityId: '1' },
                { id: 't003', name: 'Submit SCA Assignment', priorityId: '2' },
                { id: 't004', name: 'Finish FWEB MVP', priorityId: '1' }
            ]);

            fs.readFile.mockResolvedValue(mockData);

            const req = {
                query: {
                    sortBy: 'priority',
                    order: 'asc'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await sortTasks(req, res);
            expect(res.status).toHaveBeenCalledWith(200);

            const response = res.json.mock.calls[0][0];

            expect(response.length).toEqual(4);
            expect(response.map(task => task.id)).toEqual([
                't002', 't004', 't001', 't003'
            ]);
        });
    });

    describe('Default Behaviour', () => {
        // Test Case 14: Default sorting parameters
        it('sortTasks should default to name ascending when no parameters are provided', async () => {

            const mockData = JSON.stringify([
                { id: 't001', name: 'Revise CMATH' },
                { id: 't002', name: 'Buy Groceries' },
                { id: 't003', name: 'Complete DVOPS Project Part 2' }
            ]);

            fs.readFile.mockResolvedValue(mockData);

            const req = {
                query: {}
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await sortTasks(req, res);
            expect(res.status).toHaveBeenCalledWith(200);

            const response = res.json.mock.calls[0][0];

            expect(response.length).toEqual(3);
            expect(response.map(task => task.name)).toEqual([
                'Buy Groceries', 'Complete DVOPS Project Part 2', 'Revise CMATH'
            ]);
        });
    });

    describe('Error Handling and Exceptions', () => {
        // Test Case 15: Missing task file
        it('sortTasks should use the template file when the task file does not exist', async () => {
            const mockError = new Error('File not found');
            mockError.code = 'ENOENT';

            const mockData = JSON.stringify([
                { id: 't001', name: 'Complete DVOPS Project Part 2' },
                { id: 't002', name: 'Buy Groceries' }
            ]);

            fs.readFile.mockRejectedValueOnce(mockError).mockResolvedValueOnce(mockData);

            const req = {
                query: {
                    sortBy: 'name',
                    order: 'asc'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await sortTasks(req, res);
            expect(res.status).toHaveBeenCalledWith(200);

            const response = res.json.mock.calls[0][0];
            expect(response.map(task => task.name)).toEqual([
                'Buy Groceries',
                'Complete DVOPS Project Part 2'
            ]);

            expect(fs.readFile).toHaveBeenCalledTimes(2);
            expect(fs.readFile).toHaveBeenNthCalledWith(1, require('path').join('utils', 'task.json'), 'utf8');
            expect(fs.readFile).toHaveBeenNthCalledWith(2, require('path').join('utils', 'task.template.json'), 'utf8');
        });

        // Test Case 16: Unexpected file-reading error
        it('sortTasks should return 500 when an unexpected file-reading error occurs', async () => {
            const mockError = new Error('Permission denied');
            mockError.code = 'EACCES';

            fs.readFile.mockRejectedValue(mockError);

            const req = {
                query: {
                    sortBy: 'name',
                    order: 'asc'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await sortTasks(req, res);
            expect(res.status).toHaveBeenCalledWith(500);

            const response = res.json.mock.calls[0][0];
            expect(response.message).toEqual('Permission denied');
            expect(fs.readFile).toHaveBeenCalledTimes(1);
        });

        // Test Case 17: Malformed JSON data
        it('sortTasks should return 500 when task data contains invalid JSON', async () => {
            fs.readFile.mockResolvedValue('Invalid JSON data');

            const req = {
                query: {
                    sortBy: 'name',
                    order: 'asc'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await sortTasks(req, res);
            expect(res.status).toHaveBeenCalledWith(500);

            const response = res.json.mock.calls[0][0];

            expect(response.message).toEqual(expect.any(String));
            expect(response.message.length).toBeGreaterThan(0);
            expect(fs.readFile).toHaveBeenCalledTimes(1);
        });

        // Test Case 18: Template file-reading failure
        it('sortTasks should return 500 when the template file cannot be read', async () => {
            const taskError = new Error('Task file not found');
            taskError.code = 'ENOENT';

            const templateError = new Error('Template file not found');
            templateError.code = 'ENOENT';

            fs.readFile.mockRejectedValueOnce(taskError).mockRejectedValueOnce(templateError);

            const req = {
                query: {
                    sortBy: 'name',
                    order: 'asc'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await sortTasks(req, res);
            expect(res.status).toHaveBeenCalledWith(500);

            const response = res.json.mock.calls[0][0];
            expect(response.message).toEqual('Template file not found');
            expect(fs.readFile).toHaveBeenCalledTimes(2);
        });
    })
});