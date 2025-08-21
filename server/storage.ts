import { type User, type InsertUser, type Effect, type InsertEffect, type RenderJob, type InsertRenderJob, type DemoPack, type InsertDemoPack } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Effects
  getEffect(id: string): Promise<Effect | undefined>;
  getAllEffects(): Promise<Effect[]>;
  createEffect(effect: InsertEffect): Promise<Effect>;
  updateEffect(id: string, effect: Partial<Effect>): Promise<Effect | undefined>;
  deleteEffect(id: string): Promise<boolean>;

  // Render Jobs
  getRenderJob(id: string): Promise<RenderJob | undefined>;
  getAllRenderJobs(): Promise<RenderJob[]>;
  getActiveRenderJobs(): Promise<RenderJob[]>;
  createRenderJob(job: InsertRenderJob): Promise<RenderJob>;
  updateRenderJob(id: string, job: Partial<RenderJob>): Promise<RenderJob | undefined>;

  // Demo Packs
  getDemoPack(id: string): Promise<DemoPack | undefined>;
  getAllDemoPacks(): Promise<DemoPack[]>;
  getDemoPacksByEffect(effectId: string): Promise<DemoPack[]>;
  createDemoPack(pack: InsertDemoPack): Promise<DemoPack>;
  incrementDownloads(id: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private effects: Map<string, Effect>;
  private renderJobs: Map<string, RenderJob>;
  private demoPacks: Map<string, DemoPack>;

  constructor() {
    this.users = new Map();
    this.effects = new Map();
    this.renderJobs = new Map();
    this.demoPacks = new Map();
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Effects
  async getEffect(id: string): Promise<Effect | undefined> {
    return this.effects.get(id);
  }

  async getAllEffects(): Promise<Effect[]> {
    return Array.from(this.effects.values()).sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }

  async createEffect(insertEffect: InsertEffect): Promise<Effect> {
    const id = randomUUID();
    const effect: Effect = { 
      ...insertEffect, 
      id, 
      createdAt: new Date() 
    };
    this.effects.set(id, effect);
    return effect;
  }

  async updateEffect(id: string, effectUpdate: Partial<Effect>): Promise<Effect | undefined> {
    const existing = this.effects.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...effectUpdate };
    this.effects.set(id, updated);
    return updated;
  }

  async deleteEffect(id: string): Promise<boolean> {
    return this.effects.delete(id);
  }

  // Render Jobs
  async getRenderJob(id: string): Promise<RenderJob | undefined> {
    return this.renderJobs.get(id);
  }

  async getAllRenderJobs(): Promise<RenderJob[]> {
    return Array.from(this.renderJobs.values()).sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }

  async getActiveRenderJobs(): Promise<RenderJob[]> {
    return Array.from(this.renderJobs.values()).filter(job => 
      job.status === 'queued' || job.status === 'processing'
    );
  }

  async createRenderJob(insertJob: InsertRenderJob): Promise<RenderJob> {
    const id = randomUUID();
    const job: RenderJob = { 
      ...insertJob, 
      id, 
      createdAt: new Date() 
    };
    this.renderJobs.set(id, job);
    return job;
  }

  async updateRenderJob(id: string, jobUpdate: Partial<RenderJob>): Promise<RenderJob | undefined> {
    const existing = this.renderJobs.get(id);
    if (!existing) return undefined;
    
    const updated = { 
      ...existing, 
      ...jobUpdate,
      completedAt: jobUpdate.status === 'completed' || jobUpdate.status === 'failed' 
        ? new Date() 
        : existing.completedAt
    };
    this.renderJobs.set(id, updated);
    return updated;
  }

  // Demo Packs
  async getDemoPack(id: string): Promise<DemoPack | undefined> {
    return this.demoPacks.get(id);
  }

  async getAllDemoPacks(): Promise<DemoPack[]> {
    return Array.from(this.demoPacks.values()).sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }

  async getDemoPacksByEffect(effectId: string): Promise<DemoPack[]> {
    return Array.from(this.demoPacks.values()).filter(pack => 
      pack.effectId === effectId
    );
  }

  async createDemoPack(insertPack: InsertDemoPack): Promise<DemoPack> {
    const id = randomUUID();
    const pack: DemoPack = { 
      ...insertPack, 
      id, 
      createdAt: new Date() 
    };
    this.demoPacks.set(id, pack);
    return pack;
  }

  async incrementDownloads(id: string): Promise<void> {
    const pack = this.demoPacks.get(id);
    if (pack) {
      pack.downloads = (pack.downloads || 0) + 1;
      this.demoPacks.set(id, pack);
    }
  }
}

export const storage = new MemStorage();
