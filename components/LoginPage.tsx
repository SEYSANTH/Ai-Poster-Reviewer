import React, { useState } from 'react';
import { User } from '../types';

interface LoginPageProps {
  onAuthSuccess: (user: User) => void;
  mockAuth: {
     login: (email: string, pass: string) => User | null;
     signup: (name: string, email: string, pass: string) => User | null;
  }
}

const LoginPage: React.FC<LoginPageProps> = ({ onAuthSuccess, mockAuth }) => {
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    
    let user: User | null = null;
    
    if (isSigningUp) {
        const name = formData.get('name') as string;
        if (!name) {
            setError('Please enter your full name.');
            return;
        }
        user = mockAuth.signup(name, email, password);
        if (!user) setError("Signup failed. An account with this email might already exist.");
    } else {
        user = mockAuth.login(email, password);
        if (!user) setError("Login failed. Please check your email and password.");
    }

    if (user) {
        onAuthSuccess(user);
    }
  };


  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-2xl shadow-lg dark:bg-gray-800">
        <div className="text-center">
            <svg className="w-16 h-16 mx-auto text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
          <h1 className="mt-4 text-3xl font-extrabold text-gray-900 dark:text-white">AI Poster Reviewer</h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{isSigningUp ? 'Create an account to get started' : 'Sign in to your account'}</p>
        </div>
        <form className="mt-6 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            {isSigningUp && (
              <div>
                <label htmlFor="name" className="sr-only">Full Name</label>
                <input id="name" name="name" type="text" required
                  className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                  placeholder="Full Name" />
              </div>
            )}
            <div>
              <label htmlFor="email-address" className="sr-only">Email address</label>
              <input id="email-address" name="email" type="email" autoComplete="email" required
                className={`appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 ${isSigningUp ? '' : 'rounded-t-md'} focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white`}
                placeholder="email@example.com" />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">Password</label>
              <input id="password" name="password" type="password" autoComplete="current-password" required
                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                placeholder="Password" />
            </div>
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div>
            <button type="submit"
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-300">
              {isSigningUp ? 'Sign up' : 'Sign in'}
            </button>
          </div>
        </form>
         <p className="text-center text-sm text-gray-500 dark:text-gray-400">
            {isSigningUp ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button onClick={() => { setIsSigningUp(!isSigningUp); setError(''); }} className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
              {isSigningUp ? 'Sign in' : 'Sign up'}
            </button>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
