interface ElabLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Displays the authentic eLab "LAB SERVICE AT HOME" brand logo with transparent
 * background extracted cleanly from the uploaded eLab brand artwork.
 */
export function ElabLogo({ size = 'md', className = '' }: ElabLogoProps) {
  const dimensions =
    size === 'sm'
      ? 'w-[68px] h-[50px]'
      : size === 'lg'
        ? 'w-[164px] h-[120px]'
        : 'w-[100px] h-[74px] sm:w-[110px] sm:h-[81px]';

  return (
    <img
      src={`${import.meta.env.BASE_URL}assets/elab-logo.png`}
      alt="eLab — Lab Service at Home"
      referrerPolicy="no-referrer"
      className={`block shrink-0 object-contain select-none pointer-events-none ${dimensions} ${className}`}
    />
  );
}
