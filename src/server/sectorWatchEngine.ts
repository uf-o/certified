import { GoogleGenAI } from '@google/genai';
import { SECTORS_DATA } from '../data/sectorsData.js';

export class SectorIntelligenceWatchEngine {
  private static aiClient: GoogleGenAI | null = null;
  private static initialized = false;

  public static init(ai: GoogleGenAI | null): void {
    this.aiClient = ai;
    this.initialized = true;
  }

  public static getEnhancedPromptContext(
    sectorId: string,
    problem: string,
    skillName: string
  ): string {
    const sector = SECTORS_DATA.find(s => s.id === sectorId);
    const sectorLabel = sector ? `${sector.name} (${sector.sector_group})` : sectorId;
    const modeTag = this.aiClient && this.initialized ? 'AI-WATCH-ACTIVE' : 'DETERMINISTIC-WATCH';
    return [
      `SECTOR INTELLIGENCE CONTEXT [${modeTag}]:`,
      `- Target Industry: ${sectorLabel}`,
      `- Priority Bottleneck: ${problem}`,
      `- Creative Craft Focus: ${skillName}`,
      `- Deliverable Standard: Authentic craft-native output with verifiable IP ownership, physical/production tolerances, and measurable cultural/commercial impact.`
    ].join('\n');
  }
}
