import React from 'react';

interface ContentLayoutProps {
    title: string;
    children: React.ReactNode;
}

const LegalDocumentsContentLayout: React.FC<ContentLayoutProps> = ({ title, children }) => {
    return (
        <div className="flex justify-center text-black">
            <div className="bg-white p-8 w-full lg:w-2/3">
                <h1 className="text-2xl font-semibold mb-6 text-center">{title}</h1>
                {children}
            </div>
        </div>
    );
};

export default LegalDocumentsContentLayout;
