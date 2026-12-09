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

        // Test Case 2: Filter tasks by priority
        it('filterTasks should return tasks matching the selected priority', async () => {
            const mockData = JSON.stringify([
                { id: 't001', name: 'Revise CMATH', priorityId: '2' },
                { id: 't002', name: 'Buy Groceries', priorityId: '3' },
                { id: 't003', name: 'Complete DVOPS Project Part 2', priorityId: '1' },
                { id: 't004', name: 'Submit SCA Assignment', priorityId: '1' }
            ]);

            fs.readFile.mockResolvedValue(mockData);

            const req = {
                query: {
                    priorityId: '1'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await filterTasks(req, res);

            expect(res.status).toHaveBeenCalledWith(200);

            const response = res.json.mock.calls[0][0];

            expect(response.length).toEqual(2);
            expect(response.map(task => task.id)).toEqual([
                't003', 't004'
            ]);
        });

        // Test Case 3: Filter tasks by status
        it('filterTasks should return tasks matching the selected status', async () => {

            const mockData = JSON.stringify([
                {
                    id: 't001',
                    name: 'Revise CMATH',
                    statusId: '1'
                },
                {
                    id: 't002',
                    name: 'Buy Groceries',
                    statusId: '2'
                },
                {
                    id: 't003',
                    name: 'Complete DVOPS Project Part 2',
                    statusId: '1'
                },
                {
                    id: 't004',
                    name: 'Submit SCA Assignment',
                    statusId: '3'
                }
            ]);

            fs.readFile.mockResolvedValue(mockData);

            const req = {
                query: {
                    statusId: '1'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await filterTasks(req, res);

            expect(res.status).toHaveBeenCalledWith(200);

            const response = res.json.mock.calls[0][0];

            expect(response.length).toEqual(2);
            expect(response.map(task => task.id)).toEqual([
                't001', 't003'
            ]);
        });

        // Test Case 4: Filter tasks by subject
        it('filterTasks should return tasks matching the selected subject', async () => {
            const mockData = JSON.stringify([
                { id: 't001', name: 'Revise CMATH', subjectId: 'CMATH' },
                { id: 't002', name: 'Buy Groceries', subjectId: null },
                { id: 't003', name: 'Complete DVOPS Report', subjectId: 'DVOPS' },
                { id: 't004', name: 'Complete CMATH Tutorial', subjectId: 'CMATH' }
            ]);

            fs.readFile.mockResolvedValue(mockData);

            const req = {
                query: {
                    subjectId: 'CMATH'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await filterTasks(req, res);

            expect(res.status).toHaveBeenCalledWith(200);

            const response = res.json.mock.calls[0][0];

            expect(response.length).toEqual(2);
            expect(response.map(task => task.id)).toEqual([
                't001', 't004'
            ]);
        });

        // Test Case 5: Filter tasks by multiple criteria
        it('filterTasks should return tasks matching all selected criteria', async () => {
            const mockData = JSON.stringify([
                { id: 't001', name: 'Complete DevOps Project Part 2', categoryId: '1', priorityId: '1', statusId: '1', subjectId: 'DVOPS'},
                { id: 't002',name: 'Successfully Test Backend', categoryId: '2', priorityId: '1', statusId: '1', subjectId: 'DVOPS' },
                { id: 't003', name: 'Successfully Test Frontend',categoryId: '1',priorityId: '2',statusId: '1',subjectId: 'DVOPS' },
                { id: 't004', name: 'Submit SCA Assignment', categoryId: '1', priorityId: '1', statusId: '2', subjectId: 'SCA' },
                { id: 't005', name: 'Revise CMATH', categoryId: '1', priorityId: '1', statusId: '1', subjectId: 'CMATH' },
                { id: 't006', name: 'Complete DevOps Project Part 3', categoryId: '1', priorityId: '1', statusId: '1', subjectId: 'DVOPS' }
            ]);

            fs.readFile.mockResolvedValue(mockData);

            const req = {
                query: {
                    categoryId: '1',
                    priorityId: '1',
                    statusId: '1',
                    subjectId: 'DVOPS'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await filterTasks(req, res);

            expect(res.status).toHaveBeenCalledWith(200);

            const response = res.json.mock.calls[0][0];

            expect(response.length).toEqual(2);
            expect(response.map(task => task.id)).toEqual([
                't001', 't006'
            ]);
        });
    });

    describe('Negative Test Cases', () => {
        // Test Case 6: No filtering criteria provided
        it('filterTasks should return 400 when no filter criteria are provided', async () => {
            const req = {
                query: {}
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await filterTasks(req, res);

            expect(res.status).toHaveBeenCalledWith(400);

            const response = res.json.mock.calls[0][0];
            expect(response.error).toEqual('At least one filter option is required');
            expect(fs.readFile).not.toHaveBeenCalled();
        });

        // Test Case 7: Empty filtering criteria
        it('filterTasks should return 400 when all filter criteria are empty', async () => {
            const req = {
                query: {
                    categoryId: '',
                    priorityId: '',
                    statusId: '',
                    subjectId: ''
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await filterTasks(req, res);
            expect(res.status).toHaveBeenCalledWith(400);

            const response = res.json.mock.calls[0][0];
            expect(response.error).toEqual('At least one filter option is required');
            expect(fs.readFile).not.toHaveBeenCalled();
        });
    });

    describe('Edge Cases', () => {
        // Test Case 8: Filter an empty task list
        it('filterTasks should return an empty array when there are no tasks', async () => {
            const mockData = JSON.stringify([]);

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

            const response = res.json.mock.calls[0][0];
            expect(response).toEqual([]);
        });

        // Test Case 9: No matching tasks
        it('filterTasks should return an empty array when no tasks match the criteria', async () => {
            const mockData = JSON.stringify([
                { id: 't001', name: 'Revise CMATH', categoryId: '1' },
                { id: 't002', name: 'Complete DVOPS Project Part 2', categoryId: '1' },
                { id: 't003', name: 'Buy Groceries', categoryId: '2' }
            ]);

            fs.readFile.mockResolvedValue(mockData);

            const req = {
                query: {
                    categoryId: '3'
                }
            };

            const res = {
                status: jest.fn().mockReturnThis(),
                json: jest.fn()
            };

            await filterTasks(req, res);
            expect(res.status).toHaveBeenCalledWith(200);

            const response = res.json.mock.calls[0][0];
            expect(response).toEqual([]);
        });

        // Test Case 10: All tasks match the filter
        it('filterTasks should return all tasks when every task matches the criteria', async () => {
            const mockData = JSON.stringify([
                { id: 't001', name: 'Revise CMATH', categoryId: '1' },
                { id: 't002', name: 'Complete DVOPS Project Part 2', categoryId: '1' },
                { id: 't003', name: 'Submit SCA Assignment', categoryId: '1' }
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

            const response = res.json.mock.calls[0][0];

            expect(response.length).toEqual(3);
            expect(response).toEqual(JSON.parse(mockData));
        });

        // Test Case 11: Filter a single matching task
        it('filterTasks should return the task when a single task matches the criteria', async () => {
            const mockData = JSON.stringify([
                { id: 't001', name: 'Complete Report', categoryId: '1' }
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

            const response = res.json.mock.calls[0][0];

            expect(response.length).toEqual(1);
            expect(response).toEqual(JSON.parse(mockData));
        });
    })

    describe('Error Handling and Exceptions', () => {
        // Test Case 12: Missing task file
        it('filterTasks should use the template file when the task file does not exist', async () => {
            const mockError = new Error('File not found');
            mockError.code = 'ENOENT';

            const mockData = JSON.stringify([
                { id: 't001', name: 'Complete DVOPS Project Part 2', categoryId: '1' },
                { id: 't002', name: 'Buy Groceries', categoryId: '2' }
            ]);

            fs.readFile.mockRejectedValueOnce(mockError).mockResolvedValueOnce(mockData);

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

            const response = res.json.mock.calls[0][0];

            expect(response.length).toEqual(1);
            expect(response.map(task => task.id)).toEqual(['t001']);

            expect(fs.readFile).toHaveBeenCalledTimes(2);
            expect(fs.readFile).toHaveBeenNthCalledWith(1, require('path').join('utils', 'task.json'), 'utf8');
            expect(fs.readFile).toHaveBeenNthCalledWith(2, require('path').join('utils', 'task.template.json'), 'utf8');
        });

        // Test Case 13: Unexpected file-reading error
        it('filterTasks should return 500 when an unexpected file-reading error occurs', async () => {
            const mockError = new Error('Permission denied');
            mockError.code = 'EACCES';

            fs.readFile.mockRejectedValue(mockError);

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
            expect(res.status).toHaveBeenCalledWith(500);

            const response = res.json.mock.calls[0][0];
            expect(response.message).toEqual('Permission denied');
            expect(fs.readFile).toHaveBeenCalledTimes(1);
        });

        // Test Case 14: Malformed JSON data
        it('filterTasks should return 500 when task data contains invalid JSON', async () => {
            fs.readFile.mockResolvedValue('Invalid JSON data');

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
            expect(res.status).toHaveBeenCalledWith(500);

            const response = res.json.mock.calls[0][0];

            expect(response.message).toEqual(expect.any(String));
            expect(response.message.length).toBeGreaterThan(0);
            expect(fs.readFile).toHaveBeenCalledTimes(1);
        });

        // Test Case 15: Template file-reading failure
        it('filterTasks should return 500 when the template file cannot be read', async () => {
            const taskError = new Error('Task file not found');
            taskError.code = 'ENOENT';

            const templateError = new Error('Template file not found');
            templateError.code = 'ENOENT';

            fs.readFile.mockRejectedValueOnce(taskError).mockRejectedValueOnce(templateError);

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
            expect(res.status).toHaveBeenCalledWith(500);

            const response = res.json.mock.calls[0][0];

            expect(response.message).toEqual('Template file not found');
            expect(fs.readFile).toHaveBeenCalledTimes(2);
        });
    })
});