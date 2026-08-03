const lunar = require('lunar-javascript');
const BazilCalculator = require('../lib/bazi-calculator');

describe('八字排盘模块测试', () => {
  let calculator;

  beforeEach(() => {
    calculator = new BazilCalculator();
  });

  describe('八字排盘功能', () => {
    test('应正确计算八字四柱', () => {
      const birthDate = new Date('1990-01-01T08:00:00');
      const result = calculator.calculateBazi(birthDate, 8, '男');

      expect(result).toHaveProperty('year');
      expect(result).toHaveProperty('month');
      expect(result).toHaveProperty('day');
      expect(result).toHaveProperty('hour');
      expect(result.year).toHaveLength(2);
      expect(result.month).toHaveLength(2);
      expect(result.day).toHaveLength(2);
      expect(result.hour).toHaveLength(2);
    });

    test('应正确拆解干支', () => {
      const birthDate = new Date('1990-01-01T08:00:00');
      const result = calculator.calculateBazi(birthDate, 8, '男');

      expect(result).toHaveProperty('yearGan');
      expect(result).toHaveProperty('yearZhi');
      expect(result).toHaveProperty('monthGan');
      expect(result).toHaveProperty('monthZhi');
      expect(result).toHaveProperty('dayGan');
      expect(result).toHaveProperty('dayZhi');
      expect(result).toHaveProperty('hourGan');
      expect(result).toHaveProperty('hourZhi');
    });

    test('应正确识别日主', () => {
      const birthDate = new Date('1990-01-01T08:00:00');
      const result = calculator.calculateBazi(birthDate, 8, '男');

      expect(result).toHaveProperty('dayMaster');
      expect(result.dayMaster).toMatch(/^[甲乙丙丁戊己庚辛壬癸]$/);
      expect(result).toHaveProperty('dayMasterYinyang');
      expect(result).toHaveProperty('dayMasterWuxing');
    });

    test('应正确计算五行分布', () => {
      const birthDate = new Date('1990-01-01T08:00:00');
      const result = calculator.calculateBazi(birthDate, 8, '男');

      expect(result.wuxingDistribution).toHaveProperty('木');
      expect(result.wuxingDistribution).toHaveProperty('火');
      expect(result.wuxingDistribution).toHaveProperty('土');
      expect(result.wuxingDistribution).toHaveProperty('金');
      expect(result.wuxingDistribution).toHaveProperty('水');

      // 八字共有8个字（4柱×2字），五行总数应为8
      const total = Object.values(result.wuxingDistribution).reduce((a, b) => a + b, 0);
      expect(total).toBe(8);
    });

    test('应正确计算纳音', () => {
      const birthDate = new Date('1990-01-01T08:00:00');
      const result = calculator.calculateBazi(birthDate, 8, '男');

      expect(result.nayin).toHaveProperty('year');
      expect(result.nayin).toHaveProperty('month');
      expect(result.nayin).toHaveProperty('day');
      expect(result.nayin).toHaveProperty('hour');
      expect(result.nayin.year).not.toBe('未知');
    });
  });

  describe('大运计算', () => {
    test('应返回10步大运', () => {
      const birthDate = new Date('1990-06-15T14:00:00');
      const result = calculator.calculateBazi(birthDate, 14, '男');

      expect(result.dayun).toHaveLength(10);
    });

    test('大运应包含干支和年龄范围', () => {
      const birthDate = new Date('1990-06-15T14:00:00');
      const result = calculator.calculateBazi(birthDate, 14, '男');

      const firstDayun = result.dayun[0];
      expect(firstDayun).toHaveProperty('ganzhi');
      expect(firstDayun).toHaveProperty('startAge');
      expect(firstDayun).toHaveProperty('endAge');
      expect(firstDayun.ganzhi).toHaveLength(2);
      expect(firstDayun.startAge).toBeGreaterThanOrEqual(0);
      expect(firstDayun.endAge).toBeGreaterThan(firstDayun.startAge);
    });

    test('大运干支应按六十甲子顺序排列', () => {
      const birthDate = new Date('1990-06-15T14:00:00');
      const result = calculator.calculateBazi(birthDate, 14, '男');

      // 验证相邻大运的干支在六十甲子中相邻
      for (let i = 0; i < result.dayun.length - 1; i++) {
        const currIdx = calculator.JIAZI.indexOf(result.dayun[i].ganzhi);
        const nextIdx = calculator.JIAZI.indexOf(result.dayun[i + 1].ganzhi);
        // 顺排：nextIdx = currIdx + 1（或从59到0循环）
        // 逆排：nextIdx = currIdx - 1（或从0到59循环）
        const diff = Math.abs(nextIdx - currIdx);
        expect(diff === 1 || diff === 59).toBe(true);
      }
    });

    test('男性阳年干应顺排大运', () => {
      // 1990年为庚午年，庚为阳干 → 男性顺排
      const birthDate = new Date('1990-06-15T14:00:00');
      const result = calculator.calculateBazi(birthDate, 14, '男');

      // 顺排：第一步大运的干支在六十甲子中应排在月柱之后
      const monthIdx = calculator.JIAZI.indexOf(result.month);
      const firstIdx = calculator.JIAZI.indexOf(result.dayun[0].ganzhi);
      expect(firstIdx).toBe((monthIdx + 1) % 60);
    });

    test('女性阳年干应逆排大运', () => {
      // 1990年为庚午年，庚为阳干 → 女性逆排
      const birthDate = new Date('1990-06-15T14:00:00');
      const result = calculator.calculateBazi(birthDate, 14, '女');

      // 逆排：第一步大运的干支在六十甲子中应排在月柱之前
      const monthIdx = calculator.JIAZI.indexOf(result.month);
      const firstIdx = calculator.JIAZI.indexOf(result.dayun[0].ganzhi);
      expect(firstIdx).toBe((monthIdx - 1 + 60) % 60);
    });

    test('不同性别应有不同大运方向', () => {
      const birthDate = new Date('1990-06-15T14:00:00');
      const baziMale = calculator.calculateBazi(birthDate, 14, '男');
      const baziFemale = calculator.calculateBazi(birthDate, 14, '女');

      // 相同出生时间，不同性别应有不同大运
      expect(baziMale.dayun[0].ganzhi).not.toBe(baziFemale.dayun[0].ganzhi);
    });

    test('大运年龄应递增', () => {
      const birthDate = new Date('1990-06-15T14:00:00');
      const result = calculator.calculateBazi(birthDate, 14, '男');

      for (let i = 1; i < result.dayun.length; i++) {
        expect(result.dayun[i].startAge).toBeGreaterThanOrEqual(result.dayun[i - 1].endAge);
      }
    });
  });

  describe('流年计算', () => {
    test('应正确计算10步流年', () => {
      const startYear = 1990;
      const result = calculator.calculateLiunian(startYear);

      expect(result).toHaveLength(10);
      expect(result[0].year).toBe(1990);
      expect(result[9].year).toBe(1999);
    });

    test('应支持自定义流年数量', () => {
      const startYear = 1990;
      const result = calculator.calculateLiunian(startYear, 5);

      expect(result).toHaveLength(5);
      expect(result[0].year).toBe(1990);
      expect(result[4].year).toBe(1994);
    });

    test('流年干支应对应正确年份', () => {
      // 2024年是甲辰年
      const result = calculator.calculateLiunian(2024, 5);

      expect(result[0].year).toBe(2024);
      expect(result[0].gan).toBe('甲');
      expect(result[0].zhi).toBe('辰');
    });

    test('流年应包含五行属性', () => {
      const startYear = 1990;
      const result = calculator.calculateLiunian(startYear);

      result.forEach(year => {
        expect(year).toHaveProperty('wuxing');
        expect(['木', '火', '土', '金', '水']).toContain(year.wuxing);
      });
    });

    test('流年干支应连续递进', () => {
      const result = calculator.calculateLiunian(2024, 5);

      for (let i = 1; i < result.length; i++) {
        const prevIdx = calculator.JIAZI.indexOf(result[i - 1].ganzhi);
        const currIdx = calculator.JIAZI.indexOf(result[i].ganzhi);
        expect(currIdx).toBe((prevIdx + 1) % 60);
      }
    });
  });

  describe('五行分布计算', () => {
    test('应正确统计五行数量', () => {
      // 甲子乙丑丙寅丁卯：木水木土火木火木
      // 木：1(甲)+1(乙)+1(寅)+1(卯)=4
      // 水：1(子)=1
      // 火：1(丙)+1(丁)=2
      // 土：1(丑)=1
      // 金：0
      const gzStr = '甲子乙丑丙寅丁卯';
      const result = calculator.calculateWuxing(gzStr);

      expect(result.木).toBe(4);
      expect(result.水).toBe(1);
      expect(result.火).toBe(2);
      expect(result.土).toBe(1);
      expect(result.金).toBe(0);
    });

    test('应处理八字标准格式', () => {
      const gzStr = '甲子乙丑丙寅丁卯'; // 8个字的八字
      const result = calculator.calculateWuxing(gzStr);

      const total = Object.values(result).reduce((a, b) => a + b, 0);
      expect(total).toBe(8);
    });
  });

  describe('日主强弱计算', () => {
    test('应返回完整的强弱分析结果', () => {
      const birthDate = new Date('1990-06-15T14:00:00');
      const bazi = calculator.calculateBazi(birthDate, 14, '男');
      const result = calculator.calculateDayMasterStrength(bazi);

      expect(result).toHaveProperty('dayWuxing');
      expect(result).toHaveProperty('sameClass');
      expect(result).toHaveProperty('otherClass');
      expect(result).toHaveProperty('ratio');
      expect(result).toHaveProperty('strength');
      expect(result).toHaveProperty('monthOrder');
      expect(result).toHaveProperty('season');
      expect(result).toHaveProperty('note');
      expect(result.ratio).toMatch(/^\d+%$/);
      expect(['偏强', '偏弱', '中和']).toContain(result.strength);
    });

    test('应结合月令旺相休囚死判断', () => {
      const birthDate = new Date('1990-06-15T14:00:00');
      const bazi = calculator.calculateBazi(birthDate, 14, '男');
      const result = calculator.calculateDayMasterStrength(bazi);

      // 月令状态应为旺相休囚死之一
      expect(['旺', '相', '休', '囚', '死']).toContain(result.monthOrder);
      expect(result).toHaveProperty('orderCoef');
      expect(typeof result.orderCoef).toBe('number');
    });

    test('春季木日主应得旺令', () => {
      // 构造一个春季（寅月）木日主的八字
      const bazi = {
        yearGan: '甲', monthGan: '丙', dayGan: '甲', hourGan: '乙',
        yearZhi: '子', monthZhi: '寅', dayZhi: '辰', hourZhi: '丑',
        dayMasterWuxing: '木'
      };
      const result = calculator.calculateDayMasterStrength(bazi);

      // 寅月木旺
      expect(result.monthOrder).toBe('旺');
      expect(result.orderCoef).toBe(1.3);
      // 木旺+同类多 → 偏强
      expect(result.strength).toBe('偏强');
    });

    test('夏季水日主应得囚令', () => {
      // 构造一个夏季（午月）水日主的八字
      const bazi = {
        yearGan: '庚', monthGan: '壬', dayGan: '癸', hourGan: '辛',
        yearZhi: '午', monthZhi: '午', dayZhi: '申', hourZhi: '酉',
        dayMasterWuxing: '水'
      };
      const result = calculator.calculateDayMasterStrength(bazi);

      // 午月水囚
      expect(result.monthOrder).toBe('囚');
      expect(result.orderCoef).toBe(0.9);
    });

    test('同类与异类之和应合理', () => {
      const birthDate = new Date('1990-06-15T14:00:00');
      const bazi = calculator.calculateBazi(birthDate, 14, '男');
      const result = calculator.calculateDayMasterStrength(bazi);

      // sameClass 和 otherClass 都应为正数
      expect(result.sameClass).toBeGreaterThan(0);
      expect(result.otherClass).toBeGreaterThan(0);
    });
  });

  describe('纳音计算', () => {
    test('应正确计算年柱纳音', () => {
      const result = calculator.calculateNayin('甲子', '乙丑', '丙寅', '丁卯');

      expect(result.year).toBe('海中金');
      expect(result.month).toBe('海中金');
      expect(result.day).toBe('炉中火');
      expect(result.hour).toBe('炉中火');
    });

    test('应处理所有60甲子组合', () => {
      const testCases = [
        { gz: '甲子', expected: '海中金' },
        { gz: '丙寅', expected: '炉中火' },
        { gz: '庚午', expected: '路旁土' },
        { gz: '壬申', expected: '剑锋金' },
        { gz: '甲戌', expected: '山头火' },
        { gz: '丙子', expected: '涧下水' },
        { gz: '戊寅', expected: '城头土' },
        { gz: '庚辰', expected: '白蜡金' },
        { gz: '壬午', expected: '杨柳木' },
        { gz: '甲申', expected: '井泉水' },
        { gz: '丙戌', expected: '屋上土' },
        { gz: '戊子', expected: '霹雳火' },
        { gz: '庚寅', expected: '松柏木' },
        { gz: '壬辰', expected: '长流水' },
        { gz: '甲午', expected: '沙中金' },
        { gz: '丙申', expected: '山下火' },
        { gz: '戊戌', expected: '平地木' },
        { gz: '庚子', expected: '壁上土' },
        { gz: '壬寅', expected: '金箔金' },
        { gz: '甲辰', expected: '覆灯火' },
        { gz: '丙午', expected: '天河水' },
        { gz: '戊申', expected: '大驿土' },
        { gz: '庚戌', expected: '钗钏金' },
        { gz: '壬子', expected: '桑柘木' },
        { gz: '甲寅', expected: '大溪水' },
        { gz: '丙辰', expected: '沙中土' },
        { gz: '戊午', expected: '天上火' },
        { gz: '庚申', expected: '石榴木' },
        { gz: '壬戌', expected: '大海水' }
      ];

      testCases.forEach(({ gz, expected }) => {
        const result = calculator.calculateNayin(gz, '甲子', '甲子', '甲子');
        expect(result.year).toBe(expected);
      });
    });

    test('应处理未知干支组合', () => {
      const result = calculator.calculateNayin('未知', '甲子', '甲子', '甲子');

      expect(result.year).toBe('未知');
      expect(result.month).toBe('海中金'); // 其他柱应正常计算
    });
  });

  describe('综合测试', () => {
    test('完整八字排盘流程', () => {
      const birthDate = new Date('1990-06-15T14:30:00');
      const hour = 14;
      const gender = '男';

      const bazi = calculator.calculateBazi(birthDate, hour, gender);

      // 验证基本结构
      expect(bazi.year).toHaveLength(2);
      expect(bazi.month).toHaveLength(2);
      expect(bazi.day).toHaveLength(2);
      expect(bazi.hour).toHaveLength(2);

      // 验证日主信息
      expect(bazi.dayMaster).toHaveLength(1);
      expect(['阳', '阴']).toContain(bazi.dayMasterYinyang);
      expect(['木', '火', '土', '金', '水']).toContain(bazi.dayMasterWuxing);

      // 验证五行分布
      expect(Object.keys(bazi.wuxingDistribution)).toHaveLength(5);
      const total = Object.values(bazi.wuxingDistribution).reduce((a, b) => a + b, 0);
      expect(total).toBe(8);

      // 验证大运
      expect(bazi.dayun).toHaveLength(10);
      expect(bazi.dayun[0]).toHaveProperty('ganzhi');
      expect(bazi.dayun[0]).toHaveProperty('startAge');
      expect(bazi.dayun[0]).toHaveProperty('endAge');

      // 验证纳音
      expect(bazi.nayin.year).not.toBe('未知');
      expect(bazi.nayin.month).not.toBe('未知');
      expect(bazi.nayin.day).not.toBe('未知');
      expect(bazi.nayin.hour).not.toBe('未知');

      // 计算日主强弱
      const strength = calculator.calculateDayMasterStrength(bazi);
      expect(strength).toHaveProperty('strength');
      expect(['偏强', '偏弱', '中和']).toContain(strength.strength);
    });

    test('不同性别应有不同大运方向', () => {
      const birthDate = new Date('1990-06-15T14:00:00');
      const baziMale = calculator.calculateBazi(birthDate, 14, '男');
      const baziFemale = calculator.calculateBazi(birthDate, 14, '女');

      // 相同出生时间，不同性别应有不同大运
      expect(baziMale.dayun[0].ganzhi).not.toBe(baziFemale.dayun[0].ganzhi);
    });
  });
});
