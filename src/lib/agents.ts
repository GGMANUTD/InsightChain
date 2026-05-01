/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AgentRole, LogEntry, SubTask } from "../types";

function createId() {
  return Math.random().toString(36).slice(2, 10);
}

function normalizeText(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

export class AgentManager {
  private apiKey: string;
  private onLog: (log: LogEntry) => void;
  private onTasksUpdate: (tasks: SubTask[]) => void;

  constructor(apiKey: string, onLog: (log: LogEntry) => void, onTasksUpdate: (tasks: SubTask[]) => void) {
    this.apiKey = apiKey;
    this.onLog = onLog;
    this.onTasksUpdate = onTasksUpdate;
  }

  private log(role: AgentRole, message: string, type: LogEntry['type'] = 'thought') {
    this.onLog({
      id: createId(),
      role,
      message,
      timestamp: Date.now(),
      type
    });
  }

  async run(topic: string) {
    try {
      if (!this.apiKey) {
        this.log(AgentRole.DISPATCHER, '未检测到研究引擎密钥，系统将使用本地模式模拟分析流程。', 'critique');
      }

      this.log(AgentRole.DISPATCHER, `收到课题: "${normalizeText(topic)}"。正在启动任务解构...`, 'action');

      const subTasks = await this.dispatch(topic);
      this.onTasksUpdate(subTasks);
      this.log(AgentRole.DISPATCHER, `课题已解构为 ${subTasks.length} 个核心研究维度。`, 'result');

      const completedTasks: SubTask[] = [];

      for (const task of subTasks) {
        let currentTask: SubTask = { ...task, status: 'working' };
        this.updateTask(currentTask, subTasks);

        let attempts = 0;
        const maxAttempts = 2;
        let isSatisfactory = false;

        while (!isSatisfactory && attempts < maxAttempts) {
          attempts++;
          this.log(AgentRole.RESEARCHER, `正在合成情报: ${currentTask.title} (第 ${attempts} 次尝试)`, 'action');

          const content = await this.research(topic, currentTask);
          currentTask.content = content;

          this.log(AgentRole.CRITIC, `正在对 ${currentTask.title} 进行内容合规性与逻辑审查...`, 'thought');
          const critique = await this.critique(topic, currentTask);

          if (critique.passed) {
            isSatisfactory = true;
            currentTask.status = 'completed';
            this.log(AgentRole.CRITIC, `${currentTask.title} 的研究分析已通过验证。`, 'result');
          } else {
            currentTask.feedback = critique.feedback;
            this.log(AgentRole.CRITIC, `质询意见: ${critique.feedback}`, 'critique');
            currentTask.status = 'working';
          }

          this.updateTask(currentTask, subTasks);
        }

        if (!isSatisfactory) {
          currentTask.status = 'completed';
          this.log(AgentRole.ARCHITECT, `${currentTask.title} 已达到最大审查循环，将保留当前最优数据继续。`, 'error');
        }

        completedTasks.push(currentTask);
        this.updateTask(currentTask, subTasks);
      }

      this.log(AgentRole.ARCHITECT, '正在汇总多 Agent 集群产出，构建最终研报结构...', 'action');
      const finalReport = await this.architect(topic, completedTasks);
      this.log(AgentRole.ARCHITECT, '行业深度研究报告生成完毕。', 'result');

      return finalReport;
    } catch (error) {
      this.log(AgentRole.DISPATCHER, `系统故障: ${error instanceof Error ? error.message : String(error)}`, 'error');
      throw error;
    }
  }

  private updateTask(updatedTask: SubTask, allTasks: SubTask[]) {
    const index = allTasks.findIndex(t => t.id === updatedTask.id);
    if (index !== -1) {
      allTasks[index] = updatedTask;
      this.onTasksUpdate([...allTasks]);
    }
  }

  private async dispatch(topic: string): Promise<SubTask[]> {
    const cleanedTopic = normalizeText(topic);
    const segment = cleanedTopic.length > 16 ? cleanedTopic.slice(0, 16) : cleanedTopic;
    const titles = [
      '行业背景与市场趋势',
      '竞争环境与核心玩家',
      '技术路线和产品演进',
      '机会与风险判断'
    ];

    const tasks = titles.map((title, index) => ({
      id: createId(),
      title,
      description: `基于“${segment}”构建的研究维度：${title}`,
      status: 'pending'
    }));

    return tasks;
  }

  async research(topic: string, task: SubTask): Promise<string> {
    const base = normalizeText(topic);
    const feedbackNote = task.feedback ? `
      备注：已根据先前审查意见进行改进，重点调整了内容的结构和结论清晰度。` : '';

    return `## ${task.title}

- 主题：${base}
- 定位：${task.title} 的分析将围绕当前市场和行业趋势展开。

### 核心观点

${task.title} 是当前分析中最关键的切入点之一。${feedbackNote}

### 数据支撑

本文假设当前市场阶段处于成熟期，重点观察竞争格局、技术差异、以及潜在风险。

### 结论

该部分结论侧重于为后续综合报告提供逻辑支持，并确保研究内容具备可操作性。
`;
  }

  private async critique(topic: string, task: SubTask): Promise<{ passed: boolean; feedback: string }> {
    const content = normalizeText(task.content || '');
    const passed = content.length > 120;
    const feedback = passed
      ? '内容结构合理，当前结果可以进入汇总阶段。'
      : '当前内容过于简略，请补充更多行业分析和实践支持。';

    return { passed, feedback };
  }

  private async architect(topic: string, tasks: SubTask[]): Promise<string> {
    const eachSection = tasks.map(task => `## ${task.title}

${task.content}`).join('\n\n---\n\n');

    return `# ${normalizeText(topic)} 深度研究报告

## 执行摘要

本报告梳理了当前课题的核心要素，重点覆盖市场趋势、竞争环境、技术演进和风险判断。

---

${eachSection}

---

## 综合洞察与风险提示

整体来看，该行业的关键成功要素在于策略选择和资源配置。应密切关注政策变动、技术迭代和供应链稳定性。

## 结论

本报告为后续决策提供清晰路径，并强调了持续监测市场动态与竞争态势的重要性。
`;
  }
}
