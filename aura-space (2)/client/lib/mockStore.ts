import { Assignment, LeaderboardEntry, SchoolClass, UserProfile } from "@shared/api";

const LS = {
  classes: "ecoquest_classes",
  users: "ecoquest_users",
  assignments: "ecoquest_assignments",
};

type DB = { classes: SchoolClass[]; users: UserProfile[]; assignments: Assignment[] };

function load(): DB {
  const classes = JSON.parse(localStorage.getItem(LS.classes) || "[]") as SchoolClass[];
  const users = JSON.parse(localStorage.getItem(LS.users) || "[]") as UserProfile[];
  const assignments = JSON.parse(localStorage.getItem(LS.assignments) || "[]") as Assignment[];
  return { classes, users, assignments };
}
function save(db: DB) {
  localStorage.setItem(LS.classes, JSON.stringify(db.classes));
  localStorage.setItem(LS.users, JSON.stringify(db.users));
  localStorage.setItem(LS.assignments, JSON.stringify(db.assignments));
}

function id() { return Math.random().toString(36).slice(2) + Date.now().toString(36); }
function code() { return Math.random().toString(36).slice(2, 8).toUpperCase(); }

// Seed once
(function seed(){
  const db = load();
  if (db.classes.length===0) {
    const c: SchoolClass = { id: id(), name: "Waste Week – 7B", grade: "7", joinCode: code(), createdAt: Date.now() };
    db.classes.push(c);
    const u1: UserProfile = { id: id(), role: "student", displayName: "Aarav", classId: c.id, createdAt: Date.now(), xp: 120, streak: 2 };
    const u2: UserProfile = { id: id(), role: "student", displayName: "Simran", classId: c.id, createdAt: Date.now(), xp: 90, streak: 1 };
    db.users.push(u1, u2);
    const a: Assignment = { id: id(), classId: c.id, tasks: [{ type: "game", gameId: "segregation", level: 3 }], due: Date.now()+3*24*3600*1000, createdAt: Date.now() };
    db.assignments.push(a);
    save(db);
  }
})();

export const mock = {
  listClasses(): SchoolClass[] { return load().classes.sort((a,b)=>b.createdAt-a.createdAt); },
  createClass(name: string, grade: string): SchoolClass {
    const db = load();
    const c: SchoolClass = { id: id(), name, grade, joinCode: code(), createdAt: Date.now() };
    db.classes.push(c); save(db); return c;
  },
  joinClass(joinCode: string, displayName: string) {
    const db = load();
    const cls = db.classes.find(c=>c.joinCode===joinCode);
    if (!cls) throw new Error("Invalid class code");
    const u: UserProfile = { id: id(), role: "student", displayName, classId: cls.id, createdAt: Date.now(), xp: 0, streak: 0 };
    db.users.push(u); save(db); return { user: u, class: cls };
  },
  listAssignments(classId?: string): Assignment[] {
    const db = load();
    const all = db.assignments; return (classId? all.filter(a=>a.classId===classId): all).sort((a,b)=>b.createdAt-a.createdAt);
  },
  createAssignment(classId: string, tasks: Assignment["tasks"], due: number): Assignment {
    const db = load();
    const a: Assignment = { id: id(), classId, tasks, due, createdAt: Date.now() };
    db.assignments.push(a); save(db); return a;
  },
  updateScore(userId: string, xpDelta: number, streakDelta=0): UserProfile {
    const db = load();
    const u = db.users.find(x=>x.id===userId); if(!u) throw new Error("User not found");
    u.xp = Math.max(0, u.xp + xpDelta); u.streak = Math.max(0, u.streak + streakDelta);
    save(db); return u;
  },
  leaderboard(classId: string) {
    const db = load();
    const entries: LeaderboardEntry[] = db.users.filter(u=>u.classId===classId).map(u=>({ userId: u.id, displayName: u.displayName, xp: u.xp, streak: u.streak }))
      .sort((a,b)=> (b.xp-a.xp) || (b.streak-a.streak));
    return { classId, leaderboard: entries, updatedAt: Date.now() };
  }
};
