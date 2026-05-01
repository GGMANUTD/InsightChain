/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum AgentRole {
  DISPATCHER = '调度专家',
  RESEARCHER = '研究专家',
  CRITIC = '审计专家',
  ARCHITECT = '架构专家'
}

export interface LogEntry {
  id: string;
  role: AgentRole;
  message: string;
  timestamp: number;
  type: 'action' | 'thought' | 'result' | 'error' | 'critique';
}

export interface SubTask {
  id: string;
  title: string;
  status: 'pending' | 'working' | 'completed' | 'denied';
  content?: string;
  feedback?: string;
}

export interface ResearchReport {
  title: string;
  summary: string;
  sections: {
    title: string;
    content: string;
  }[];
  conclusion: string;
}
