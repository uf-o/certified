export interface FinancialSyncStatus {
  revision: number;
  hasUpdates: boolean;
  serverTime: string;
  storageMode: string;
}

export class NeonFinancialStore {
  private static currentRevision = 1;

  public static async getSyncStatus(sinceRevision: number): Promise<FinancialSyncStatus> {
    return {
      revision: this.currentRevision,
      hasUpdates: this.currentRevision > sinceRevision,
      serverTime: new Date().toISOString(),
      storageMode: process.env.DATABASE_URL ? 'configured' : 'local-ledger'
    };
  }

  public static bumpRevision(): number {
    this.currentRevision += 1;
    return this.currentRevision;
  }
}
