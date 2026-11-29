import { UseCasePage } from '@/components/use-case-page';
import { metadataForUseCase } from '@/lib/use-cases';

export const metadata = metadataForUseCase('image-to-dxf');

export default function Page() {
  return <UseCasePage slug="image-to-dxf" />;
}
