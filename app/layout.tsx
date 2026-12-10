import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CSIP · Симулятор карьеры — прототип 0.1',
  description:
    'Играбельный прототип игрового цикла CR-10: эпизод → эхо → дневник → Career Passport. Career Start, мир KULINARIA.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
