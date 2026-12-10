/**
 * Конфиг Next.js для прототипа career-sim.
 *
 * Обычная разработка (превью, dev-сервер):
 *   npm run dev
 *
 * Статическая сборка для GitHub Pages / любого статического хостинга:
 *   npm run build:static                         — в корень домена
 *   NEXT_PUBLIC_BASE_PATH=/имя-репозитория npm run build:static
 *                                                — для GitHub Pages вида
 *                                                  username.github.io/имя-репозитория
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
const isStatic = process.env.STATIC_EXPORT === '1';

const nextConfig = {
  images: { unoptimized: true },
  // Статический экспорт включается только переменной окружения,
  // чтобы не мешать обычному dev-серверу.
  ...(isStatic ? { output: 'export', basePath } : {}),
};

export default nextConfig;
