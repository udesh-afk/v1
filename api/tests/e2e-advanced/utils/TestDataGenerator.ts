export class TestDataGenerator {
  static generateStaffData(): any {
    const names = ['John Doe', 'Jane Smith', 'Bob Johnson', 'Alice Brown', 'Charlie Wilson'];
    const roles = ['Warden', 'Guard', 'HK Supervisor', 'RM Supervisor'];

    return {
      name: names[Math.floor(Math.random() * names.length)],
      phone: `98765432${Math.floor(Math.random() * 10)}${Math.floor(Math.random() * 10)}`,
      role: roles[Math.floor(Math.random() * roles.length)]
    };
  }

  static generateTenantData(): any {
    const colleges = ['St. Xavier\'s College', 'Christ University', 'Mount Carmel College', 'Presidency University'];

    return {
      name: colleges[Math.floor(Math.random() * colleges.length)],
      code: `MAP-${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
      subdomain: `test-${Math.random().toString(36).substr(2, 6)}`
    };
  }

  static generateSearchTerms(): string[] {
    return [
      'test',
      'admin',
      'user',
      'staff',
      'warden',
      'campus',
      'hostel',
      'tenant',
      'student',
      'manager'
    ];
  }

  static generateFormInputs(): any {
    return {
      text: 'Test input value',
      email: `test${Date.now()}@example.com`,
      phone: `987654321${Math.floor(Math.random() * 10)}`,
      select: 'option1',
      checkbox: true,
      textarea: 'This is a test textarea input with multiple lines of text to test the form validation and submission.'
    };
  }

  static generateRandomString(length: number = 10): string {
    return Math.random().toString(36).substr(2, length);
  }

  static generateRandomNumber(min: number = 1, max: number = 100): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  static generateTimestamp(): string {
    return new Date().toISOString();
  }

  static generateFileName(extension: string = 'png'): string {
    return `test-${Date.now()}.${extension}`;
  }
}
