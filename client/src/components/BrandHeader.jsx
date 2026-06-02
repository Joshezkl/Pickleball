import { SESSION } from '../config/session';

const SIZES = {
  sm: { wrap: 'px-3 py-1.5 rounded-xl', img: 'h-12 max-w-[130px]' },
  md: { wrap: 'px-5 py-3 rounded-2xl', img: 'h-20 sm:h-24 max-w-[260px]' },
  lg: { wrap: 'px-6 sm:px-8 py-4 sm:py-5 rounded-2xl', img: 'h-28 sm:h-32 max-w-[340px]' },
};

export function BrandLogo({ size = 'md', className = '' }) {
  const s = SIZES[size] || SIZES.md;
  return (
    <img
      src="/logop.png"
      alt={`${SESSION.brandName} ${SESSION.brandTagline}`}
      className={`${s.img} w-auto object-contain ${className}`}
      decoding="async"
    />
  );
}

export default function BrandHeader({ compact = false, size }) {
  if (compact) {
    return (
      <div className="flex items-center">
        <BrandLogo size={size || 'sm'} />
      </div>
    );
  }

  return (
    <header className="flex justify-center mb-5 lg:mb-6 pt-1">
      <BrandLogo size={size || 'md'} />
    </header>
  );
}
