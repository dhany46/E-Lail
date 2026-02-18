import React from 'react';

class GlobalErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("Uncaught error:", error, errorInfo);
    }

    handleReset = () => {
        // Hard reset: Clear all caches and reload
        if ('caches' in window) {
            caches.keys().then((names) => {
                names.forEach((name) => {
                    caches.delete(name);
                });
                window.location.reload();
            });
        } else {
            window.location.reload();
        }
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex h-[100svh] w-full flex-col items-center justify-center bg-slate-50 dark:bg-slate-900 p-4 font-sans">
                    <div className="max-w-md text-center bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700">
                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
                            <svg
                                className="h-8 w-8 text-red-600 dark:text-red-400"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                                />
                            </svg>
                        </div>

                        <h1 className="mb-2 text-2xl font-bold text-slate-900 dark:text-white">
                            Terjadi Kesalahan
                        </h1>

                        <p className="mb-6 text-slate-600 dark:text-slate-400">
                            Aplikasi mengalami masalah tak terduga (kemungkinan karena update gagal).
                            Silakan muat ulang untuk memperbaiki.
                        </p>

                        <button
                            onClick={this.handleReset}
                            className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        >
                            Muat Ulang & Perbaiki
                        </button>

                        <p className="mt-4 text-xs text-slate-400 dark:text-slate-500 font-mono">
                            Error Code: {this.state.error?.message || 'Unknown'}
                        </p>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default GlobalErrorBoundary;
