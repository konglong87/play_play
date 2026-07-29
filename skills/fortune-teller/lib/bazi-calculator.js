const lunar = require('lunar-javascript');

/**
 * 八字排盘模块（v2 重构）
 *
 * 修正要点（对照旧版 bug）：
 * 1. 年柱改用 getYearInGanZhiByLiChun() —— 以"立春"为界，而非农历正月初一。
 * 2. 大运起运岁数按"出生日距最近节令的天数 ÷ 3"计算（3天=1岁），
 *    顺逆按阴阳年 + 性别，第一步从月柱在六十甲子上顺/逆推。
 * 3. 流年干支由年份直接决定（天干=(年-4)%10，地支=(年-4)%12）。
 * 4. 纳音表修正错别字（平地木/沙中土/沙中金）。
 * 5. 日主强弱纳入地支藏干 + 月令旺相休囚死。
 *
 * 依赖 lunar-javascript（库本身四柱干支计算已权威，错误在旧版封装层）。
 * 大运所用"十二节"从 getJieQiTable() 自行提取（库 1.7.x 不提供大运 API）。
 */

class BazilCalculator {
  // 天干
  TIANGAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  // 地支
  DIZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  // 天干阴阳
  TIANGAN_YINYANG = {
    '甲': '阳', '乙': '阴', '丙': '阳', '丁': '阴',
    '戊': '阳', '己': '阴', '庚': '阳', '辛': '阴',
    '壬': '阳', '癸': '阴'
  };
  // 地支藏干（本气 / 中气 / 余气）
  DIZHI_CANG = {
    '子': ['癸'],
    '丑': ['己', '癸', '辛'],
    '寅': ['甲', '丙', '戊'],
    '卯': ['乙'],
    '辰': ['戊', '乙', '癸'],
    '巳': ['丙', '庚', '戊'],
    '午': ['丁', '己'],
    '未': ['己', '丁', '乙'],
    '申': ['庚', '壬', '戊'],
    '酉': ['辛'],
    '戌': ['戊', '辛', '丁'],
    '亥': ['壬', '甲']
  };
  // 五行
  WUXING = {
    '甲': '木', '乙': '木',
    '丙': '火', '丁': '火',
    '戊': '土', '己': '土',
    '庚': '金', '辛': '金',
    '壬': '水', '癸': '水',
    '子': '水', '丑': '土', '寅': '木', '卯': '木',
    '辰': '土', '巳': '火', '午': '火', '未': '土',
    '申': '金', '酉': '金', '戌': '土', '亥': '水'
  };
  // 大运所用"十二节"（八字以节代月界，立春/惊蛰/清明/立夏/芒种/小暑/立秋/白露/寒露/立冬/大雪/小寒）
  JIE = ['立春', '惊蛰', '清明', '立夏', '芒种', '小暑', '立秋', '白露', '寒露', '立冬', '大雪', '小寒'];
  // 纳音（完整修正版，覆盖旧版"平地下/砂石土/砂石金"等错别字）
  NAYIN = {
    '甲子': '海中金', '乙丑': '海中金',
    '丙寅': '炉中火', '丁卯': '炉中火',
    '戊辰': '大林木', '己巳': '大林木',
    '庚午': '路旁土', '辛未': '路旁土',
    '壬申': '剑锋金', '癸酉': '剑锋金',
    '甲戌': '山头火', '乙亥': '山头火',
    '丙子': '涧下水', '丁丑': '涧下水',
    '戊寅': '城头土', '己卯': '城头土',
    '庚辰': '白蜡金', '辛巳': '白蜡金',
    '壬午': '杨柳木', '癸未': '杨柳木',
    '甲申': '井泉水', '乙酉': '井泉水',
    '丙戌': '屋上土', '丁亥': '屋上土',
    '戊子': '霹雳火', '己丑': '霹雳火',
    '庚寅': '松柏木', '辛卯': '松柏木',
    '壬辰': '长流水', '癸巳': '长流水',
    '甲午': '沙中金', '乙未': '沙中金',
    '丙申': '山下火', '丁酉': '山下火',
    '戊戌': '平地木', '己亥': '平地木',
    '庚子': '壁上土', '辛丑': '壁上土',
    '壬寅': '金箔金', '癸卯': '金箔金',
    '甲辰': '覆灯火', '乙巳': '覆灯火',
    '丙午': '天河水', '丁未': '天河水',
    '戊申': '大驿土', '己酉': '大驿土',
    '庚戌': '钗钏金', '辛亥': '钗钏金',
    '壬子': '桑柘木', '癸丑': '桑柘木',
    '甲寅': '大溪水', '乙卯': '大溪水',
    '丙辰': '沙中土', '丁巳': '沙中土',
    '戊午': '天上火', '己未': '天上火',
    '庚申': '石榴木', '辛酉': '石榴木',
    '壬戌': '大海水', '癸亥': '大海水'
  };

  constructor() {
    // 预生成六十甲子
    this.JIAZI = [];
    for (let i = 0; i < 60; i++) {
      this.JIAZI.push(this.TIANGAN[i % 10] + this.DIZHI[i % 12]);
    }
  }

  /**
   * 八字排盘（主入口）
   * @param {Date} birthDate - 出生日期（应已按真太阳时校正到当地日期）
   * @param {number} hour - 小时（0-23，真太阳时校正后）
   * @param {string} gender - '男' / '女'
   */
  calculateBazi(birthDate, hour, gender) {
    const y = birthDate.getFullYear();
    const m = birthDate.getMonth() + 1;
    const d = birthDate.getDate();

    const solarDate = lunar.Solar.fromYmdHms(y, m, d, hour, 0, 0);
    const lunarDate = solarDate.getLunar();

    // —— 年柱以"立春"为界（核心修正点1）——
    const yearGanZhi = lunarDate.getYearInGanZhiByLiChun();
    // 月/日/时由库计算（已权威，节气月、儒略日、时辰均准确）
    const monthGanZhi = lunarDate.getMonthInGanZhi();
    const dayGanZhi = lunarDate.getDayInGanZhi();
    const hourGanZhi = lunarDate.getTimeInGanZhi();

    const gzStr = yearGanZhi + monthGanZhi + dayGanZhi + hourGanZhi;

    const result = {
      year: yearGanZhi,
      month: monthGanZhi,
      day: dayGanZhi,
      hour: hourGanZhi,
      yearGan: yearGanZhi.charAt(0),
      yearZhi: yearGanZhi.charAt(1),
      monthGan: monthGanZhi.charAt(0),
      monthZhi: monthGanZhi.charAt(1),
      dayGan: dayGanZhi.charAt(0),
      dayZhi: dayGanZhi.charAt(1),
      hourGan: hourGanZhi.charAt(0),
      hourZhi: hourGanZhi.charAt(1),
      dayMaster: dayGanZhi.charAt(0),
      dayMasterYinyang: this.TIANGAN_YINYANG[dayGanZhi.charAt(0)],
      dayMasterWuxing: this.WUXING[dayGanZhi.charAt(0)],
      wuxingDistribution: this.calculateWuxing(gzStr),
      nayin: this.calculateNayin(yearGanZhi, monthGanZhi, dayGanZhi, hourGanZhi),
      // —— 大运重写（核心修正点2）——
      dayun: this.calculateDayun(lunarDate, hour, gender),
      dayunInfo: this.calculateDayunInfo(lunarDate, hour, gender),
      // —— 流年修正（核心修正点3）——
      liunian: this.calculateLiunian(y, 20)
    };

    // —— 日主强弱增强（核心修正点5）——
    result.strength = this.calculateDayMasterStrength(result);
    return result;
  }

  // ===================== 大运（重写） =====================

  /**
   * 提取当年（含跨年）十二节日期表
   */
  getJieMap(lunarDate) {
    const table = lunarDate.getJieQiTable();
    const list = lunarDate.getJieQiList();
    const chineseNames = list.filter(n => typeof n === 'string' && !n.includes('_'));
    const map = {};
    for (const name of chineseNames) {
      if (this.JIE.includes(name) && table[name]) {
        const s = table[name];
        map[name] = { y: s.getYear(), m: s.getMonth(), d: s.getDay() };
      }
    }
    return map;
  }

  /**
   * 找出出生日前后最近的"节"
   */
  nearestJie(jieMap, by, bm, bd) {
    const b = Date.UTC(by, bm - 1, bd) / 86400000;
    let prev = null, next = null, pd = Infinity, nd = Infinity;
    for (const name of Object.keys(jieMap)) {
      const { y, m, d } = jieMap[name];
      const diff = Date.UTC(y, m - 1, d) / 86400000 - b;
      if (diff <= 0 && -diff < pd) { pd = -diff; prev = { name, y, m, d, diff }; }
      if (diff > 0 && diff < nd) { nd = diff; next = { name, y, m, d, diff }; }
    }
    return { prev, next };
  }

  /**
   * 大运起运信息：起运岁数 + 顺逆 + 基准节
   */
  calculateDayunInfo(lunarDate, hour, gender) {
    const jieMap = this.getJieMap(lunarDate);
    const by = lunarDate.getSolar().getYear();
    const bm = lunarDate.getSolar().getMonth();
    const bd = lunarDate.getSolar().getDay();
    const { prev, next } = this.nearestJie(jieMap, by, bm, bd);

    const yearGz = lunarDate.getYearInGanZhiByLiChun();
    const isYangYear = '甲丙戊庚壬'.includes(yearGz.charAt(0));
    const isMale = gender === '男';
    const forward = (isYangYear && isMale) || (!isYangYear && !isMale);

    // 顺排取下一个节，逆排取上一个节
    const tgt = forward ? next : prev;
    const days = tgt ? Math.abs(tgt.diff) : 0;
    const startYears = days / 3; // 3天 = 1岁
    return {
      startAge: +startYears.toFixed(2),
      startAgeText: this.yearsToText(startYears),
      forward,
      isYangYear,
      baseJie: tgt ? tgt.name : null,
      daysToJie: days
    };
  }

  /**
   * 大运排步（数组，兼容报告生成器 dayun[].ganzhi/startAge/endAge）
   */
  calculateDayun(lunarDate, hour, gender) {
    const info = this.calculateDayunInfo(lunarDate, hour, gender);
    const monthGz = lunarDate.getMonthInGanZhi();
    const mIdx = this.JIAZI.indexOf(monthGz);
    const list = [];
    for (let i = 1; i <= 10; i++) {
      const idx = info.forward ? (mIdx + i) % 60 : (mIdx - i + 60) % 60;
      const gz = this.JIAZI[idx];
      const sAge = info.startAge + (i - 1) * 10;
      const eAge = info.startAge + i * 10;
      list.push({
        index: i,
        ganzhi: gz,
        gan: gz.charAt(0),
        zhi: gz.charAt(1),
        startAge: +sAge.toFixed(2),
        endAge: +eAge.toFixed(2),
        startAgeText: this.yearsToText(sAge)
      });
    }
    return list;
  }

  /**
   * 浮点岁 → "X岁Y个月"
   */
  yearsToText(years) {
    let yrs = Math.floor(years);
    let mos = Math.round((years - yrs) * 12);
    if (mos >= 12) { yrs += 1; mos -= 12; }
    if (yrs <= 0 && mos < 0) return '0岁';
    return `${yrs}岁${mos}个月`;
  }

  // ===================== 流年（修正） =====================

  /**
   * 流年：干支由年份决定，与日干无关
   * 天干 = TIANGAN[(year-4)%10]，地支 = DIZHI[(year-4)%12]
   */
  calculateLiunian(startYear, count = 10) {
    const list = [];
    for (let i = 0; i < count; i++) {
      const year = startYear + i;
      const gan = this.TIANGAN[((year - 4) % 10 + 10) % 10];
      const zhi = this.DIZHI[((year - 4) % 12 + 12) % 12];
      list.push({
        year,
        ganzhi: gan + zhi,
        gan,
        zhi,
        wuxing: this.WUXING[gan]
      });
    }
    return list;
  }

  // ===================== 五行分布 =====================

  calculateWuxing(gzStr) {
    const wuxing = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
    for (const char of gzStr) {
      if (this.WUXING[char]) wuxing[this.WUXING[char]]++;
    }
    return wuxing;
  }

  // ===================== 日主强弱（增强：藏干 + 月令旺衰） =====================

  /**
   * 月支 → 季节
   */
  getSeasonByZhi(zhi) {
    if ('寅卯'.includes(zhi)) return '春';
    if ('巳午'.includes(zhi)) return '夏';
    if ('申酉'.includes(zhi)) return '秋';
    if ('亥子'.includes(zhi)) return '冬';
    return '四季'; // 辰未戌丑
  }

  /**
   * 日主强弱：纳入地支藏干 + 月令旺相休囚死
   */
  calculateDayMasterStrength(bazi) {
    const dayWx = bazi.dayMasterWuxing;
    const season = this.getSeasonByZhi(bazi.monthZhi);

    // 五行四时旺相休囚死
    const stateTable = {
      '春': { 木: '旺', 火: '相', 水: '休', 金: '囚', 土: '死' },
      '夏': { 火: '旺', 土: '相', 木: '休', 水: '囚', 金: '死' },
      '秋': { 金: '旺', 水: '相', 土: '休', 火: '囚', 木: '死' },
      '冬': { 水: '旺', 木: '相', 金: '休', 土: '囚', 火: '死' },
      '四季': { 土: '旺', 金: '相', 火: '休', 木: '囚', 水: '死' }
    };
    const dayState = stateTable[season][dayWx];
    const orderCoef = { 旺: 1.3, 相: 1.15, 休: 1.0, 囚: 0.9, 死: 0.8 }[dayState];

    // 五行生克
    const SHENG = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' }; // 我生(食伤)
    const KE = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };     // 我克(财)
    const yinOf = wx => Object.keys(SHENG).find(k => SHENG[k] === wx); // 生我(印)
    const keWo = wx => Object.keys(KE).find(k => KE[k] === wx);        // 克我(官杀)

    const classify = wx => {
      if (wx === dayWx) return 'same';        // 比劫
      if (wx === yinOf(dayWx)) return 'same';  // 印（生我）
      return 'other';                          // 官杀/财/食伤（克我/我克/我生）
    };

    let same = 0, other = 0;

    // 天干（权重 1）
    [bazi.yearGan, bazi.monthGan, bazi.dayGan, bazi.hourGan].forEach(g => {
      const cls = classify(this.WUXING[g]);
      if (cls === 'same') same += 1; else other += 1;
    });

    // 地支藏干（本气1 / 中气0.5 / 余气0.3）
    [bazi.yearZhi, bazi.monthZhi, bazi.dayZhi, bazi.hourZhi].forEach(z => {
      const cangs = this.DIZHI_CANG[z] || [];
      cangs.forEach((c, i) => {
        const w = [1, 0.5, 0.3][i] || 0;
        const cls = classify(this.WUXING[c]);
        if (cls === 'same') same += w; else other += w;
      });
    });

    // 月令加成作用于同类
    const finalSame = same * orderCoef;
    const total = finalSame + other;
    const ratio = total > 0 ? finalSame / total : 0.5;

    let strength;
    if (ratio >= 0.55) strength = '偏强';
    else if (ratio <= 0.4) strength = '偏弱';
    else strength = '中和';

    return {
      dayWuxing: dayWx,
      sameClass: +same.toFixed(2),
      otherClass: +other.toFixed(2),
      monthOrder: dayState,         // 日主在月令的旺相休囚死状态
      season,
      orderCoef,
      ratio: Math.round(ratio * 100) + '%',
      strength,
      note: '已结合地支藏干与月令旺相休囚死综合判断'
    };
  }

  // ===================== 纳音（修正错别字） =====================

  calculateNayin(yearGz, monthGz, dayGz, hourGz) {
    return {
      year: this.NAYIN[yearGz] || '未知',
      month: this.NAYIN[monthGz] || '未知',
      day: this.NAYIN[dayGz] || '未知',
      hour: this.NAYIN[hourGz] || '未知'
    };
  }

  // ===================== 十二长生（保留，供报告用） =====================

  calculateShierChangsheng(dayMaster, dayunGanzhi) {
    const wuxing = this.WUXING[dayMaster];
    const zhi = dayunGanzhi[1];
    const changshengTable = {
      '木': { '亥': '长生', '子': '沐浴', '丑': '冠带', '寅': '临官', '卯': '帝旺', '辰': '衰', '巳': '病', '午': '死', '未': '墓', '申': '绝', '酉': '胎', '戌': '养' },
      '火': { '寅': '长生', '卯': '沐浴', '辰': '冠带', '巳': '临官', '午': '帝旺', '未': '衰', '申': '病', '酉': '死', '戌': '墓', '亥': '绝', '子': '胎', '丑': '养' },
      '土': { '申': '长生', '酉': '沐浴', '戌': '冠带', '亥': '临官', '子': '帝旺', '丑': '衰', '寅': '病', '卯': '死', '辰': '墓', '巳': '绝', '午': '胎', '未': '养' },
      '金': { '巳': '长生', '午': '沐浴', '未': '冠带', '申': '临官', '酉': '帝旺', '戌': '衰', '亥': '病', '子': '死', '丑': '墓', '寅': '绝', '卯': '胎', '辰': '养' },
      '水': { '申': '长生', '酉': '沐浴', '戌': '冠带', '亥': '临官', '子': '帝旺', '丑': '衰', '寅': '病', '卯': '死', '辰': '墓', '巳': '绝', '午': '胎', '未': '养' }
    };
    const state = changshengTable[wuxing]?.[zhi] || '未知';
    return { state, meaning: this.getChangshengMeaning(state) };
  }

  getChangshengMeaning(state) {
    const meanings = {
      '长生': '万物萌发，生机勃勃，主新事物、新发展、新机遇',
      '沐浴': '初生之苗，需要呵护，主变化、动荡、不安定',
      '冠带': '渐入佳境，成长期，主学习、积累、准备',
      '临官': '建功立业，大有可为，主事业、成就、发展',
      '帝旺': '极盛时期，登峰造极，主顶峰、辉煌、成功',
      '衰': '盛极而衰，逐渐走下坡，主衰退、减弱、收缩',
      '病': '多事之秋，需要休养，主疾病、困难、阻碍',
      '死': '气数已尽，需要重生，主结束、转化、变革',
      '墓': '归藏之时，积蓄能量，主收藏、积累、储备',
      '绝': '绝处逢生，物极必反，主转折、转机、变化',
      '胎': '重新孕育，新的开始，主希望、新生、机遇',
      '养': '休养生息，积蓄力量，主成长、培育、准备'
    };
    return meanings[state] || '未知状态';
  }
}

module.exports = BazilCalculator;
