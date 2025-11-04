/** @type {import('tailwindcss').Config} */
const plugin = require("tailwindcss/plugin");
module.exports = {
  content: ['./src/**/*.{html,ts}', './libs/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        primary: '#B41034',
        primaryDark: '#7E0B24',
        primaryLight: '#d27085',
        blue: '#3131b5',
        blueRegal: '#E9ECEF',
        secondary: '#003158',
        secondaryLight: '#66839b',
        secondaryBlue: '#003158',
        white: '#FFFFFF',
        lightApricot: '#f1d7cc',
        peach: '#FF9478',
        coral: '#D84A52',
        sunriseOrange: '#FFB292',
        secondaryOrange: '#FEB292',
        grayExtraLight: '#f4f4f4',
        graySuperLight: '#fdf6f1',
        grayMiddleLight: '#969696',
        grayDark: '#646464',
        grayUltraDark: '#292929',
        lightBlue: '#F4F8FB',
        ultraLight: '#FFEFE7',
        grayLight: '#c8c8c8',
        green: '#a8d7c3',
        potPourri: '#f2e0db',
        regularBlack: '#0A0A0A',
        lightBlush: '#F9F4F2',
        whiteExtraLight: '#FAFAFA',
        primaryNavigation: '#C50728',
        secondaryNavigation: '#FEAC85',
        allBlack: '#000',
        skyBlue: '#0C86E81A',
        lightCoral: '#f08080',
        blushCoral: '#EB6970',
      },
      backgroundImage: {
        'btn-red-to-orange': 'linear-gradient(261deg, #feac85 0%, #c50728 30%)',
        'red-to-orange': 'linear-gradient(251deg, rgb(255, 175, 135) 0%, rgb(195, 0, 36) 100%)',
        'red-to-white': 'linear-gradient(180deg, #b41034 10%, #e35959 50%, #fff 100%)',
        'red-to-white-vertical': 'linear-gradient(180deg, #b41034 0%, #e66a69 50%, #fff 80%)',
        'pink-to-red': 'linear-gradient(261deg, #A10A05 0%, #E55059 100%)',
        'search-button': 'linear-gradient(53deg, #FFAF87 0%, #C30024 100%)',
        'white-to-yellow': 'linear-gradient(259deg, #FFAF87 0%, #FFEDE2 100%)',
        'search-icon': 'url(/theme/cms/images/search-icon.svg)',
        'sr-form-mobile': 'url(/theme/cms/images/form-background-mobile.webp)',
        'sr-form-laptop': 'url(/theme/cms/images/form-background-tablet-desktop.webp)',
        'service-form-laptop': 'url(/theme/cms/images/service-form-background.webp)',
        'payment-subscription-block':
          'linear-gradient(to bottom, #d53545 0%, #efb397 50%, white 50%, white 100%)',
      },
      width: {
        350: '21.875rem', // 350px
        '5.5-w/12': '48.666667%', // 48.666667%
        85: '20.5rem', //385px;
      },
      maxWidth: {
        '7xl': '80rem',
      },
      height: {
        0.25: '0.0625rem', //1px
        550: '34.375rem', // 550px
        mobileNavbar: '3.5rem',
        desktopNavbar: '5rem',
      },
      fontSize: {
        3.5: '0.9rem', //14px
        '1xl': '1.375rem', //22px
        '2.5xl': '1.75rem', // 28px
        '4.5xl': '2.625rem', //42px
        '4.75xl': '2.75rem', //44px
        '8.5xl': '6.75rem', //108px
      },
      screens: {
        smallMobile: '320px',
        mobile: '480px',
        tablet: '768px',
        laptop: '1024px',
        desktop: '1280px',
        largeDesktop: '1700px',
        wideScreen: '2560px',
        ultraWideScreen: '3440px',
      },
      zIndex: {
        2: '2',
        1000: '1000',
      },
      textColor: {
        defaultColor: '#003158',
      },
      boxShadow: {
        'box-shadow': '0px 2px 10px 10px rgba(34,34,34,0.05)',
      },
      flex: {
        0.25: '.25 .25 0%',
        0.5: '.5 .5 0%',
      },
    },
  },
  plugins: [
    plugin(function ({addUtilities}) {
      addUtilities({
        '.white-to-yellow-border': {
          borderImage: 'linear-gradient(259deg, #FFAF87 0%, #FFEDE2 100%)',
          borderImageSlice: '1',
          borderImageWidth: '0 0 1px 0',
        },
        '.text-main': {
          fontSize: '14px',
          lineHeight: '24px',
        },
        '.text-h1': {
          fontSize: '24px',
          lineHeight: '32px',
        },
        '.text-h2': {
          fontSize: '24px',
          lineHeight: '32px',
        },
        '@screen tablet': {
          '.text-main': {
            fontSize: '16px',
            lineHeight: '22px',
          },
          '.text-h1': {
            fontSize: '32px',
            lineHeight: '42px',
          },
          '.text-h2': {
            fontSize: '26px',
          },
        },
        '@screen laptop': {
          '.text-main': {
            fontSize: '23px',
            lineHeight: '38px',
          },
          '.text-h1': {
            fontSize: '46px',
            lineHeight: '56px',
          },
          '.text-h2': {
            fontSize: '40px',
            lineHeight: '46px',
          },
        },
        '@screen desktop': {
          '.text-main': {
            fontSize: '28px',
            lineHeight: '40px',
          },
          '.text-h1': {
            fontSize: '63px',
            lineHeight: '72px',
          },
          '.text-h2': {
            fontSize: '56px',
            lineHeight: '66px',
          },
        },
        '@screen largeDesktop': {
          '.text-h1': {
            fontSize: '71px',
            lineHeight: '86px',
          },
          '.text-h2': {
            fontSize: '63px',
            lineHeight: '76px',
          },
        },
      });
    }),

    // expose tailwind colors to be used in scss file
    plugin(function ({addBase, theme}) {
      addBase({
        ':root': Object.entries(theme('colors')).reduce((acc, [key, value]) => {
          if (typeof value === 'object') {
            Object.entries(value).forEach(([shade, colorValue]) => {
              acc[`--tw-color-${key}-${shade}`] = colorValue;
            });
          } else {
            acc[`--tw-color-${key}`] = value;
          }
          return acc;
        }, {}),
      });
    }),
  ],
};
