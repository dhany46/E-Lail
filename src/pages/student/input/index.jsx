import React from 'react';
import useIsMobile from '@/hooks/useIsMobile';
import InputMobile from './InputMobile';
import InputDesktop from './InputDesktop';

const Input = () => {
    const isMobile = useIsMobile();
    return isMobile ? <InputMobile /> : <InputDesktop />;
};

export default Input;
