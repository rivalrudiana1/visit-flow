export type Segment = "B2G" | "B2B";

export type VisitStatus = "NOT_VISITED" | "VISITED";

export type UserRole = "ADMIN" | "SALES";

export type EntitySource = "MASTER" | "HISTORY";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface EntityOption {
  id: string;
  name: string;
  type: string;
  segment: Segment;
  region: string;
  source: EntitySource;
}

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: Date;
}

export interface Entity {
  id: string;
  name: string;
  type: string;
  segment: Segment;
  region: string;
  createdAt: Date;
}

export interface Activity {
  id: string;
  entityId: string;
  entityName: string;
  entityType: string;
  entityRegion: string;
  segment: Segment;
  visitDate: string;
  status: VisitStatus;
  salesName: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ActivitySummary {
  total: number;
  visited: number;
  notVisited: number;
}
