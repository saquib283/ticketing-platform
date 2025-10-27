interface LoadingSpinnerProps {
    size?: 'sm' | 'md' | 'lg';
    className?: string;
    color?: string;
}

export default function LoadingSpinner({
    size = 'md',
    className = '',
    color = 'border-indigo-500'
}: LoadingSpinnerProps) {
    const sizeClasses = {
        sm: 'h-5 w-5 border-2',
        md: 'h-8 w-8 border-4',
        lg: 'h-12 w-12 border-4',
    };

    return (
        <div

            className={`animate-spin rounded-full border-t-transparent ${color} ${sizeClasses[size]} ${className}`}
            role="status"
            aria-live="polite"
            aria-label="Loading..."
        >
            { }
            <span className="sr-only">Loading...</span>
        </div>
    );
}