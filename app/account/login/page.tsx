import type { Metadata } from 'next';
import { DemoFormPage } from '@/components/shop/demo-form-page';

export const metadata: Metadata = {
  title: 'Sign in',
};

export default function LoginRoute() {
  return <DemoFormPage />;
}
