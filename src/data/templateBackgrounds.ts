import type { ImageSourcePropType } from "react-native";

export type ImageTemplate =
  | "summer"
  | "winter"
  | "rain"
  | "romance"
  | "celebration"
  | "vibrant";

export const templateBackgrounds: Record<ImageTemplate, ImageSourcePropType[]> =
  {
    summer: [
      require("../../assets/backgrounds/summer-1.jpg"),
      require("../../assets/backgrounds/summer-2.jpg"),
    ],
    winter: [
      require("../../assets/backgrounds/winter-1.jpg"),
      require("../../assets/backgrounds/winter-2.jpg"),
    ],
    rain: [
      require("../../assets/backgrounds/rain-1.jpg"),
      require("../../assets/backgrounds/rain-2.jpg"),
    ],
    romance: [
      require("../../assets/backgrounds/romance-1.jpg"),
      require("../../assets/backgrounds/romance-2.jpg"),
    ],
    celebration: [
      require("../../assets/backgrounds/celebration-1.jpg"),
      require("../../assets/backgrounds/celebration-2.jpg"),
    ],
    vibrant: [
      require("../../assets/backgrounds/vibrant-1.jpg"),
      require("../../assets/backgrounds/vibrant-2.jpg"),
    ],
  };

export function hasTemplateBackgrounds(
  template: string,
): template is ImageTemplate {
  return template in templateBackgrounds;
}
