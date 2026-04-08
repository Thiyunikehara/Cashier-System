/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: '#e51b23', // Red from logo
                secondary: '#0b3d91', // Blue from logo
                background: '#ffffff', // white
            }
        },
    },
    plugins: [],
}
