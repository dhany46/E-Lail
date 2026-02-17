import React from 'react';
import PullToRefresh from './PullToRefresh';
import { useRefresh } from '../../context/ui/RefreshContext';

const GlobalPullToRefresh = ({ children, disabled = false }) => {
    const { triggerRefresh } = useRefresh();

    return (
        <PullToRefresh onRefresh={triggerRefresh} disabled={disabled}>
            {children}
        </PullToRefresh>
    );
};

export default GlobalPullToRefresh;
