import { createContext } from 'react';

// Holds { user, loading, login, register, logout, setUser }.
// Kept in its own file so AuthProvider.jsx only exports a component
// (needed for Vite's fast refresh). Read it with useAuth().
export const AuthContext = createContext(null);
