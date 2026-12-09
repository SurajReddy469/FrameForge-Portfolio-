import React, { createContext, useContext, useState } from 'react';

const CompareContext = createContext(null);

export const CompareProvider = ({ children }) => {
  const [compareList, setCompareList] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const toggleCompare = (property) => {
    const exists = compareList.some((p) => p._id === property._id);
    if (exists) {
      setCompareList((prev) => prev.filter((p) => p._id !== property._id));
      return { action: 'removed' };
    }
    if (compareList.length >= 3) {
      return { action: 'limit' };
    }
    setCompareList((prev) => [...prev, property]);
    return { action: 'added' };
  };

  const removeCompare = (propertyId) => {
    setCompareList((prev) => prev.filter((p) => p._id !== propertyId));
  };

  const clearCompare = () => {
    setCompareList([]);
    setIsModalOpen(false);
  };

  const value = {
    compareList,
    toggleCompare,
    removeCompare,
    clearCompare,
    isModalOpen,
    setIsModalOpen,
    isComparing: (id) => compareList.some((p) => p._id === id)
  };

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCompare = () => {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used within a CompareProvider');
  return ctx;
};
