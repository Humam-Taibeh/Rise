/**
 * Brand mark and wordmark in the dashboard header.
 */

import BrandMark from '../../components/BrandMark.jsx';

const HeaderLogo = ({ size = 'text-5xl', markSize = 44 }) => (
  <div className="justify-self-start flex items-center gap-3">
    <BrandMark
      size={markSize}
      className="drop-shadow-[0_0_12px_rgb(var(--accent-main)/0.45)]"
      title=""
    />
    <h1
      className={`${size} font-bold tracking-tight text-slate-900 dark:text-white`}
    >
      Rise
    </h1>
  </div>
);

export default HeaderLogo;
