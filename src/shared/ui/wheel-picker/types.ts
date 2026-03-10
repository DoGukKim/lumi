export interface WheelPickerProps {
  items: readonly string[];
  selectedIndex?: number;
  onValueChange?: (index: number) => void;
  itemHeight?: number;
  visibleItems?: number;
  width?: number;
}
