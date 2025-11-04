import { Routes } from '@angular/router';
import { RouteSegment } from './authentication/constants/navigation';
import { authGuard } from './auth/auth.guard';
import { emailVerifiedGuard } from './auth/email-verified.guard';

export const lazyRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./private/private').then((c) => c.Private),
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: RouteSegment.dashboard,
      },
      {
        path: RouteSegment.dashboard,
        canActivate: [authGuard, emailVerifiedGuard],
        loadComponent: () =>
          import('./features/dashboard/app-private-route').then(
            (c) => c.AppPrivateRoute,
          ),
      },
      {
        path: `${RouteSegment.directMessage}/:${'dmId'}`,
        canActivate: [authGuard, emailVerifiedGuard],
        loadComponent: () =>
          import('./features/dm/chat/dm-chat-component').then(
            (m) => m.DmChatComponent,
          ),
      },
      {
        path: RouteSegment.directMessages,
        canActivate: [authGuard, emailVerifiedGuard],
        loadComponent: () =>
          import('./features/dm/list/dm-list-component').then(
            (m) => m.DmListComponent,
          ),
      },
      {
        path: RouteSegment.groups,
        canActivate: [authGuard, emailVerifiedGuard],
        loadComponent: () =>
          import('./features/groups/list/group-list').then((m) => m.GroupList),
      },
      {
        path: `${RouteSegment.groups}/${RouteSegment.createGroup}`,
        canActivate: [authGuard, emailVerifiedGuard],
        loadComponent: () =>
          import('./features/groups/create/create-group').then(
            (m) => m.CreateGroup,
          ),
      },
      {
        path: `${RouteSegment.groups}/${RouteSegment.joinGroup}`,
        canActivate: [authGuard, emailVerifiedGuard],
        loadComponent: () =>
          import('./groups/join-group').then((m) => m.JoinGroup),
      },
      {
        path: `${RouteSegment.groupPrefix}/:${'groupId'}`,
        canActivate: [authGuard, emailVerifiedGuard],
        loadComponent: () =>
          import('./features/groups/chat/group-chat').then((m) => m.GroupChat),
      },
      {
        path: `${RouteSegment.groupPrefix}/:${'groupId'}/${RouteSegment.tasks}`,
        canActivate: [authGuard, emailVerifiedGuard],
        loadComponent: () =>
          import('./features/groups/tasks/group-task-component').then(
            (m) => m.GroupTaskComponent,
          ),
      },
      {
        path: `${RouteSegment.groupPrefix}/:${'groupId'}/${RouteSegment.members}`,
        canActivate: [authGuard, emailVerifiedGuard],
        loadComponent: () =>
          import('./features/groups/members/group-members-component').then(
            (m) => m.GroupMembersComponent,
          ),
      },
      {
        path: `${RouteSegment.groupPrefix}/:${'groupId'}/${RouteSegment.files}`,
        canActivate: [authGuard, emailVerifiedGuard],
        loadComponent: () =>
          import('./features/groups/files/group-files-component').then(
            (m) => m.GroupFilesComponent,
          ),
      },
      {
        path: `${RouteSegment.groupPrefix}/:${'groupId'}/${RouteSegment.leaderboard}`,
        canActivate: [authGuard, emailVerifiedGuard],
        loadComponent: () =>
          import(
            './features/groups/leaderboard/group-leaderboard.component'
          ).then((m) => m.GroupLeaderboardComponent),
      },

      {
        path: `${RouteSegment.groupPrefix}/:${'groupId'}/${RouteSegment.notes}`,
        canActivate: [authGuard, emailVerifiedGuard],
        loadComponent: () =>
          import('./features/notes/list/notes-list-component').then(
            (m) => m.NotesListComponent,
          ),
      },
      {
        path: `${RouteSegment.groupPrefix}/:${'groupId'}/${RouteSegment.notes}/:${'noteId'}`,
        canActivate: [authGuard, emailVerifiedGuard],
        loadComponent: () =>
          import('./features/notes/editor/notes-editor-component').then(
            (m) => m.NotesEditorComponent,
          ),
      },
      {
        path: RouteSegment.profile,
        canActivate: [authGuard, emailVerifiedGuard],
        loadComponent: () =>
          import('./features/profile/profile-component').then(
            (m) => m.ProfileComponent,
          ),
      },
      {
        path: RouteSegment.mentions,
        canActivate: [authGuard, emailVerifiedGuard],
        loadComponent: () =>
          import('./features/mentions/mentions-component').then(
            (m) => m.MentionsComponent,
          ),
      },
      {
        path: `${RouteSegment.groupPrefix}/:${'groupId'}/${RouteSegment.search}`,
        canActivate: [authGuard, emailVerifiedGuard],
        loadComponent: () =>
          import('./groups/group-search.component').then(
            (m) => m.GroupSearchComponent,
          ),
      },
    ],
  },
];
