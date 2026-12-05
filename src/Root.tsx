import { Composition } from "remotion";
import { POSPromoVideo, posVideoSchema } from "./Scene";
import { GemSlashVideo, gemSlashSchema } from "./videos/GemSlash";
import {
  MelonGreenhouseVideo,
  melonGreenhouseSchema,
  MELON_GREENHOUSE_DURATION_SEC,
} from "./videos/MelonGreenhouse";
import {
  POSTabletPromoVideo,
  posTabletPromoSchema,
  DURATION_SEC as POS_TABLET_PROMO_DURATION_SEC,
} from "./videos/POSTabletPromo";
import { PediagrowPromoComposition } from './videos/PediagrowPromo'

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="POSTabletPromo"
        component={POSTabletPromoVideo}
        fps={60}
        durationInFrames={POS_TABLET_PROMO_DURATION_SEC * 60} // 40 detik
        width={1920}
        height={1080}
        schema={posTabletPromoSchema}
        defaultProps={posTabletPromoSchema.parse({})}
      />
      <Composition
        id="POSPromoVideo"
        component={POSPromoVideo}
        fps={60}
        durationInFrames={1440}
        width={1920}
        height={1080}
        schema={posVideoSchema}
        defaultProps={posVideoSchema.parse({})}
      />
      <Composition
        id="GemSlash"
        component={GemSlashVideo}
        fps={60}
        durationInFrames={360} // 6 detik
        width={1920}
        height={1080}
        schema={gemSlashSchema}
        defaultProps={gemSlashSchema.parse({})}
      />
      <Composition
        id="MelonGreenhouse"
        component={MelonGreenhouseVideo}
        fps={60}
        durationInFrames={MELON_GREENHOUSE_DURATION_SEC * 60} // 15 detik
        width={1920}
        height={1080}
        schema={melonGreenhouseSchema}
        defaultProps={melonGreenhouseSchema.parse({})}
      />
      <PediagrowPromoComposition />
    </>
  );
};
