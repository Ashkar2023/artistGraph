interface CardProps {
    image: string;
    title: string;
    description?: string;
    hoverEffect?: 'zoom' | 'overlay' | 'none';
    onClick?: () => void;
    className?: string;
    size: "sm" | "lg"
}

const hoverStyles = {
    zoom: 'group-hover:scale-110',
    overlay: 'group-hover:bg-black/60',
    none: ''
};

const sizeClassName: Record<CardProps["size"], string> = {
    sm: "max-h-[350px]",
    lg: "max-h-[500px]"
}

export const Card = ({
    image,
    title,
    description,
    hoverEffect = 'overlay',
    onClick,
    className = '',
    size = "sm",
}: CardProps) => {


    return (
        <div
            onClick={onClick}
            className={`group relative overflow-hidden cursor-pointer ${className} ${sizeClassName[size]}`}
        >
            {/* Image */}
            <div className="relative">
                <div className={`absolute inset-0 bg-black/40 transition-colors duration-500 z-10 
                    ${hoverStyles[hoverEffect]}`}
                />
                <img
                    src={image}
                    alt={title}
                    className={`w-full h-full object-cover transition-transform duration-700
                        ${hoverEffect === 'zoom' ? 'group-hover:scale-110' : ''}`}
                />
            </div>

            {/* Content */}
            <div className="absolute inset-0 z-20 p-8 flex flex-col justify-end">
                <h3 className="text-2xl font-light text-white mb-2">
                    {title}
                </h3>
                {description && (
                    <p className={`text-white/90 transition-transform duration-500 
                        ${hoverEffect === 'overlay' ? 'translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100' : ''}`}>
                        {description}
                    </p>
                )}
            </div>
        </div>
    );
};
