import { formatDate, getDayIndex, getWeekDateStrings } from '../date';

describe('formatDate', () => {
  it('기본 구분자(hyphen)로 YYYY-MM-DD 형식을 반환한다', () => {
    const date = new Date(2026, 3, 14);
    expect(formatDate(date)).toBe('2026-04-14');
  });

  it('separator 옵션에 따라 구분자를 바꾼다', () => {
    const date = new Date(2026, 0, 5);
    expect(formatDate(date, 'dot')).toBe('2026.01.05');
    expect(formatDate(date, 'slash')).toBe('2026/01/05');
  });

  it('월/일을 항상 2자리로 패딩한다', () => {
    const date = new Date(2026, 0, 1);
    expect(formatDate(date)).toBe('2026-01-01');
  });
});

describe('getDayIndex', () => {
  it('월요일은 0을 반환한다', () => {
    const monday = new Date(2026, 3, 13);
    expect(getDayIndex(monday)).toBe(0);
  });

  it('일요일은 6을 반환한다', () => {
    const sunday = new Date(2026, 3, 12);
    expect(getDayIndex(sunday)).toBe(6);
  });

  it('화요일은 1을 반환한다', () => {
    const tuesday = new Date(2026, 3, 14);
    expect(getDayIndex(tuesday)).toBe(1);
  });
});

describe('getWeekDateStrings', () => {
  it('월요일 시작 7일치 날짜를 반환한다', () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 3, 16));

    const week = getWeekDateStrings();
    expect(week).toEqual([
      '2026-04-13',
      '2026-04-14',
      '2026-04-15',
      '2026-04-16',
      '2026-04-17',
      '2026-04-18',
      '2026-04-19',
    ]);

    jest.useRealTimers();
  });
});
