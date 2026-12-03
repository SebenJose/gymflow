import { cancellationDeadline } from './cancellation-deadline.js';

describe('cancellationDeadline', () => {
  it('é 2h antes do início da aula', () => {
    expect(cancellationDeadline(new Date('2026-03-10T21:00:00Z'))).toEqual(
      new Date('2026-03-10T19:00:00Z'),
    );
  });
});
