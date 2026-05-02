import { useState } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import ProjectsPage from './pages/ProjectsPage';
import TasksPage from './pages/TasksPage';
import TeamPage from './pages/TeamPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import Sidebar from './components/Sidebar';
import { DB } from './data/mockData';

export default function App() {
  const [currentUser, setCurrentUser] = useLocalStorage('teamflow_user', null);
  const [allUsers, setAllUsers] = useLocalStorage('teamflow_users', DB.users);
  const [projects, setProjects] = useLocalStorage('teamflow_projects', DB.projects);
  const [tasks, setTasks] = useLocalStorage('teamflow_tasks', DB.tasks);
  const [page, setPage] = useState('dashboard');

  const handleLogin = (user, users) => {
    setCurrentUser(user);
    setAllUsers(users);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setPage('dashboard');
  };

  const addProject = p => setProjects(ps => [...ps, p]);

  const deleteProject = id => {
    setProjects(ps => ps.filter(p => p.id !== id));
    setTasks(ts => ts.filter(t => t.projectId !== id));
  };

  const addTask = t => setTasks(ts => [...ts, t]);

  const updateTask = t => setTasks(ts => ts.map(x => (x.id === t.id ? t : x)));

  const deleteTask = id => setTasks(ts => ts.filter(t => t.id !== id));

  if (!currentUser) return <AuthPage onLogin={handleLogin} />;

  const userProjects =
    currentUser.role === 'Admin'
      ? projects
      : projects.filter(p => p.members.includes(currentUser.id));

  const renderPage = () => {
    if (page.startsWith('project-')) {
      const pid = Number(page.split('-')[1]);
      return (
        <ProjectDetailPage
          projectId={pid}
          projects={userProjects}
          tasks={tasks}
          users={allUsers}
          user={currentUser}
          onAddTask={addTask}
          onUpdateTask={updateTask}
          onDeleteTask={deleteTask}
        />
      );
    }

    switch (page) {
      case 'dashboard':
        return (
          <Dashboard
            user={currentUser}
            tasks={tasks}
            projects={userProjects}
            users={allUsers}
          />
        );
      case 'projects':
        return (
          <ProjectsPage
            user={currentUser}
            projects={userProjects}
            tasks={tasks}
            users={allUsers}
            onAddProject={addProject}
            onDeleteProject={deleteProject}
          />
        );
      case 'tasks':
        return (
          <TasksPage
            user={currentUser}
            tasks={tasks}
            projects={userProjects}
            users={allUsers}
            onAddTask={addTask}
            onUpdateTask={updateTask}
            onDeleteTask={deleteTask}
          />
        );
      case 'team':
        return currentUser.role === 'Admin' ? (
          <TeamPage
            user={currentUser}
            users={allUsers}
            tasks={tasks}
            projects={projects}
          />
        ) : (
          <div style={{ color: '#ef4444' }}>Access denied.</div>
        );
      default:
        return null;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0a0a0f' }}>
      <Sidebar
        user={currentUser}
        page={page}
        setPage={setPage}
        projects={userProjects}
        onLogout={handleLogout}
      />
      <main
        style={{
          marginLeft: 240,
          flex: 1,
          padding: '40px 48px',
          minHeight: '100vh',
        }}
      >
        {renderPage()}
      </main>
    </div>
  );
}
