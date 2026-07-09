import createImageUrlBuilder, {
  type SanityImageSource,
} from "@sanity/image-url";

import { clientEnv } from "@/lib/env";

const imageBuilder = createImageUrlBuilder({
  projectId: clientEnv.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: clientEnv.NEXT_PUBLIC_SANITY_DATASET,
});

export function urlForImage(source: SanityImageSource) {
  return imageBuilder.image(source);
}
