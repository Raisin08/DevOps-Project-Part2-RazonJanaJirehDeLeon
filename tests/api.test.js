const request = require('supertest');
const fs = require('fs').promises;
const path = require('path');
const { app, server } = require('../index');

const tasksFile = path.join(__dirname, '../utils/task.json');

const testTasks = [
    {
        id: 't001',
        name: 'Revise CMATH',
        categoryId: '1',
        priorityId: '2',
        statusId: '1',
        subjectId: 'CMATH',
        year: '2026',
        month: 'Nov',
        hour: '14:00'
    },
    {
        id: 't002',
        name: 'Complete DVOPS Project Part 2',
        categoryId: '1',
        priorityId: '1',
        statusId: '1',
        subjectId: 'DVOPS',
        year: '2026',
        month: 'Dec',
        hour: '10:00'
    },
    {
        id: 't003',
        name: 'Buy Groceries',
        categoryId: '2',
        priorityId: '3',
        statusId: '2',
        subjectId: null,
        year: '2027',
        month: 'Jan',
        hour: '17:00'
    },
    {
        id: 't004',
        name: 'Finish FWEB MVP',
        categoryId: '1',
        priorityId: '1',
        statusId: '2',
        subjectId: 'FWEB',
        year: '2026',
        month: 'Nov',
        hour: '09:00'
    },
    {
        id: 't005',
        name: 'Submit SCA Assignment',
        categoryId: '1',
        priorityId: '2',
        statusId: '1',
        subjectId: 'SCA',
        year: '2026',
        month: 'Nov',
        hour: '09:30'
    }
];

let originalData;
let originalFileExists = false;
let backupReady = false;

// Back up the original task data
beforeAll(async () => {

    try {
        originalData = await fs.readFile(tasksFile);
        originalFileExists = true;
    } catch (error) {
        if (error.code !== 'ENOENT') {
            throw error;
        }
    }

    backupReady = true;
});

// Reset test data before every test
beforeEach(async () => {

    await fs.writeFile(
        tasksFile,
        JSON.stringify(testTasks, null, 2),
        'utf8'
    );
});

// Restore original task data and close the server
afterAll(async () => {

    try {
        if (backupReady) {
            if (originalFileExists) {
                await fs.writeFile(tasksFile, originalData);
            } else {
                await fs.rm(tasksFile, { force: true });
            }
        }
    } finally {
        await new Promise(resolve => server.close(resolve));
    }
});

describe('Task Management API', () => {
    describe('Task Sorting API', () => {
        describe('Positive Test Cases', () => {
            // Test Case 1: Sort by name in ascending order
            it('GET /tasks should sort tasks by name in ascending order', async () => {
                const res = await request(app)
                    .get('/tasks')
                    .query({
                        sortBy: 'name',
                        order: 'asc'
                    });

                expect(res.status).toBe(200);
                expect(res.body.length).toBe(5);
                expect(res.body.map(task => task.name)).toEqual([
                    'Buy Groceries', 'Complete DVOPS Project Part 2', 'Finish FWEB MVP','Revise CMATH', 'Submit SCA Assignment'
                ]);
            });

            // Test Case 2: Sort by name in descending order
            it('GET /tasks should sort tasks by name in descending order', async () => {
                const res = await request(app)
                    .get('/tasks')
                    .query({
                        sortBy: 'name',
                        order: 'desc'
                    });

                expect(res.status).toBe(200);
                expect(res.body.length).toBe(5);
                expect(res.body.map(task => task.name)).toEqual([
                    'Submit SCA Assignment', 'Revise CMATH', 'Finish FWEB MVP', 'Complete DVOPS Project Part 2', 'Buy Groceries'
                ]);
            });

            // Test Case 3: Sort by priority in ascending order
            it('GET /tasks should sort tasks by priority in ascending order', async () => {
                const res = await request(app)
                    .get('/tasks')
                    .query({
                        sortBy: 'priority',
                        order: 'asc'
                    });

                expect(res.status).toBe(200);
                expect(res.body.length).toBe(5);

                expect(res.body.map(task => task.priorityId)).toEqual([
                    '1', '1', '2', '2', '3'
                ]);

                expect(res.body.map(task => task.id)).toEqual([
                    't002', 't004', 't001', 't005', 't003'
                ]);
            });

            // Test Case 4: Sort by priority in descending order
            it('GET /tasks should sort tasks by priority in descending order', async () => {
                const res = await request(app)
                    .get('/tasks')
                    .query({
                        sortBy: 'priority',
                        order: 'desc'
                    });

                expect(res.status).toBe(200);
                expect(res.body.length).toBe(5);

                expect(res.body.map(task => task.priorityId)).toEqual([
                    '3', '2', '2', '1', '1'
                ]);

                expect(res.body.map(task => task.id)).toEqual([
                    't003', 't001', 't005', 't002', 't004'
                ]);
            });

            // Test Case 5: Sort by date in ascending order
            it('GET /tasks should sort tasks from earliest to latest', async () => {
                const res = await request(app)
                    .get('/tasks')
                    .query({
                        sortBy: 'date',
                        order: 'asc'
                    });

                expect(res.status).toBe(200);
                expect(res.body.length).toBe(5);

                expect(res.body.map(task => task.id)).toEqual([
                    't004', 't005', 't001', 't002', 't003'
                ]);
            });

            // Test Case 6: Sort by date in descending order
            it('GET /tasks should sort tasks from latest to earliest', async () => {
                const res = await request(app)
                    .get('/tasks')
                    .query({
                        sortBy: 'date',
                        order: 'desc'
                    });

                expect(res.status).toBe(200);
                expect(res.body.length).toBe(5);

                expect(res.body.map(task => task.id)).toEqual([
                    't003', 't002', 't001', 't005', 't004'
                ]);
            });
        });

        describe('Negative Test Cases', () => {
            // Test Case 1: Invalid sorting field
            it('GET /tasks should return 400 for an invalid sorting field', async () => {
                const res = await request(app)
                    .get('/tasks')
                    .query({
                        sortBy: 'category',
                        order: 'asc'
                    });

                expect(res.status).toBe(400);
                expect(res.body.message).toBe('Invalid sorting field. Use name, priority or date.');
            });

            // Test Case 2: Invalid sorting order
            it('GET /tasks should return 400 for an invalid sorting order', async () => {
                const res = await request(app)
                    .get('/tasks')
                    .query({
                        sortBy: 'name',
                        order: 'random'
                    });

                expect(res.status).toBe(400);
                expect(res.body.message).toBe('Invalid sorting order. Use asc or desc.');
            });

            // Test Case 3: Invalid sorting field and order
            it('GET /tasks should validate the sorting field before the sorting order', async () => {
                const res = await request(app)
                    .get('/tasks')
                    .query({
                        sortBy: 'unknown',
                        order: 'random'
                    });

                expect(res.status).toBe(400);
                expect(res.body.message).toBe('Invalid sorting field. Use name, priority or date.');
            });

        });
    });

    describe('Task Filtering API', () => {
        describe('Positive Test Cases', () => {
            // Test Case 1: Filter tasks by category
            it('GET /filter-tasks should return tasks matching the category', async () => {
                const res = await request(app)
                    .get('/filter-tasks')
                    .query({
                        categoryId: '1'
                    });

                expect(res.status).toBe(200);
                expect(res.body.length).toBe(4);

                expect(res.body.map(task => task.id)).toEqual([
                    't001', 't002', 't004', 't005'
                ]);

                expect(res.body.every(task => task.categoryId === '1')).toBe(true);
            });

            // Test Case 2: Filter tasks by priority
            it('GET /filter-tasks should return tasks matching the priority', async () => {
                const res = await request(app)
                    .get('/filter-tasks')
                    .query({
                        priorityId: '1'
                    });

                expect(res.status).toBe(200);
                expect(res.body.length).toBe(2);

                expect(res.body.map(task => task.id)).toEqual([
                    't002', 't004'
                ]);

                expect(res.body.every(task => task.priorityId === '1')).toBe(true);
            });

            // Test Case 3: Filter tasks by status
            it('GET /filter-tasks should return tasks matching the status', async () => {
                const res = await request(app)
                    .get('/filter-tasks')
                    .query({
                        statusId: '1'
                    });

                expect(res.status).toBe(200);
                expect(res.body.length).toBe(3);

                expect(res.body.map(task => task.id)).toEqual([
                    't001', 't002', 't005'
                ]);

                expect(res.body.every(task => task.statusId === '1')).toBe(true);
            });

            // Test Case 4: Filter tasks by subject
            it('GET /filter-tasks should return tasks matching the subject', async () => {
                const res = await request(app)
                    .get('/filter-tasks')
                    .query({
                        subjectId: 'CMATH'
                    });

                expect(res.status).toBe(200);
                expect(res.body.length).toBe(1);

                expect(res.body.map(task => task.id)).toEqual([
                    't001'
                ]);

                expect(res.body.every(task => task.subjectId === 'CMATH')).toBe(true);
            });

            // Test Case 5: Filter tasks using multiple criteria
            it('GET /filter-tasks should return tasks matching all provided criteria', async () => {
                const res = await request(app)
                    .get('/filter-tasks')
                    .query({
                        categoryId: '1',
                        priorityId: '1',
                        statusId: '1',
                        subjectId: 'DVOPS'
                    });

                expect(res.status).toBe(200);
                expect(res.body.length).toBe(1);

                expect(res.body.map(task => task.id)).toEqual([
                    't002'
                ]);

                expect(res.body.every(task =>
                    task.categoryId === '1' &&
                    task.priorityId === '1' &&
                    task.statusId === '1' &&
                    task.subjectId === 'DVOPS'
                )).toBe(true);
            });
        });

        describe('Negative Test Cases', () => {
            // Test Case 1: No filtering criteria
            it('GET /filter-tasks should return 400 when no filtering criteria are provided', async () => {
                const res = await request(app)
                    .get('/filter-tasks');

                expect(res.status).toBe(400);

                expect(res.body.error).toBe('At least one filter option is required');
            });

            // Test Case 2: Empty filtering criteria
            it('GET /filter-tasks should return 400 when all filtering criteria are empty', async () => {
                const res = await request(app)
                    .get('/filter-tasks')
                    .query({
                        categoryId: '',
                        priorityId: '',
                        statusId: '',
                        subjectId: ''
                    });

                expect(res.status).toBe(400);
                expect(res.body.error).toBe('At least one filter option is required');
            });

        });
    });
});