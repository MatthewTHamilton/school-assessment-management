import { Routes } from '@angular/router';
import { AppShell } from './core/app-shell';
import { authGuard } from './core/auth.guard';
import { homeGuard } from './core/home.guard';
import { permissionGuard } from './core/permission.guard';
import { Permissions } from './models/auth';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login').then((m) => m.Login),
  },
  {
    path: '',
    component: AppShell,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        canActivate: [homeGuard],
        loadComponent: () => import('./core/home-redirect').then((m) => m.HomeRedirect),
      },
      {
        path: 'classes',
        canActivate: [permissionGuard(Permissions.classesView)],
        loadComponent: () => import('./features/classes/class-list').then((m) => m.ClassList),
      },
      {
        path: 'classes/new',
        canActivate: [permissionGuard(Permissions.classesEdit)],
        loadComponent: () => import('./features/classes/class-form').then((m) => m.ClassForm),
      },
      {
        path: 'classes/:id/edit',
        canActivate: [permissionGuard(Permissions.classesEdit)],
        loadComponent: () => import('./features/classes/class-form').then((m) => m.ClassForm),
      },
      {
        path: 'classes/:id',
        canActivate: [permissionGuard(Permissions.classesView)],
        loadComponent: () => import('./features/classes/class-detail').then((m) => m.ClassDetail),
      },
      {
        path: 'learners',
        canActivate: [permissionGuard(Permissions.learnersView)],
        loadComponent: () => import('./features/learners/learner-list').then((m) => m.LearnerList),
      },
      {
        path: 'learners/new',
        canActivate: [permissionGuard(Permissions.learnersEdit)],
        loadComponent: () => import('./features/learners/learner-form').then((m) => m.LearnerForm),
      },
      {
        path: 'learners/:id/edit',
        canActivate: [permissionGuard(Permissions.learnersEdit)],
        loadComponent: () => import('./features/learners/learner-form').then((m) => m.LearnerForm),
      },
      {
        path: 'learners/:id',
        canActivate: [permissionGuard(Permissions.learnersView)],
        loadComponent: () => import('./features/learners/learner-detail').then((m) => m.LearnerDetail),
      },
      {
        path: 'assessments',
        canActivate: [permissionGuard(Permissions.assessmentsView)],
        loadComponent: () => import('./features/assessments/assessment-list').then((m) => m.AssessmentList),
      },
      {
        path: 'assessments/new',
        canActivate: [permissionGuard(Permissions.assessmentsEdit)],
        loadComponent: () => import('./features/assessments/assessment-form').then((m) => m.AssessmentForm),
      },
      {
        path: 'assessments/:id/edit',
        canActivate: [permissionGuard(Permissions.assessmentsEdit)],
        loadComponent: () => import('./features/assessments/assessment-form').then((m) => m.AssessmentForm),
      },
      {
        path: 'assessments/:id',
        canActivate: [permissionGuard(Permissions.assessmentsView)],
        loadComponent: () => import('./features/assessments/assessment-detail').then((m) => m.AssessmentDetail),
      },
      {
        path: 'my-assignments',
        canActivate: [permissionGuard(Permissions.assignmentsView)],
        loadComponent: () => import('./features/students/my-assignments').then((m) => m.MyAssignments),
      },
      {
        path: 'assignments/:assignmentId/marks',
        canActivate: [permissionGuard(Permissions.marksView)],
        loadComponent: () => import('./features/marks/mark-sheet').then((m) => m.MarkSheet),
      },
      {
        path: 'assignments/:assignmentId/assessment',
        canActivate: [permissionGuard(Permissions.assignmentsView)],
        loadComponent: () =>
          import('./features/students/assignment-assessment').then((m) => m.AssignmentAssessment),
      },
      {
        path: 'users',
        canActivate: [permissionGuard(Permissions.usersView)],
        loadComponent: () => import('./features/admin/user-list').then((m) => m.UserList),
      },
    ],
  },
];