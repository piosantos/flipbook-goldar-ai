import { describe, it, expect } from 'vitest';

const receiveMap = {
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'A-': ['A-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
  'AB-': ['A-', 'B-', 'AB-', 'O-'],
  'O+': ['O+', 'O-'],
  'O-': ['O-']
};

describe('Blood Transfusion Verification Requirements', () => {
  it('should correctly authorize O- as universal donor across targets', () => {
    Object.keys(receiveMap).forEach((recipient) => {
      expect(receiveMap[recipient]).toContain('O-');
    });
  });

  it('should restrict O- recipients to O- blood exclusively', () => {
    expect(receiveMap['O-']).toEqual(['O-']);
  });

  it('should permit AB+ recipients to handle all incoming blood types', () => {
    const allTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    expect(receiveMap['AB+'].length).toBe(allTypes.length);
  });
});
