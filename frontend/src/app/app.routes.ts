import { Routes } from '@angular/router';
import { AppShell } from './core/app-shell';

export const routes: Routes = [
  {
    path: '',
    component: AppShell,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'classes' },
      { path: 'classes', loadComponent: () => import('./features/classes/class-list').then((m) => m.ClassList) },
      { path: 'classes/new', loadComponent: () => import('./features/classes/class-form').then((m) => m.ClassForm) },
      {
        path: 'classes/:id/edit',
        loadComponent: () => import('./features/classes/class-form').then((m) => m.ClassForm),
      },
      {
        path: 'classes/:id',
        loadComponent: () => import('./features/classes/class-detail').then((m) => m.ClassDetail),
      },
      { path: 'learners', loadComponent: () => import('./features/learners/learner-list').then((m) => m.LearnerList) },
      {
        path: 'learners/new',
        loadComponent: () => import('./features/learners/learner-form').then((m) => m.LearnerForm),
      },
      {
        path: 'learners/:id/edit',
        loadComponent: () => import('./features/learners/learner-form').then((m) => m.LearnerForm),
      },
      {
        path: 'learners/:id',
        loadComponent: () => import('./features/learners/learner-detail').then((m) => m.LearnerDetail),
      },
      {
        path: 'assessments',
        loadComponent: () => import('./features/assessments/assessment-list').then((m) => m.AssessmentList),
      },
      {
        path: 'assessments/new',
        loadComponent: () => import('./features/assessments/assessment-form').then((m) => m.AssessmentForm),
      },
      {
        path: 'assessments/:id/edit',
        loadComponent: () => import('./features/assessments/assessment-form').then((m) => m.AssessmentForm),
      },
      {
        path: 'assessments/:id',
        loadComponent: () => import('./features/assessments/assessment-detail').then((m) => m.AssessmentDetail),
      },
      {
        path: 'assignments/:assignmentId/marks',
        loadComponent: () => import('./features/marks/mark-sheet').then((m) => m.MarkSheet),
      },
    ],
  },
];