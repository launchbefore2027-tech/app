/** @type {import('tailwindcss').Config} */
export default {
	darkMode: ['class'],
	content: [
		'./pages/**/*.{ts,tsx}',
		'./components/**/*.{ts,tsx}',
		'./app/**/*.{ts,tsx}',
		'./src/**/*.{ts,tsx}',
	],
	theme: {
		extend: {
			fontFamily: {
				sans: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
				serif: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
				display: ['Fraunces', 'Georgia', 'Cambria', 'serif'],
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			colors: {
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				status: {
					pending: "hsl(var(--status-pending, 30 100% 50%))",              // Orange
					"pending-foreground": "hsl(var(--status-pending-foreground, 0 0% 100%))",

					completed: "hsl(var(--status-completed, 142 71% 45%))",          // Green
					"completed-foreground": "hsl(var(--status-completed-foreground, 0 0% 100%))",

					processing: "hsl(var(--status-processing, 217 91% 60%))",        // Blue
					"processing-foreground": "hsl(var(--status-processing-foreground, 0 0% 100%))",

					cancelled: "hsl(var(--status-cancelled, 0 84% 60%))",            // Red
					"cancelled-foreground": "hsl(var(--status-cancelled-foreground, 0 0% 100%))",

					failed: "hsl(var(--status-failed, 0 84% 60%))",                  // Red
					"failed-foreground": "hsl(var(--status-failed-foreground, 0 0% 100%))",
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				gold: {
					DEFAULT: 'hsl(var(--gold))',
					light: 'hsl(var(--gold-light))',
					dark: 'hsl(var(--gold-dark))'
				},
				silver: {
					DEFAULT: 'hsl(var(--silver))',
					light: 'hsl(var(--silver-light))',
					dark: 'hsl(var(--silver-dark))'
				},
				vault: 'hsl(var(--vault))',
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				chart: {
					'1': 'hsl(var(--chart-1))',
					'2': 'hsl(var(--chart-2))',
					'3': 'hsl(var(--chart-3))',
					'4': 'hsl(var(--chart-4))',
					'5': 'hsl(var(--chart-5))'
				}
			},
			keyframes: {
				'accordion-down': {
					from: {
						height: '0'
					},
					to: {
						height: 'var(--radix-accordion-content-height)'
					}
				},
				'accordion-up': {
					from: {
						height: 'var(--radix-accordion-content-height)'
					},
					to: {
						height: '0'
					}
				},
				"caret-blink": {
					"0%,70%,100%": { opacity: "1" },
					"20%,50%": { opacity: "0" },
				},
				"shimmer": {
					"0%": { transform: "translateX(-100%)" },
					"100%": { transform: "translateX(100%)" },
				},
				"glow": {
					"0%, 100%": { opacity: "1" },
					"50%": { opacity: "0.6" },
				},
				"float": {
					"0%, 100%": { transform: "translateY(0px)" },
					"50%": { transform: "translateY(-4px)" },
				},
				marquee: {
					from: { transform: 'translateX(0)' },
					to: { transform: 'translateX(calc(-100% - var(--gap)))' }
				},
				'marquee-vertical': {
					from: { transform: 'translateY(0)' },
					to: { transform: 'translateY(calc(-100% - var(--gap)))' }
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				marquee: 'marquee var(--duration) infinite linear',
				'marquee-vertical': 'marquee-vertical var(--duration) linear infinite',
				"shimmer": "shimmer 2s ease-in-out infinite",
				"caret-blink": "caret-blink 1.25s ease-out infinite",
				"glow": "glow 1s ease-in-out infinite",
				"float": "float 2s ease-in-out infinite",
				"glow-effect": "glow 1.5s infinite ease-in -out",
			},
			backgroundImage: {
				"gradient-gold": "var(--gradient-gold)",
				"gradient-silver": "var(--gradient-silver)",
				"gradient-premium": "var(--gradient-premium)",
			},
			boxShadow: {
				"gold": "var(--shadow-gold)",
				"silver": "var(--shadow-silver)",
				"card": "var(--shadow-card)",
			},
		}
	},
	plugins: [require('tailwindcss-animate')],
};
