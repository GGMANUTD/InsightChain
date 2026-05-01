/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";
import { AgentRole, LogEntry, SubTask } from "../types";

export class AgentManager {
  private ai: GoogleGenAI;
  private onLog: (log: LogEntry) => void;
  private onTasksUpdate: (tasks: SubTask[]) => void;

  constructor(apiKey: string, onLog: (log: LogEntry) => void, onTasksUpdate: (tasks: SubTask[]) => void) {
    this.ai = new GoogleGenAI({ apiKey });
    this.onLog = onLog;
    this.onTasksUpdate = onTasksUpdate;
  }

  private log(role: AgentRole, message: string, type: LogEntry['type'] = 'thought') {
    this.onLog({
      id: Math.random().toString(36).substring(7),
      role,
      message,
      timestamp: Date.now(),
      type
    });
  }

  async run(topic: string) {
    try {
      this.log(AgentRole.DISPATCHER, `收到课题: "${topic}"。正在启动任务解构...`, 'action');
      
      // 1. Dispatcher: Decompose topic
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
            this.log(AgentRole.CRITIC, `质询意见: ${critique.feedback}`, 'critique');
            currentTask.feedback = critique.feedback;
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

      // 4. Architect: Final Assembly
      this.log(AgentRole.ARCHITECT, "正在汇总多 Agent 集群产出，构建最终研报结构...", 'action');
      const finalReport = await this.architect(topic, completedTasks);
      this.log(AgentRole.ARCHITECT, "行业深度研究报告生成完毕。", 'result');
      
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
    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `请将行业研究课题: "${topic}" 拆解为 4-5 个核心子章节。例如：市场规模、竞争格局、SWOT分析、未来趋势。请使用中文回答。`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              description: { type: Type.STRING }
            },
            required: ["id", "title", "description"]
          }
        }
      }
    });

    const tasks = JSON.parse(response.text || "[]");
    return tasks.map((t: any) => ({ ...t, status: 'pending' }));
  }

  async research(topic: string, task: SubTask): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `你是一位资深行业研究员。请针对 "${topic}" 课题中的 "${task.title}" 维度进行深入研究。
      ${task.feedback ? `注意：上一次尝试被审计专家拒绝，原因是: ${task.feedback}。请务必针对性改进。` : ""}
      请提供结构化的专业分析，包含核心观点、数据支撑和行业视角。请使用中文，并使用二级标题 (##) 分隔章节。`,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });
    return response.text || "";
  }

  private async critique(topic: string, task: SubTask): Promise<{ passed: boolean; feedback: string }> {
    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `请对以下关于 "${topic}" 行业的 "${task.title}" 研究内容进行批判性审查。
      研究内容：
      ${task.content}
      
      评价标准：
      1. 是否存在严重的空洞描述或通用废话。
      2. 论点逻辑是否严密。
      3. 是否缺乏具体的数据或行业案例支撑。
      
      请以 JSON 格式返回。如果通过则 passed 为 true，否则为 false 并提供具体的 feedack。请使用中文表述反馈。`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            passed: { type: Type.BOOLEAN },
            feedback: { type: Type.STRING }
          },
          required: ["passed", "feedback"]
        }
      }
    });
    return JSON.parse(response.text || '{"passed": true, "feedback": ""}');
  }

  private async architect(topic: string, tasks: SubTask[]): Promise<string> {
    const sectionsText = tasks.map(t => `## ${t.title}\n\n${t.content}`).join("\n\n---\n\n");
    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `你是一位首席分析师。请将以下各维度的研究内容整合为一份完整的、高质量的《${topic}深度研究报告》。
      要求：逻辑严密、语言专业、格式清晰。
      结构：
      - 标题
      - 执行摘要
      - 详细章节（基于提供的内容）
      - 综合洞察与风险提示
      - 结论
      
      原始章节内容：
      ${sectionsText}`,
    });
    return response.text || "";
  }
}
