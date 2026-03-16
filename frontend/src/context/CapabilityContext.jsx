import React, { createContext, useContext, useMemo } from 'react';
import { useAuth } from './AuthContext';

const CapabilityContext = createContext(null);

export const useCapability = () => {
    const context = useContext(CapabilityContext);
    if (!context) {
        throw new Error('useCapability must be used within a CapabilityProvider');
    }
    return context;
};

export const CapabilityProvider = ({ children }) => {
    const { user } = useAuth();

    const capabilities = useMemo(() => {
        let caps = new Set();
        if (!user) return caps;

        if (Array.isArray(user.capabilities)) {
            user.capabilities.forEach(c => caps.add(c));
        }

        return caps;
    }, [user]);

    const hasCapability = (capValue) => {
        return capabilities.has(capValue);
    };

    const hasAnyCapability = (capValues) => {
        if (!Array.isArray(capValues)) return false;
        return capValues.some(cap => capabilities.has(cap));
    };

    const value = {
        capabilities: Array.from(capabilities),
        hasCapability,
        hasAnyCapability
    };

    return <CapabilityContext.Provider value={value}>{children}</CapabilityContext.Provider>;
};
