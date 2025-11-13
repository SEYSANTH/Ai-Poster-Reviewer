import React, { useState, useCallback, useEffect } from 'react';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';
import { User } from './types';

// Mock Authentication and DB services using localStorage to persist data
const mockAuth = {
  getCurrentUser: (): User | null => {
    const userJson = localStorage.getItem('currentUser');
    return userJson ? JSON.parse(userJson) : null;
  },
  login: (email: string, pass: string): User | null => {
    const usersJson = localStorage.getItem('usersDB') || '{}';
    const users = JSON.parse(usersJson);
    const user = Object.values(users).find((u: any) => u.email === email && u.passwordHash === `hashed_${pass}`);
    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        return user as User;
    }
    return null;
  },
  signup: (name: string, email: string, pass: string): User | null => {
     const usersJson = localStorage.getItem('usersDB') || '{}';
     const users = JSON.parse(usersJson);
     if (Object.values(users).some((u: any) => u.email === email)) {
        alert("User with this email already exists.");
        return null;
     }
     const newUser: User = { id: `user_${Date.now()}`, name, email };
     users[newUser.id] = { ...newUser, passwordHash: `hashed_${pass}` };
     localStorage.setItem('usersDB', JSON.stringify(users));
     localStorage.setItem('currentUser', JSON.stringify(newUser));
     return newUser;
  },
  logout: () => {
    localStorage.removeItem('currentUser');
  }
};


function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthLoaded, setIsAuthLoaded] = useState(false);

  useEffect(() => {
    const user = mockAuth.getCurrentUser();
    if(user) {
        setCurrentUser(user);
    }
    setIsAuthLoaded(true);
  }, []);

  const handleAuthSuccess = useCallback((user: User) => {
    setCurrentUser(user);
  }, []);

  const handleLogout = useCallback(() => {
    mockAuth.logout();
    setCurrentUser(null);
  }, []);

  if (!isAuthLoaded) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900"></div>;
  }

  return (
    <div className="min-h-screen text-gray-800 dark:text-gray-200">
      {currentUser ? (
        <Dashboard user={currentUser} onLogout={handleLogout} />
      ) : (
        <LoginPage onAuthSuccess={handleAuthSuccess} mockAuth={mockAuth} />
      )}
    </div>
  );
}

export default App;
