import { TestBed } from '@angular/core/testing';
import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should validate username length and presence', () => {
    expect(service.validateUsername('').valid).toBe(false);
    expect(service.validateUsername('a').valid).toBe(false);
    expect(service.validateUsername('a'.repeat(31)).valid).toBe(false);
    expect(service.validateUsername('Valentin').valid).toBe(true);
  });

  it('should login and persist user', () => {
    const success = service.login('Ethan');
    expect(success).toBe(true);
    expect(service.currentUser()).toBe('Ethan');
    expect(service.isLoggedIn()).toBe(true);
  });

  it('should logout properly', () => {
    service.login('Ethan');
    service.logout();
    expect(service.currentUser()).toBeNull();
    expect(service.isLoggedIn()).toBe(false);
  });
});
