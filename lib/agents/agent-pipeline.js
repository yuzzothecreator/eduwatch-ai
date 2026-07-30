/**
 * Agent Pipeline Coordinator
 * Orchestrates the flow: Detection → Venue → Risk → Decision
 */

import { DetectionAgent } from './detection-agent.js';
import { VenueAgent } from './venue-agent.js';
import { RiskAgent } from './risk-agent.js';
import { DecisionAgent } from './decision-agent.js';
import { findOne, insert, query } from '../database.js';
import { notifyForAlert } from '../notifications.js';

const detectionAgent = new DetectionAgent();
const venueAgent = new VenueAgent();
const riskAgent = new RiskAgent();
const decisionAgent = new DecisionAgent();

function alreadyAlerted(sessionId, type, dateStr) {
  return query(
    'alerts',
    (a) =>
      a.session_id === sessionId &&
      a.type === type &&
      !a.is_resolved &&
      a.created_at?.startsWith(dateStr)
  ).length > 0;
}

/**
 * Run the full agent pipeline for a session
 */
export async function runPipeline(session, sessionLog, teacherLocation) {
  const pipelineResult = {
    timestamp: new Date().toISOString(),
    sessionId: session.id,
    stages: {},
    finalDecision: null,
    alertsCreated: [],
    notificationsCreated: 0,
  };

  const dateStr = (sessionLog?.date || new Date().toISOString().split('T')[0]);

  // Stage 1: Detection
  const detectionResult = detectionAgent.analyze(session, sessionLog);
  pipelineResult.stages.detection = detectionResult;

  // Stage 2: Venue Verification
  let venueResult = null;
  if (teacherLocation?.latitude != null && session.venue_id) {
    const venue = findOne('venues', { id: session.venue_id });
    if (venue) {
      venueResult = venueAgent.verify(teacherLocation, venue);
      pipelineResult.stages.venue = venueResult;
    }
  }

  // Stage 3: Risk Analysis
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0];

  const historicalLogs = query('session_logs', (log) => {
    if (log.date < thirtyDaysAgo) return false;
    const sess = findOne('sessions', { id: log.session_id });
    return sess && sess.teacher_id === session.teacher_id;
  });

  const historicalAlerts = query(
    'alerts',
    (a) => a.teacher_id === session.teacher_id && a.created_at >= thirtyDaysAgo
  );

  const riskResult = riskAgent.analyze(
    session.teacher_id,
    historicalLogs,
    historicalAlerts
  );
  pipelineResult.stages.risk = riskResult;

  // Stage 4: Decision
  const decision = decisionAgent.decide(detectionResult, venueResult, riskResult);
  pipelineResult.stages.decision = decision;
  pipelineResult.finalDecision = decision.decision;

  // Persist alerts, decisions, and in-app notifications
  if (decision.alerts && decision.alerts.length > 0) {
    const teacher = findOne('users', { id: session.teacher_id });

    for (const alert of decision.alerts) {
      if (alreadyAlerted(session.id, alert.type, dateStr)) {
        continue;
      }

      const newAlert = insert('alerts', {
        session_log_id: sessionLog?.id || null,
        session_id: session.id,
        teacher_id: session.teacher_id,
        type: alert.type,
        severity: alert.severity,
        message: alert.message,
        ai_agent: alert.ai_agent,
        ai_confidence: alert.ai_confidence,
        is_resolved: false,
      });

      pipelineResult.alertsCreated.push(newAlert.id);

      insert('agent_decisions', {
        alert_id: newAlert.id,
        agent_name: decisionAgent.name,
        action_taken: decision.decision,
        reasoning: decision.reasoning.join('; '),
        confidence: decision.confidence,
        input_data: null,
        output_data: null,
      });

      const notes = notifyForAlert(newAlert, teacher);
      pipelineResult.notificationsCreated += notes.length;
    }
  }

  return pipelineResult;
}

export { detectionAgent, venueAgent, riskAgent, decisionAgent };
