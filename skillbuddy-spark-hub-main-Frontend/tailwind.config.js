/**
 * TAILWIND CSS CONFIGURATION - tailwind.config.js
 * 
 * This file configures Tailwind CSS for the SkillBuddy project. It defines:
 * - Which files Tailwind should scan for classes
 * - Custom colors that match our design system
 * - Extended theme properties (gradients, shadows, animations)
 * - Responsive breakpoints and container settings
 * 
 * IMPORTANT: This config connects our CSS variables from index.css to Tailwind classes
 * so we can use classes like 'bg-primary' and 'text-muted-foreground' in our components.
 */

// Export the configuration as a JavaScript object (converted from TypeScript)
export default {
  
  /**
   * DARK MODE CONFIGURATION
   * 
   * darkMode: ["class"] means dark mode is triggered by adding a 'dark' class to the HTML element.
   * This allows us to toggle between light and dark themes programmatically.
   */
  darkMode: ["class"],
  
  /**
   * CONTENT PATHS
   * 
   * These paths tell Tailwind which files to scan for CSS classes.
   * Tailwind will look at these files and include only the CSS for classes that are actually used.
   * This keeps the final CSS bundle small and fast.
   */
  content: [
    "./pages/**/*.{ts,tsx}",       // Scan all TypeScript/JSX files in pages directory
    "./components/**/*.{ts,tsx}",  // Scan all TypeScript/JSX files in components directory  
    "./app/**/*.{ts,tsx}",         // Scan all TypeScript/JSX files in app directory
    "./src/**/*.{ts,tsx}"          // Scan all TypeScript/JSX files in src directory
  ],
  
  /**
   * PREFIX
   * 
   * Empty prefix means Tailwind classes are used as-is (like 'bg-blue-500').
   * If we set a prefix like 'tw-', all classes would need it (like 'tw-bg-blue-500').
   */
  prefix: "",
  
  /**
   * THEME CONFIGURATION
   * 
   * This section defines the design system for our app.
   * It extends Tailwind's default theme with our custom colors, spacing, etc.
   */
  theme: {
    
    /**
     * CONTAINER SETTINGS
     * 
     * Configures the .container class that centers content and adds responsive padding.
     */
    container: {
      center: true,           // Center the container horizontally
      padding: "2rem",        // Add 2rem padding on all sides
      screens: {
        "2xl": "1400px",      // On extra large screens, max width is 1400px
      },
    },
    
    /**
     * EXTENDED THEME PROPERTIES
     * 
     * This adds to Tailwind's default theme without removing anything.
     * We're adding our custom design system colors and utilities.
     */
    extend: {
      
      /**
       * CUSTOM COLORS
       * 
       * These connect our CSS variables from index.css to Tailwind color classes.
       * Example: 'bg-primary' will use the --primary CSS variable value.
       */
      colors: {
        // Basic interface colors
        border: "hsl(var(--border))",              // Used for: border-border class
        input: "hsl(var(--input))",                // Used for: border-input class  
        ring: "hsl(var(--ring))",                  // Used for: ring-ring class (focus outlines)
        background: "hsl(var(--background))",      // Used for: bg-background class
        foreground: "hsl(var(--foreground))",      // Used for: text-foreground class
        
        // Primary color system (main brand blue)
        primary: {
          DEFAULT: "hsl(var(--primary))",          // bg-primary, text-primary
          foreground: "hsl(var(--primary-foreground))", // text-primary-foreground  
          hover: "hsl(var(--primary-hover))",      // hover:bg-primary-hover
        },
        
        // Secondary color system (teal green)
        secondary: {
          DEFAULT: "hsl(var(--secondary))",        // bg-secondary, text-secondary
          foreground: "hsl(var(--secondary-foreground))", // text-secondary-foreground
          hover: "hsl(var(--secondary-hover))",    // hover:bg-secondary-hover  
        },
        
        // Destructive colors (red for errors/warnings)
        destructive: {
          DEFAULT: "hsl(var(--destructive))",      // bg-destructive, text-destructive
          foreground: "hsl(var(--destructive-foreground))", // text-destructive-foreground
        },
        
        // Muted colors (subtle grays)
        muted: {
          DEFAULT: "hsl(var(--muted))",            // bg-muted
          foreground: "hsl(var(--muted-foreground))", // text-muted-foreground
        },
        
        // Accent colors (highlighting elements)  
        accent: {
          DEFAULT: "hsl(var(--accent))",           // bg-accent
          foreground: "hsl(var(--accent-foreground))", // text-accent-foreground
        },
        
        // Popover colors (tooltips, dropdowns)
        popover: {
          DEFAULT: "hsl(var(--popover))",          // bg-popover
          foreground: "hsl(var(--popover-foreground))", // text-popover-foreground
        },
        
        // Card colors (elevated surfaces)
        card: {
          DEFAULT: "hsl(var(--card))",             // bg-card
          foreground: "hsl(var(--card-foreground))", // text-card-foreground
        },
        
        // Sidebar-specific colors
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))", // bg-sidebar
          foreground: "hsl(var(--sidebar-foreground))", // text-sidebar-foreground
          primary: "hsl(var(--sidebar-primary))",   // bg-sidebar-primary
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))", // text-sidebar-primary-foreground
          accent: "hsl(var(--sidebar-accent))",     // bg-sidebar-accent
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))", // text-sidebar-accent-foreground
          border: "hsl(var(--sidebar-border))",     // border-sidebar-border
          ring: "hsl(var(--sidebar-ring))",         // ring-sidebar-ring
        },
      },
      
      /**
       * BORDER RADIUS VALUES
       * 
       * Custom rounded corner sizes that maintain consistency across the app.
       */
      borderRadius: {
        lg: "var(--radius)",           // rounded-lg class
        md: "calc(var(--radius) - 2px)", // rounded-md class (slightly smaller)
        sm: "calc(var(--radius) - 4px)", // rounded-sm class (smallest)
        xl: "calc(var(--radius) + 4px)", // rounded-xl class (larger for cards)
        "2xl": "calc(var(--radius) + 8px)", // rounded-2xl class (largest)
      },

      /**
       * SPACING VALUES
       * 
       * Enhanced spacing system for better visual hierarchy
       */
      spacing: {
        '18': '4.5rem',    // 72px
        '88': '22rem',     // 352px
        '128': '32rem',    // 512px
      },

      /**
       * FONT SIZE VALUES
       * 
       * Professional typography scale
       */
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '1' }],
        '6xl': ['3.75rem', { lineHeight: '1' }],
      },

      /**
       * FONT WEIGHT VALUES
       * 
       * Professional font weight scale
       */
      fontWeight: {
        'thin': '100',
        'extralight': '200',
        'light': '300',
        'normal': '400',
        'medium': '500',
        'semibold': '600',
        'bold': '700',
        'extrabold': '800',
        'black': '900',
      },
      
      /**
       * BACKGROUND IMAGE GRADIENTS
       * 
       * Custom gradient backgrounds using our design system colors.
       */
      backgroundImage: {
        'gradient-primary': 'var(--gradient-primary)', // bg-gradient-primary class (blue to green)
        'gradient-subtle': 'var(--gradient-subtle)',   // bg-gradient-subtle class (subtle fade)
      },
      
      /**
       * BOX SHADOW VALUES
       * 
       * Custom shadow effects for depth and elevation.
       */
      boxShadow: {
        'soft': 'var(--shadow-soft)',   // shadow-soft class (soft blue glow)
        'card': 'var(--shadow-card)',   // shadow-card class (subtle card elevation)
      },
      
      /**
       * TRANSITION TIMING FUNCTIONS
       * 
       * Custom easing curves for smooth animations.
       */
      transitionTimingFunction: {
        'smooth': 'var(--transition-smooth)', // ease-smooth class
      },
      
      /**
       * KEYFRAMES FOR ANIMATIONS
       * 
       * These define the steps for CSS animations used throughout the app.
       */
      keyframes: {
        // Accordion expand animation (used in expandable menus)
        "accordion-down": {
          from: { height: "0" },                                    // Start: collapsed
          to: { height: "var(--radix-accordion-content-height)" }, // End: full height
        },
        
        // Accordion collapse animation  
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" }, // Start: full height
          to: { height: "0" },                                       // End: collapsed
        },
        
        // Fade in animation (used when messages appear)
        "fade-in": {
          from: {
            opacity: "0",               // Start: invisible
            transform: "translateY(10px)", // Start: shifted down 10px
          },
          to: {
            opacity: "1",               // End: fully visible  
            transform: "translateY(0)", // End: in original position
          },
        },
      },
      
      /**
       * ANIMATION CLASSES
       * 
       * These combine keyframes with timing to create reusable animation classes.
       */
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out", // animate-accordion-down class
        "accordion-up": "accordion-up 0.2s ease-out",     // animate-accordion-up class  
        "fade-in": "fade-in 0.3s ease-out",               // animate-fade-in class
      },
    },
  },
  
  /**
   * PLUGINS
   * 
   * Additional Tailwind plugins that extend functionality.
   * tailwindcss-animate: Adds smooth animation utilities and transitions.
   */
  plugins: [require("tailwindcss-animate")],
  
// satisfies Config ensures type safety (from original TypeScript version)
};
