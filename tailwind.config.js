/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ["./*.html", "./**/*.js"], // اسکن فایل‌های HTML و JS
    theme: {
        extend: {
            fontFamily: {
                yekan: ['Yekan', 'sans-serif'], // کلاس font-yekan تعریف شد
            },
        },
    },
    plugins: [],
}
