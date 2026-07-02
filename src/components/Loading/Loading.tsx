import React from 'react';

const Spinner: React.FC = () => {
    return (
        <div
            className="z-0 fixed h-screen w-screen top-0 right-0 bg-black bg-opacity-25"
        >
            <div className="w-full h-full flex justify-center items-center">
                <div className="w-12 h-12 border-4 border-t-black border-l-black border-r-gray-300 border-b-gray-300 rounded-full animate-spin"></div>
            </div>
        </div>
    );
};

export default Spinner;
