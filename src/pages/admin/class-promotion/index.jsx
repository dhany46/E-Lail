import React, { lazy, Suspense } from 'react';
import { MonitorSmartphone } from 'lucide-react';
import useIsMobile from '@/hooks/useIsMobile';
import PwaLoading from '@/components/ui/common/PwaLoading';

const ClassPromotionMobile = lazy(() => import('./ClassPromotionMobile'));

const ClassPromotion = () => {
    const isMobile = useIsMobile();

    return (
        <Suspense fallback={<PwaLoading />}>
            {isMobile ? (
                <ClassPromotionMobile />
            ) : (
                <div className="min-h-[60vh] flex items-center justify-center">
                    <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                        <div className="mx-auto mb-4 size-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                            <MonitorSmartphone size={28} />
                        </div>
                        <h1 className="text-xl font-black text-slate-800">Buka dari perangkat mobile</h1>
                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            Wizard kenaikan kelas dirancang untuk panel admin mobile. Gunakan layar di bawah 1024px untuk melanjutkan.
                        </p>
                    </div>
                </div>
            )}
        </Suspense>
    );
};

export default ClassPromotion;
