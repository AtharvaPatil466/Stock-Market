import clsx from 'clsx';

const Card = ({ children, className, glass = false, ...props }) => {
    return (
        <div
            className={clsx(
                "rounded-xl border bg-card text-card-foreground shadow-sm",
                glass && "glass-card backdrop-blur-md bg-opacity-80 border-white/10",
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
};

export const CardHeader = ({ children, className, ...props }) => (
    <div className={clsx("flex flex-col space-y-1.5 p-6", className)} {...props}>
        {children}
    </div>
);

export const CardTitle = ({ children, className, ...props }) => (
    <h3 className={clsx("font-semibold leading-none tracking-tight", className)} {...props}>
        {children}
    </h3>
);

export const CardDescription = ({ children, className, ...props }) => (
    <p className={clsx("text-sm text-muted-foreground", className)} {...props}>
        {children}
    </p>
);

export const CardContent = ({ children, className, ...props }) => (
    <div className={clsx("p-6 pt-0", className)} {...props}>
        {children}
    </div>
);

export default Card;
