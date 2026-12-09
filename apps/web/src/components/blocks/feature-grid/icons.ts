/**
 * Maps the CMS's constrained icon names to Lucide components.
 * Editors pick from FEATURE_ICONS; adding an icon means adding it in both places.
 */
import ChartLine from "@lucide/astro/icons/chart-line";
import Clock from "@lucide/astro/icons/clock";
import Coffee from "@lucide/astro/icons/coffee";
import Globe from "@lucide/astro/icons/globe";
import Heart from "@lucide/astro/icons/heart";
import Leaf from "@lucide/astro/icons/leaf";
import Lock from "@lucide/astro/icons/lock";
import Shield from "@lucide/astro/icons/shield";
import Sparkles from "@lucide/astro/icons/sparkles";
import Users from "@lucide/astro/icons/users";
import Zap from "@lucide/astro/icons/zap";
import type { FeatureIcon } from "@/lib/content/schema";

export const featureIcons: Record<FeatureIcon, typeof Coffee> = {
  "chart-line": ChartLine,
  clock: Clock,
  coffee: Coffee,
  globe: Globe,
  heart: Heart,
  leaf: Leaf,
  lock: Lock,
  shield: Shield,
  sparkles: Sparkles,
  users: Users,
  zap: Zap,
};
