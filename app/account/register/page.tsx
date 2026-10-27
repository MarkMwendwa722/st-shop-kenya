import type { Metadata } from 'next';
import { DemoFormPage } from '@/components/shop/demo-form-page';

export const metadata: Metadata = {
  title: 'Create an account',
};

export default function RegisterRoute() {
  return <DemoFormPage register />;
}
