/**
 * Decision Agent (Orchestrator)
 * Receives inputs from all other agents
 * Makes automated decisions based on combined analysis
 */

export class DecisionAgent {
  constructor() {
    this.name = 'Decision Agent';
    this.actionThresholds = {
      autoResolve: 0.3,     // Low risk, auto-resolve
      notify: 0.5,          // Medium risk, send notification
      escalate: 0.7,        // High risk, escalate to HoD
      criticalAction: 0.85, // Critical risk, system alert
    };
  }

  /**
   * Make a decision based on combined agent outputs
   * @param {Object} detectionResult - From Detection Agent
   * @param {Object} venueResult - From Venue Agent (optional)
   * @param {Object} riskResult - From Risk Agent
   * @returns {Object} Decision result
   */
  decide(detectionResult, venueResult, riskResult) {
    const result = {
      agent: this.name,
      timestamp: new Date().toISOString(),
      decision: null,
      actions: [],
      reasoning: [],
      priority: 'normal',
      confidence: 0,
      alerts: [],
    };

    const incidents = [];

    // Process detection results
    if (detectionResult && detectionResult.detections.length > 0) {
      for (const detection of detectionResult.detections) {
        incidents.push({
          source: 'detection',
          type: detection.type,
          severity: detection.severity,
          message: detection.message,
          confidence: detectionResult.confidence,
        });
      }
    }

    // Process venue verification results
    if (venueResult && venueResult.classification === 'mismatch') {
      incidents.push({
        source: 'venue',
        type: 'venue_mismatch',
        severity: venueResult.details.severity || 'high',
        message: venueResult.details.message,
        confidence: venueResult.confidence,
        distance: venueResult.distance,
      });
    }

    if (incidents.length === 0) {
      result.decision = 'no_action';
      result.reasoning.push('No issues detected. All conditions normal.');
      result.confidence = 0.95;
      return result;
    }

    // Determine overall severity
    const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
    const maxSeverity = incidents.reduce(
      (max, inc) => Math.max(max, severityOrder[inc.severity] || 1),
      0
    );

    // Factor in risk score
    const riskScore = riskResult ? riskResult.riskScore : 0;
    const adjustedSeverity = Math.min(4, maxSeverity + (riskScore > 50 ? 1 : 0));

    // Make decision
    if (adjustedSeverity >= 4) {
      result.decision = 'critical_alert';
      result.priority = 'critical';
      result.actions.push({
        type: 'create_alert',
        severity: 'critical',
        notify: ['admin', 'hod'],
      });
      result.actions.push({
        type: 'log_incident',
        details: 'Critical incident logged for administrative review',
      });
      result.reasoning.push('Critical severity detected with elevated risk profile');
      if (riskResult && riskResult.riskLevel === 'critical') {
        result.reasoning.push(`Teacher risk score is ${riskScore}/100 (${riskResult.riskLevel})`);
        result.actions.push({
          type: 'flag_review',
          details: 'Teacher flagged for departmental review',
        });
      }
    } else if (adjustedSeverity >= 3) {
      result.decision = 'escalate';
      result.priority = 'high';
      result.actions.push({
        type: 'create_alert',
        severity: 'high',
        notify: ['admin'],
      });
      result.reasoning.push('High severity incident requires admin attention');
    } else if (adjustedSeverity >= 2) {
      result.decision = 'notify';
      result.priority = 'medium';
      result.actions.push({
        type: 'create_alert',
        severity: 'medium',
        notify: ['admin'],
      });
      result.reasoning.push('Medium severity incident - notification sent');
    } else {
      result.decision = 'log_only';
      result.priority = 'low';
      result.actions.push({
        type: 'create_alert',
        severity: 'low',
      });
      result.reasoning.push('Low severity incident - logged for records');
    }

    // Add pattern-based reasoning
    if (riskResult && riskResult.patterns.length > 0) {
      for (const pattern of riskResult.patterns) {
        result.reasoning.push(`Pattern: ${pattern.message}`);
      }
    }

    // Build alert objects
    for (const incident of incidents) {
      result.alerts.push({
        type: incident.type,
        severity: incident.severity,
        message: incident.message,
        ai_agent: incident.source,
        ai_confidence: incident.confidence,
      });
    }

    // Calculate overall confidence
    const confidences = incidents.map(i => i.confidence);
    result.confidence = confidences.reduce((a, b) => a + b, 0) / confidences.length;

    return result;
  }
}
