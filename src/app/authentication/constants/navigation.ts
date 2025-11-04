export const RouteSegment = {
  registration: 'registration',
  login: 'login',
  forgot: 'forgot',
  verify: 'verify',
  resetPassword: 'reset-password',
  authAction: 'auth/action',
  privateRoot: 'p',
  dashboard: 'app',
  directMessages: 'dms',
  directMessage: 'dm',
  startDm: 'start-dm',
  groups: 'groups',
  createGroup: 'create',
  joinGroup: 'join',
  groupPrefix: 'g',
  tasks: 'tasks',
  members: 'members',
  files: 'files',
  notes: 'notes',
  leaderboard: 'leaderboard',
  profile: 'profile',
  mentions: 'mentions',
  search: 'search',
  logout: 'logout',
} as const;

export const NavigationCommands = {
  registration: ['/', RouteSegment.registration] as const,
  login: ['/', RouteSegment.login] as const,
  privateRoot: ['/', RouteSegment.privateRoot] as const,
  dashboard: ['/', RouteSegment.privateRoot, RouteSegment.dashboard] as const,
  forgot: ['/', RouteSegment.forgot] as const,
  verify: ['/', RouteSegment.verify] as const,
  resetPassword: ['/', RouteSegment.resetPassword] as const,
  dms: ['/', RouteSegment.privateRoot, RouteSegment.directMessages] as const,
  dm: (id: string) =>
    ['/', RouteSegment.privateRoot, RouteSegment.directMessage, id] as const,
  groups: ['/', RouteSegment.privateRoot, RouteSegment.groups] as const,
  createGroup: [
    '/',
    RouteSegment.privateRoot,
    RouteSegment.groups,
    RouteSegment.createGroup,
  ] as const,
  joinGroup: [
    '/',
    RouteSegment.privateRoot,
    RouteSegment.groups,
    RouteSegment.joinGroup,
  ] as const,
  group: (groupId: string) =>
    ['/', RouteSegment.privateRoot, RouteSegment.groupPrefix, groupId] as const,
  groupTasks: (groupId: string) =>
    [
      '/',
      RouteSegment.privateRoot,
      RouteSegment.groupPrefix,
      groupId,
      RouteSegment.tasks,
    ] as const,
  groupMembers: (groupId: string) =>
    [
      '/',
      RouteSegment.privateRoot,
      RouteSegment.groupPrefix,
      groupId,
      RouteSegment.members,
    ] as const,
  groupFiles: (groupId: string) =>
    [
      '/',
      RouteSegment.privateRoot,
      RouteSegment.groupPrefix,
      groupId,
      RouteSegment.files,
    ] as const,
  groupNotes: (groupId: string) =>
    [
      '/',
      RouteSegment.privateRoot,
      RouteSegment.groupPrefix,
      groupId,
      RouteSegment.notes,
    ] as const,
  groupNote: (groupId: string, noteId: string) =>
    [
      '/',
      RouteSegment.privateRoot,
      RouteSegment.groupPrefix,
      groupId,
      RouteSegment.notes,
      noteId,
    ] as const,
  mentions: ['/', RouteSegment.privateRoot, RouteSegment.mentions] as const,
  profile: ['/', RouteSegment.privateRoot, RouteSegment.profile] as const,
  search: (groupId: string) =>
    [
      '/',
      RouteSegment.privateRoot,
      RouteSegment.groupPrefix,
      groupId,
      RouteSegment.search,
    ] as const,
  logout: ['/', RouteSegment.privateRoot, RouteSegment.logout] as const,
} as const;

export type NavigationCommandsType = typeof NavigationCommands;
