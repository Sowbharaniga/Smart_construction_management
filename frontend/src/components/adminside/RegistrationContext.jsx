// RegistrationContext.js
import React, { createContext, useState, useContext } from 'react';

const RegistrationContext = createContext();

export const useRegistrationContext = () => {
  const context = useContext(RegistrationContext);
  if (!context) {
    throw new Error('useRegistrationContext must be used within a RegistrationProvider');
  }
  return context;
};

export const RegistrationProvider = ({ children }) => {
  const [unviewedCount, setUnviewedCount] = useState(0);

  return (
    <RegistrationContext.Provider value={{ unviewedCount, setUnviewedCount }}>
      {children}
    </RegistrationContext.Provider>
  );
};