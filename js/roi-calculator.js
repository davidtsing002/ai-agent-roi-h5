/**
 * AI Agent ROI 计算引擎（网页版）
 * 移植自小程序 utils/roi.js
 * 
 * 使用示例：
 * const answers = { industry: 'finance', companySize: 'medium', ... };
 * const result = calculateROI(answers);
 */

// 行业基准系数（AI自动化率）
const INDUSTRY_BENCHMARK = {
    'finance': { automationRate: 0.60, serviceMultiplier: 3.2, label: '金融/保险' },
    'retail': { automationRate: 0.55, serviceMultiplier: 2.8, label: '零售/电商' },
    'healthcare': { automationRate: 0.45, serviceMultiplier: 2.5, label: '医疗/健康' },
    'education': { automationRate: 0.65, serviceMultiplier: 3.5, label: '教育/培训' },
    'manufacturing': { automationRate: 0.50, serviceMultiplier: 2.3, label: '制造/工业' },
    'service': { automationRate: 0.70, serviceMultiplier: 4.0, label: '专业服务' },
    'realestate': { automationRate: 0.55, serviceMultiplier: 2.6, label: '房产/中介' },
    'it': { automationRate: 0.65, serviceMultiplier: 3.0, label: 'IT/科技' },
    'other': { automationRate: 0.50, serviceMultiplier: 2.8, label: '其他行业' }
};

// 痛点权重（对应自动化收益倍率）
const PAIN_WEIGHTS = {
    'customer_service': 0.85,  // 客服接待
    'sales_follow': 0.75,      // 销售跟进
    'data_report': 0.90,       // 数据报表
    'hr_onboard': 0.70,        // HR入职培训
    'it_support': 0.80,        // IT支持
    'doc_process': 0.88,       // 文档处理
    'marketing': 0.65,         // 营销推广
    'scheduling': 0.78         // 排班调度
};

/**
 * 主计算函数
 * @param {Object} answers - 问卷答案
 * @returns {Object} ROI 结果
 */
function calculateROI(answers) {
    const {
        industry,          // 行业
        companySize,       // 员工规模
        avgSalary,         // 平均月薪（元）
        painPoints,        // 主要痛点（数组）
        targetDeptSize,    // 目标部门人数
        dailyRepeatHours,  // 每人每日重复性工作小时
        customerVolume,    // 日均客户接触量
        currentResponseTime, // 当前平均响应时间（小时）
        missedLeadsRate,   // 预估商机流失率（%）
        monthlyRevenue     // 月均营收（万元）
    } = answers;

    const benchmark = INDUSTRY_BENCHMARK[industry] || INDUSTRY_BENCHMARK['other'];

    // === 1. 人力成本节约计算 ===
    const workingDaysPerYear = 250;
    const hourlyRate = avgSalary / 21.75 / 8;  // 日均工时折算时薪
    const automationHoursPerDay = dailyRepeatHours * benchmark.automationRate;
    const laborSavingPerPerson = automationHoursPerDay * hourlyRate * workingDaysPerYear;

    // 叠加痛点权重
    let painMultiplier = 1.0;
    if (painPoints && painPoints.length > 0) {
        const avgPainWeight = painPoints.reduce((sum, p) => sum + (PAIN_WEIGHTS[p] || 0.6), 0) / painPoints.length;
        painMultiplier = 0.5 + avgPainWeight * 0.8;
    }

    const totalLaborSaving = laborSavingPerPerson * targetDeptSize * painMultiplier;

    // === 2. 服务能力提升计算 ===
    const serviceCapacityBefore = customerVolume * 365;
    const serviceCapacityAfter = serviceCapacityBefore * benchmark.serviceMultiplier;
    const serviceCapacityIncrease = serviceCapacityAfter - serviceCapacityBefore;
    const serviceCapacityRatio = ((benchmark.serviceMultiplier - 1) * 100).toFixed(0);

    // 响应时间提升（AI可7×24，秒级响应）
    const responseImprovement = ((currentResponseTime - 0.08) / currentResponseTime * 100).toFixed(0);

    // === 3. 营收增长估算 ===
    const monthlyRevenueNum = monthlyRevenue * 10000;
    const missedLeadsRecovery = monthlyRevenueNum * 12 * (missedLeadsRate / 100) * 0.35; // 35%挽回率
    const serviceUpsell = monthlyRevenueNum * 12 * 0.08; // 服务升级带来的营收提升约8%

    // === 4. 综合ROI ===
    const totalBenefit = totalLaborSaving + missedLeadsRecovery + serviceUpsell;
    const estimatedInvestment = getEstimatedInvestment(companySize, painPoints ? painPoints.length : 1);
    const roi = ((totalBenefit - estimatedInvestment) / estimatedInvestment * 100).toFixed(0);
    const paybackMonths = Math.ceil(estimatedInvestment / (totalBenefit / 12));

    return {
        // 基础信息
        industryLabel: benchmark.label,
        companySize,

        // 人力成本节约
        laborSaving: Math.round(totalLaborSaving),
        laborSavingMonthly: Math.round(totalLaborSaving / 12),
        fteEquivalent: (totalLaborSaving / (avgSalary * 12)).toFixed(1), // 等效省了几个人

        // 服务能力
        serviceCapacityRatio: parseInt(serviceCapacityRatio),
        responseImprovement: Math.min(parseInt(responseImprovement), 97),
        serviceCapacityIncrease: Math.round(serviceCapacityIncrease),

        // 营收增长
        revenueGrowth: Math.round(missedLeadsRecovery + serviceUpsell),
        missedLeadsRecovery: Math.round(missedLeadsRecovery),
        serviceUpsell: Math.round(serviceUpsell),

        // 综合ROI
        totalBenefit: Math.round(totalBenefit),
        estimatedInvestment,
        roi: parseInt(roi),
        paybackMonths,

        // 评级
        grade: getGrade(parseInt(roi)),

        // 原始答案（用于展示）
        rawAnswers: answers
    };
}

function getEstimatedInvestment(companySize, painPointCount) {
    const base = {
        'small': 80000,    // 50人以下
        'medium': 200000,  // 50-200人
        'large': 500000,   // 200-1000人
        'enterprise': 1200000 // 1000人以上
    };
    return (base[companySize] || 200000) * (1 + (painPointCount - 1) * 0.15);
}

function getGrade(roi) {
    if (roi >= 500) return { label: '极高', color: '#00c853', desc: '投资回报极为突出' };
    if (roi >= 300) return { label: '很高', color: '#43a047', desc: '投资价值非常显著' };
    if (roi >= 150) return { label: '良好', color: '#1e88e5', desc: '清晰可见的投资价值' };
    if (roi >= 80) return { label: '可观', color: '#fb8c00', desc: '具备稳健的投资价值' };
    return { label: '稳健', color: '#8e24aa', desc: '长期战略价值显著' };
}

function formatMoney(num) {
    if (num >= 10000000) {
        return (num / 10000000).toFixed(2) + ' 千万元';
    }
    if (num >= 10000) {
        return (num / 10000).toFixed(1) + ' 万元';
    }
    return num.toLocaleString('zh-CN') + ' 元';
}

function formatServiceCapacity(volume, multiplier) {
    const after = Math.round(volume * multiplier);
    if (after >= 10000) return (after / 10000).toFixed(1) + '万次';
    if (after >= 1000) return (after / 1000).toFixed(1) + 'K次';
    return after + '次';
}

// 获取当前日期字符串
function getReportDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    return `${year}年${month}月${day}日`;
}

// 导出功能
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { 
        calculateROI, 
        formatMoney, 
        formatServiceCapacity, 
        getReportDate,
        INDUSTRY_BENCHMARK, 
        PAIN_WEIGHTS 
    };
}
