import { describe, it, expect } from 'vitest';
import { receiveMap } from '../utils/bloodLogic.js';

describe('Blood Transfusion Verification Requirements', () => {
  it('should correctly authorize O- as universal donor across targets', () => {
    Object.keys(receiveMap).forEach((recipient) => {
      expect(receiveMap[recipient]).toEqual(expect.arrayContaining(['O−']));
    });
  });

  it('should restrict O- recipients to O- blood exclusively', () => {
    expect(receiveMap['O−']).toEqual(expect.arrayContaining(['O−']));
    expect(receiveMap['O−']).toHaveLength(1);
  });

  it('should permit AB+ recipients to handle all incoming blood types', () => {
    const allTypes = ['A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'O+', 'O−'];
    expect(receiveMap['AB+']).toEqual(expect.arrayContaining(allTypes));
    expect(receiveMap['AB+'].length).toBe(allTypes.length);
  });
});
