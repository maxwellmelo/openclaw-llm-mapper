/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          deep: '#090b11',
          base: '#0d1117',
          card: '#161b22',
          hover: '#1c2333',
          border: '#21262d',
        },
        accent: {
          blue: '#58a6ff',
          green: '#3fb950',
          purple: '#bc8cff',
          orange: '#f78166',
          yellow: '#e3b341',
          pink: '#ff7b9c',
          cyan: '#39d0d8',
        },
        text: {
          primary: '#f0f6fc',
          secondary: '#8b949e',
          muted: '#484f58',
        }
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
      boxShadow: {
        'glow-blue': '0 0 20px rgba(88, 166, 255, 0.15)',
        'glow-purple': '0 0 20px rgba(188, 140, 255, 0.15)',
        'glow-green': '0 0 20px rgba(63, 185, 80, 0.15)',
        'glow-orange': '0 0 20px rgba(247, 129, 102, 0.15)',
        'card': '0 4px 24px rgba(0,0,0,0.4)',
        'card-hover': '0 8px 40px rgba(0,0,0,0.6)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        }
      }
    },
  },
  plugins: [],
}
