import {
  Assignment,
  CreateAssignmentRequest,
  CreateAssignmentResponse,
  CreateClassRequest,
  CreateClassResponse,
  JoinClassRequest,
  JoinClassResponse,
  LeaderboardResponse,
  ListAssignmentsResponse,
  ListClassesResponse,
  ScoreUpdateRequest,
  ScoreUpdateResponse,
} from "@shared/api";
import { mock } from "./mockStore";

export const api = {
  listClasses: async (): Promise<ListClassesResponse> => ({ classes: mock.listClasses() }),
  createClass: async (body: CreateClassRequest): Promise<CreateClassResponse> => mock.createClass(body.name, body.grade),
  joinClass: async (body: JoinClassRequest): Promise<JoinClassResponse> => mock.joinClass(body.joinCode, body.displayName),
  listAssignments: async (classId?: string): Promise<ListAssignmentsResponse> => ({ assignments: mock.listAssignments(classId) }),
  createAssignment: async (body: CreateAssignmentRequest): Promise<CreateAssignmentResponse> => mock.createAssignment(body.classId, body.tasks, body.due),
  leaderboard: async (classId: string): Promise<LeaderboardResponse> => mock.leaderboard(classId),
  score: async (body: ScoreUpdateRequest): Promise<ScoreUpdateResponse> => ({ user: mock.updateScore(body.userId, body.xpDelta, body.streakDelta ?? 0) }),
};
