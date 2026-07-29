/**
 * 八字排盘黄金测试
 *
 * 设计原则：以 lunar-javascript 权威库的"立春界"干支为基准，
 * 用断言锁定我们封装层（BazilCalculator）的计算正确性，
 * 确保后续改动不会再退化（即"经过日历工具考验"）。
 *
 * 另含公开名人命盘（毛泽东）与立春/春节交界边界样本，做独立正确性校验。
 */

const lunar = require('lunar-javascript');
const BazilCalculator = require('../lib/bazi-calculator');

const bc = new BazilCalculator();

// 用权威库（立春界）算期望四柱，作为断言基准
function expected(y, m, d, h) {
  const solar = lunar.Solar.fromYmdHms(y, m, d, h, 0, 0);
  const l = solar.getLunar();
  return {
    year: l.getYearInGanZhiByLiChun(),
    month: l.getMonthInGanZhi(),
    day: l.getDayInGanZhi(),
    hour: l.getTimeInGanZhi()
  };
}

describe('四柱干支（年柱按立春界，对照权威库）', () => {
  const cases = [
    [1893, 12, 26, 8],
    [2026, 2, 16, 12],
    [2000, 1, 1, 12],
    [1990, 8, 15, 14],
    [1986, 5, 6, 10],
    [1988, 7, 3, 8],
    [2015, 2, 10, 12],
    [2017, 2, 1, 12],
    [2024, 2, 10, 12]
  ];
  cases.forEach(([y, m, d, h]) => {
    test(`${y}-${m}-${d} ${h}时 四柱与权威库一致`, () => {
      const b = bc.calculateBazi(new Date(y, m - 1, d, h), h, '男');
      const e = expected(y, m, d, h);
      expect(b.year).toBe(e.year);
      expect(b.month).toBe(e.month);
      expect(b.day).toBe(e.day);
      expect(b.hour).toBe(e.hour);
    });
  });
});

describe('立春 / 春节交界边界（核心修复验证）', () => {
  test('2015-02-10 立春后春节前：年柱应为乙未（非正月界甲午）', () => {
    const b = bc.calculateBazi(new Date(2015, 1, 10, 12), 12, '男');
    expect(b.year).toBe('乙未');
  });
  test('2017-02-01 正月初一后立春前：年柱应为丙申（非正月界丁酉）', () => {
    const b = bc.calculateBazi(new Date(2017, 1, 1, 12), 12, '男');
    expect(b.year).toBe('丙申');
  });
  test('2026-02-16 立春后春节前：年柱应为丙午（非正月界乙巳）', () => {
    const b = bc.calculateBazi(new Date(2026, 1, 16, 12), 12, '男');
    expect(b.year).toBe('丙午');
  });
});

describe('公开命盘样本：毛泽东 1893-12-26 辰时 男', () => {
  test('四柱 = 癸巳 甲子 丁酉 甲辰', () => {
    const b = bc.calculateBazi(new Date(1893, 11, 26, 8), 8, '男');
    expect(`${b.year} ${b.month} ${b.day} ${b.hour}`).toBe('癸巳 甲子 丁酉 甲辰');
  });
  test('大运：阴年男逆排，距大雪19天≈6.33岁起运，第一步癸亥', () => {
    const b = bc.calculateBazi(new Date(1893, 11, 26, 8), 8, '男');
    expect(b.dayunInfo.forward).toBe(false); // 逆排
    expect(b.dayunInfo.startAge).toBeCloseTo(6.33, 1);
    expect(b.dayun[0].ganzhi).toBe('癸亥');
  });
});

describe('大运起运（顺排样本）', () => {
  test('2026-02-16 男 阳年顺排，距惊蛰17天≈5.67岁起运，第一步辛卯', () => {
    const b = bc.calculateBazi(new Date(2026, 1, 16, 12), 12, '男');
    expect(b.dayunInfo.forward).toBe(true); // 顺排
    expect(b.dayunInfo.startAge).toBeCloseTo(5.67, 1);
    // 2026-02-16 在立春(2/4)与雨水(2/18)间，属寅月，权威库月柱=庚寅；
    // 阳年男顺排，大运第一步=月柱顺推一位=辛卯（已用 lunar-javascript 节气表校验）
    expect(b.month).toBe('庚寅');
    expect(b.dayun[0].ganzhi).toBe('辛卯');
  });
  test('大运数组结构兼容报告生成器', () => {
    const b = bc.calculateBazi(new Date(2026, 1, 16, 12), 12, '男');
    expect(Array.isArray(b.dayun)).toBe(true);
    expect(b.dayun[0]).toHaveProperty('ganzhi');
    expect(b.dayun[0]).toHaveProperty('startAge');
    expect(b.dayun[0]).toHaveProperty('endAge');
  });
});

describe('流年干支（由年份决定，与日干无关）', () => {
  test('2026/2027/2028 流年 = 丙午/丁未/戊申', () => {
    const liu = bc.calculateLiunian(2026, 5);
    expect(liu[0].ganzhi).toBe('丙午');
    expect(liu[1].ganzhi).toBe('丁未');
    expect(liu[2].ganzhi).toBe('戊申');
    expect(liu[0].year).toBe(2026);
  });
});

describe('纳音修正（错别字回归防护）', () => {
  test('戊戌/己亥=平地木, 丙辰/丁巳=沙中土, 甲午/乙未=沙中金', () => {
    expect(bc.NAYIN['戊戌']).toBe('平地木');
    expect(bc.NAYIN['己亥']).toBe('平地木');
    expect(bc.NAYIN['丙辰']).toBe('沙中土');
    expect(bc.NAYIN['丁巳']).toBe('沙中土');
    expect(bc.NAYIN['甲午']).toBe('沙中金');
    expect(bc.NAYIN['乙未']).toBe('沙中金');
  });
});

describe('日主强弱（纳入藏干 + 月令旺衰）', () => {
  test('返回强度结论与月令状态字段', () => {
    const b = bc.calculateBazi(new Date(2026, 1, 16, 12), 12, '男');
    expect(b.strength).toHaveProperty('strength');
    expect(['偏强', '偏弱', '中和']).toContain(b.strength.strength);
    expect(b.strength).toHaveProperty('monthOrder');
    expect(b.strength).toHaveProperty('ratio');
  });
});
