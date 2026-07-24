/**
 * Risk Analysis Agent
 * Analyzes historical patterns per teacher
 * Calculates risk scores based on weighted factors
 */

export class RiskAgent {
  constructor() {
    this.name = 'Risk Analysis Agent';
    this.weights = {
      missedRate: 0.35,
      lateRate: 0.25,
      venueMismatchRate: 0.20,
      recentTrend: 0.20,
    };
  }

  /**
   * Analyze risk for a teacher based on historical data
   * @param {number} teacherId
   * @param {Array} sessionLogs - Historical session logs
   * @param {Array} alerts - Historical alerts
   * @returns {Object} Risk analysis result
   */
  analyze(teacherId, sessionLogs, alerts) {
    const result = {
      agent: this.name,
      teacherId,
      timestamp: new Date().toISOString(),
      riskScore: 0,
      riskLevel: 'low',
      confidence: 0,
      factors: {},
      patterns: [],
      recommendations: [],
    };

    if (!sessionLogs || sessionLogs.length === 0) {
      result.confidence = 0.3;
      result.factors.note = 'Insufficient data for comprehensive analysis';
      return result;
    }

    const totalSessions = sessionLogs.length;
    
    // Calculate missed rate
    const missedCount = sessionLogs.filter(l => l.status === 'missed').length;
    const missedRate = missedCount / totalSessions;
    result.factors.missedRate = {
      value: missedRate,
      count: missedCount,
      total: totalSessions,
      score: missedRate * 100,
    };

    // Calculate late rate
    const lateCount = sessionLogs.filter(l => l.status === 'late').length;
    const lateRate = lateCount / totalSessions;
    result.factors.lateRate = {
      value: lateRate,
      count: lateCount,
      total: totalSessions,
      score: lateRate * 100,
    };

    // Calculate venue mismatch rate
    const mismatchAlerts = alerts.filter(a => a.type === 'venue_mismatch').length;
    const venueMismatchRate = totalSessions > 0 ? mismatchAlerts / totalSessions : 0;
    result.factors.venueMismatchRate = {
      value: venueMismatchRate,
      count: mismatchAlerts,
      score: venueMismatchRate * 100,
    };

    // Analyze recent trend (last 7 days vs prior period)
    const now = new Date();
    const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
    const fourteenDaysAgo = new Date(now - 14 * 24 * 60 * 60 * 1000);

    const recentLogs = sessionLogs.filter(l => new Date(l.date) >= sevenDaysAgo);
    const priorLogs = sessionLogs.filter(l => {
      const d = new Date(l.date);
      return d >= fourteenDaysAgo && d < sevenDaysAgo;
    });

    let trendScore = 50; // Neutral
    if (recentLogs.length > 0 && priorLogs.length > 0) {
      const recentIssueRate = recentLogs.filter(l => l.status !== 'on_time').length / recentLogs.length;
      const priorIssueRate = priorLogs.filter(l => l.status !== 'on_time').length / priorLogs.length;
      
      if (recentIssueRate > priorIssueRate) {
        trendScore = 50 + (recentIssueRate - priorIssueRate) * 100;
        result.patterns.push({
          type: 'declining',
          message: 'Punctuality is declining compared to the previous week',
          severity: 'warning',
        });
      } else if (recentIssueRate < priorIssueRate) {
        trendScore = 50 - (priorIssueRate - recentIssueRate) * 100;
        result.patterns.push({
          type: 'improving',
          message: 'Punctuality is improving compared to the previous week',
          severity: 'positive',
        });
      }
    }

    result.factors.recentTrend = {
      value: trendScore / 100,
      score: trendScore,
      direction: trendScore > 55 ? 'worsening' : trendScore < 45 ? 'improving' : 'stable',
    };

    // Calculate weighted risk score
    result.riskScore = Math.round(
      result.factors.missedRate.score * this.weights.missedRate +
      result.factors.lateRate.score * this.weights.lateRate +
      result.factors.venueMismatchRate.score * this.weights.venueMismatchRate +
      result.factors.recentTrend.score * this.weights.recentTrend
    );

    // Clamp score
    result.riskScore = Math.max(0, Math.min(100, result.riskScore));

    // Determine risk level
    if (result.riskScore >= 75) {
      result.riskLevel = 'critical';
    } else if (result.riskScore >= 50) {
      result.riskLevel = 'high';
    } else if (result.riskScore >= 25) {
      result.riskLevel = 'medium';
    } else {
      result.riskLevel = 'low';
    }

    // Detect patterns
    if (missedRate > 0.3) {
      result.patterns.push({
        type: 'chronic_absence',
        message: `Teacher has missed ${Math.round(missedRate * 100)}% of sessions`,
        severity: 'critical',
      });
    }

    if (lateRate > 0.4) {
      result.patterns.push({
        type: 'chronic_lateness',
        message: `Teacher is late to ${Math.round(lateRate * 100)}% of sessions`,
        severity: 'high',
      });
    }

    // Generate recommendations
    if (result.riskLevel === 'critical') {
      result.recommendations.push('Immediate review by Head of Department recommended');
      result.recommendations.push('Consider schedule adjustment or formal warning');
    } else if (result.riskLevel === 'high') {
      result.recommendations.push('Schedule a meeting with the teacher');
      result.recommendations.push('Monitor closely for the next two weeks');
    } else if (result.riskLevel === 'medium') {
      result.recommendations.push('Send a reminder notification');
    }

    result.confidence = Math.min(0.5 + (totalSessions * 0.02), 0.95);

    return result;
  }
}
