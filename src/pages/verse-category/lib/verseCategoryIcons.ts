import type { LucideIcon } from 'lucide-react-native';
import {
  Apple,
  BatteryLow,
  Book,
  CloudFog,
  CloudLightning,
  CloudRain,
  Cross,
  Droplet,
  Eye,
  Flame,
  Gift,
  Handshake,
  Heart,
  HeartHandshake,
  Hourglass,
  Lightbulb,
  PiggyBank,
  Shield,
  Smile,
  Sun,
} from 'lucide-react-native';

/**
 * 카테고리 slug → Lucide 아이콘 컴포넌트 매핑
 */
export const VERSE_CATEGORY_ICONS: Record<string, LucideIcon> = {
  // DB 카테고리 (18개)
  anxiety: CloudRain,
  healing: Cross,
  wisdom: Lightbulb,
  love: HeartHandshake,
  burnout: BatteryLow,
  courage: Shield,
  fear: CloudLightning,
  finance: PiggyBank,
  hope: Sun,
  depression: CloudFog,
  anger: Flame,
  patience: Hourglass,
  forgiveness: Handshake,
  sadness: Droplet,
  temptation: Apple,
  jealousy: Eye,
  gratitude: Gift,
  joy: Smile,

  // 로컬 카테고리 (2개)
  all: Book,
  liked: Heart,
} as const;

/**
 * 카테고리 slug로 아이콘 컴포넌트를 가져옵니다.
 * @param slug 카테고리 slug (string 또는 number)
 * @returns Lucide 아이콘 컴포넌트 (없으면 undefined)
 */
export function getVerseCategoryIcon(slug: string | number): LucideIcon | undefined {
  return VERSE_CATEGORY_ICONS[String(slug)];
}
