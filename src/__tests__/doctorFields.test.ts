import { describe, it, expect } from 'vitest';
import { splitDoctorFields } from '../shared/doctorFields';

describe('splitDoctorFields', () => {
  it('keeps CNIC, payment and contact details out of the public record', () => {
    const { publicData, privateData } = splitDoctorFields({
      name: 'Dr. Sample',
      specialty: 'Cardiology',
      cnicNumber: '12345-1234567-1',
      email: 'doc@example.com',
      whatsappNumber: '+920000000000',
      transactionId: 'TX1',
    });
    expect(publicData).toEqual({ name: 'Dr. Sample', specialty: 'Cardiology' });
    expect(Object.keys(privateData).sort()).toEqual(
      ['cnicNumber', 'email', 'transactionId', 'whatsappNumber'].sort()
    );
  });

  it('drops undefined values and tolerates empty input', () => {
    expect(splitDoctorFields({ name: undefined })).toEqual({ publicData: {}, privateData: {} });
    expect(splitDoctorFields(undefined as any)).toEqual({ publicData: {}, privateData: {} });
  });
});
