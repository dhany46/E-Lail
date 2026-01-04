import React from 'react';
import LoginMobile from './login/LoginMobile';
import LoginDesktop from './login/LoginDesktop';

const Login = () => {
    return (
        <>
            {/* Mobile View */}
            <div className="lg:hidden">
                <LoginMobile />
            </div>
            
            {/* Desktop View */}
            <div className="hidden lg:block">
                <LoginDesktop />
            </div>
        </>
    );
};

export default Login;
