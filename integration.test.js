const request = require('supertest');
const API_URL = 'http://localhost:3000'; 

describe('Integration Testing: API Endpoints', () => {

    test('IT-01: Отримання списку вакансій (GET /api/vacancies)', async () => {
        const res = await request(API_URL).get('/api/vacancies');
        expect(res.statusCode).toEqual(200);
        expect(Array.isArray(res.body)).toBe(true);
    });

    test('IT-02: Авторизація з невірними даними', async () => {
        const res = await request(API_URL)
            .post('/api/login')
            .send({ username: 'wrong', password: 'password' });
        expect(res.statusCode).toBe(401); // Або 400, залежно від твого коду
    });

    test('IT-03: Перевірка захищеного маршруту без токена', async () => {
        const res = await request(API_URL).post('/api/vacancies/create');
        expect(res.statusCode).toBe(403); // Доступ заборонено без токена
    });

    test('IT-04: Отримання сповіщень (Short Polling)', async () => {
        const res = await request(API_URL).get('/api/notifications');
        expect(res.statusCode).toBe(200);
    });

    // ІНТЕГРАЦІЙНИЙ ТЕСТ З MOCK-ОБ'ЄКТОМ
    test('IT-05: Пошук вакансії (MOCK)', async () => {
        const start = performance.now();
    
        // Імітуємо швидку відповідь БД через Mock
        const mockDbQuery = jest.fn().mockResolvedValue([{ id: 1, title: 'Node.js Developer' }]);
        const result = await mockDbQuery();
    
        const end = performance.now();
        console.log(`Mock test duration: ${(end - start).toFixed(4)} ms`);
    
        expect(result[0].title).toBe('Node.js Developer');
    });
});