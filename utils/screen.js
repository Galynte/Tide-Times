import { getDeviceInfo } from "@zos/device";

export function screenSize() {
  try {
    const info = getDeviceInfo();
    if (info && info.width && info.height) {
      return { width: info.width, height: info.height };
    }
  } catch (error) {}
  return { width: 390, height: 450 };
}
