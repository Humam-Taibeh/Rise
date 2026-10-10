/**
 * Header sizing per "Interface Scale" setting.
 */

const UI_SIZES = {
  small: {
    logo: 'text-2xl',
    mark: 32,
    greeting: 'text-lg',
    container: 'pt-4 pb-4 px-8',
  },
  medium: {
    logo: 'text-4xl',
    mark: 44,
    greeting: 'text-2xl',
    container: 'pt-4 pb-8 px-8',
  },
  large: {
    logo: 'text-5xl',
    mark: 56,
    greeting: 'text-4xl',
    container: 'pt-6 pb-12 px-12',
  },
};

export const getUISizes = (scale) => UI_SIZES[scale] || UI_SIZES.medium;
