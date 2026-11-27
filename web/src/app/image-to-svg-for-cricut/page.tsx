import { UseCasePage } from '@/components/use-case-page';
import { metadataForUseCase } from '@/lib/use-cases';

export const metadata = metadataForUseCase('image-to-svg-for-cricut');

export default function Page() {
  return <UseCasePage slug="image-to-svg-for-cricut" />;
}
