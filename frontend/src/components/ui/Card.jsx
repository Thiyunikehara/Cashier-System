import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

export const Card = ({ className, children, ...props }) => {
    return (
        <div
            className={cn("bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden", className)}
            {...props}
        >
            {children}
        </div>
    );
};

export const CardHeader = ({ className, children, ...props }) => (
    <div className={cn("px-6 py-4 border-b border-gray-100", className)} {...props}>
        {children}
    </div>
);

export const CardTitle = ({ className, children, ...props }) => (
    <h3 className={cn("text-lg font-semibold text-gray-800 leading-none tracking-tight", className)} {...props}>
        {children}
    </h3>
);

export const CardContent = ({ className, children, ...props }) => (
    <div className={cn("p-6", className)} {...props}>
        {children}
    </div>
);
