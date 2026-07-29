const lunar = require('lunar-javascript');

/**
 * 输入处理模块
 * 负责：农历/阳历双向转换、真太阳时计算、数据验证
 */
class InputHandler {
  /**
   * 农历转阳历
   */
  lunarToSolar(lunarYear, lunarMonth, lunarDay, isLeapMonth = false) {
    // lunar-javascript库使用负数月份表示闰月
    // 例如：闰四月用 -4 表示
    const month = isLeapMonth ? -lunarMonth : lunarMonth;
    const lunarDate = lunar.Lunar.fromYmd(lunarYear, month, lunarDay);
    const solar = lunarDate.getSolar();
    return {
      year: solar.getYear(),
      month: solar.getMonth(),
      day: solar.getDay()
    };
  }

  /**
   * 阳历转农历
   */
  solarToLunar(solarYear, solarMonth, solarDay) {
    const solarDate = lunar.Solar.fromYmd(solarYear, solarMonth, solarDay);
    const lunarDate = solarDate.getLunar();

    // lunar-javascript库中，闰月用负数表示（如闰四月 = -4）
    const month = lunarDate.getMonth();
    const isLeapMonth = month < 0;

    return {
      year: lunarDate.getYear(),
      month: isLeapMonth ? Math.abs(month) : month,  // 转为正数
      day: lunarDate.getDay(),
      isLeapMonth: isLeapMonth
    };
  }

  /**
   * 双向验证（2遍）
   * 阳历 → 农历 → 阳历，验证两次转换是否一致
   */
  validateDateConversion(solarYear, solarMonth, solarDay) {
    // 第一遍
    const lunar1 = this.solarToLunar(solarYear, solarMonth, solarDay);
    const solarBack1 = this.lunarToSolar(lunar1.year, lunar1.month, lunar1.day, lunar1.isLeapMonth);

    // 第二遍
    const lunar2 = this.solarToLunar(solarBack1.year, solarBack1.month, solarBack1.day);
    const solarBack2 = this.lunarToSolar(lunar2.year, lunar2.month, lunar2.day, lunar2.isLeapMonth);

    return {
      verified: solarBack2.year === solarYear && solarBack2.month === solarMonth && solarBack2.day === solarDay,
      lunar1, solarBack1, lunar2, solarBack2
    };
  }

  /**
   * 计算真太阳时
   * @param {number} longitude - 出生地经度
   * @param {number} hour - 北京时间小时
   * @param {number} minute - 分钟
   * @param {Date} [date] - 出生阳历日期（用于计算均时差 EoT），可选
   * @returns {Object} { hour, minute, dayOffset, diff, eot }
   */
  trueSolarTime(longitude, hour, minute = 0, date = null) {
    const beijingLongitude = 120;
    const diff = (longitude - beijingLongitude) * 4; // 平太阳时差（分钟），每度4分钟
    let total = hour * 60 + minute + diff;

    // 真太阳时方程（均时差 EoT）：地球公转椭圆导致，最大 ±16 分钟
    let eot = 0;
    if (date) {
      eot = this.equationOfTime(date);
      total += eot;
    }

    let dayOffset = 0;
    let adjustedHour = Math.floor(total / 60);
    let adjustedMinute = Math.round(total % 60);

    // 跨天处理（记录 dayOffset，避免简单 wrap 导致日柱错位）
    while (adjustedHour >= 24) { adjustedHour -= 24; dayOffset++; }
    while (adjustedHour < 0) { adjustedHour += 24; dayOffset--; }

    if (adjustedMinute >= 60) {
      adjustedMinute -= 60; adjustedHour += 1;
      if (adjustedHour >= 24) { adjustedHour -= 24; dayOffset++; }
    } else if (adjustedMinute < 0) {
      adjustedMinute += 60; adjustedHour -= 1;
      if (adjustedHour < 0) { adjustedHour += 24; dayOffset--; }
    }

    return {
      hour: adjustedHour,
      minute: adjustedMinute,
      dayOffset,
      diff: +diff.toFixed(2),
      eot: +eot.toFixed(2)
    };
  }

  /**
   * 真太阳时方程（均时差）近似，单位：分钟
   * 经典 Spencer 近似：EoT ≈ 9.87·sin(2B) − 7.53·cos(B) − 1.5·sin(B)
   * 其中 B = (360/365)·(N−81)°，N 为年内第几天（1月1日=1）
   * 真太阳时 = 平太阳时 + EoT
   */
  equationOfTime(date) {
    const start = new Date(date.getFullYear(), 0, 0);
    const diffDays = Math.floor((date - start) / 86400000);
    const N = diffDays; // day of year
    const B = (2 * Math.PI / 365) * (N - 81);
    return 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  }

  /**
   * 中国主要城市的经度参考
   */
  getChinaCityLongitude(cityName) {
    const cityLongitudes = {
      '北京': 116.46,
      '上海': 121.48,
      '广州': 113.23,
      '深圳': 114.07,
      '杭州': 120.19,
      '南京': 118.78,
      '武汉': 114.31,
      '成都': 104.06,
      '重庆': 106.54,
      '西安': 108.95,
      '天津': 117.2,
      '苏州': 120.65,
      '郑州': 113.62,
      '长沙': 112.93,
      '沈阳': 123.38,
      '青岛': 120.38,
      '大连': 121.64,
      '厦门': 118.1,
      '昆明': 102.73,
      '哈尔滨': 126.53,
      '长春': 125.32,
      '福州': 119.27,
      '南昌': 115.89,
      '贵阳': 106.63,
      '南宁': 108.37,
      '海口': 110.35,
      '石家庄': 114.51,
      '太原': 112.53,
      '济南': 117.02,
      '兰州': 103.73,
      '西宁': 101.78,
      '银川': 106.27,
      '乌鲁木齐': 87.68,
      '拉萨': 91.11,
      '呼和浩特': 111.67,
      '昆明': 102.73
    };
    return cityLongitudes[cityName] || null;
  }
}

module.exports = InputHandler;
