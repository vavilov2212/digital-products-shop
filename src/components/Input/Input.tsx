import React from 'react';

interface InputProps {
    type?: string;
    value: string;
    placeholder?: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    error?: string;
}

const Input: React.FC<InputProps> = ({type = 'text', value, placeholder = '', onChange, error}) => {
    return (
        <div className="w-full flex flex-col gap-1">
            <input
                type={type}
                value={value}
                placeholder={placeholder}
                onChange={onChange}
                className={`
                    block
                    w-full
                    px-4
                    py-2
                    text-gray-700
                    bg-white
                    border
                    rounded-md
                    transition
                    duration-300
                    ease-in-out
                    focus:outline-none
                    focus:ring-2
                    ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-300 focus:border-primary focus:ring-primary'}
                    hover:border-primary
                `}
            />
            {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
        </div>
    );
};

export default Input;
