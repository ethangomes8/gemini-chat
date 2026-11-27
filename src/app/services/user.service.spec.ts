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

  it('should validate username length between 2 and 30 chars', () => {
    expect(service.validate('').valid).toBe(false);
    expect(service.validate('a').valid).toBe(false);
    expect(service.validate('a'.repeat(31)).valid).toBe(false);
    expect(service.validate('Alice').valid).toBe(true);
  });

  it('should set and persist username', () => {
    const success = service.setUsername('Alice');
    expect(success).toBe(true);
    expect(service.currentUsername()).toBe('Alice');
    expect(service.hasUsername()).toBe(true);
  });

  it('should clear username properly', () => {
    service.setUsername('Alice');
    service.clearUsername();
    expect(service.currentUsername()).toBeNull();
    expect(service.hasUsername()).toBe(false);
  });
});
