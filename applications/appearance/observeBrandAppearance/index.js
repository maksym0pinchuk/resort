export default function observeBrandAppearance({ brandAppearanceSource }, onAppearance) {
  return brandAppearanceSource.onChanged(onAppearance);
}
