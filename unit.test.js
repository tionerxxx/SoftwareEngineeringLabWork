const validateEmail = (email) => email.includes('@');
const formatSalary = (amount) => `$${amount}`;
const isLongPassword = (pass) => pass.length >= 6;

describe('Unit Testing: Job Portal Logic', () => {
  
    test('CH-U1: Валідація Email', () => {
        expect(validateEmail('user@gmail.com')).toBe(true);
        expect(validateEmail('invalid-email')).toBe(false);
    });

    test('CH-U2: Форматування зарплати', () => {
        expect(formatSalary(5000)).toBe('$5000');
    });

    test('CH-U3: Перевірка довжини пароля', () => {
        expect(isLongPassword('123456')).toBe(true);
        expect(isLongPassword('123')).toBe(false);
    });

});