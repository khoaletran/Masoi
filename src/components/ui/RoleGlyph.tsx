import {
  BookOpen,
  Crown,
  Eye,
  Flame,
  FlaskConical,
  Heart,
  HelpCircle,
  Moon,
  Scale,
  Shield,
  Skull,
  Sparkles,
  Swords,
  User,
  Users,
  VolumeX,
} from 'lucide-react';
import type { Faction } from '@/domain/types';

// Renders custom crisp medieval medallions without copyrighted artwork.
// Pass neutral=true on Blind Turn screens to suppress faction color leakage!
export function RoleGlyph({
  roleId,
  faction,
  neutral = false,
  size = 'md',
}: {
  roleId: string;
  faction?: Faction;
  neutral?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const boxSize =
    size === 'sm' ? 'h-8 w-8 rounded-lg' : size === 'lg' ? 'h-14 w-14 rounded-2xl' : 'h-10 w-10 rounded-xl';
  const iconSize = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-7 w-7' : 'h-5 w-5';

  const toneClass = neutral
    ? 'bg-[#282E3D] text-[#C9A66B] border-[#C9A66B]/30'
    : faction === 'werewolf'
      ? 'bg-[#A63D46]/20 text-[#e8939a] border-[#A63D46]/45'
      : faction === 'third_party' || faction === 'lovers'
        ? 'bg-[#C9A66B]/20 text-[#C9A66B] border-[#C9A66B]/45'
        : 'bg-[#6989B5]/20 text-[#9dbce6] border-[#6989B5]/45';

  const renderIcon = () => {
    switch (roleId) {
      case 'werewolf':
      case 'wolf_cub':
      case 'lone_wolf':
      case 'big_bad_wolf':
      case 'dire_wolf':
      case 'alpha_wolf':
      case 'wolf_man':
      case 'teen_wolf':
        return <Moon className={iconSize} />;
      case 'seer':
      case 'apprentice_seer':
      case 'aura_seer':
      case 'mystic_seeker':
      case 'beholder':
      case 'sorceress':
        return <Eye className={iconSize} />;
      case 'bodyguard':
      case 'priest':
        return <Shield className={iconSize} />;
      case 'witch':
        return <FlaskConical className={iconSize} />;
      case 'hunter':
      case 'huntress':
        return <Swords className={iconSize} />;
      case 'cupid':
        return <Heart className={iconSize} />;
      case 'mayor':
      case 'prince':
      case 'count':
      case 'dracula':
        return <Crown className={iconSize} />;
      case 'mason':
      case 'cult_leader':
        return <Users className={iconSize} />;
      case 'spellcaster':
        return <VolumeX className={iconSize} />;
      case 'tanner':
      case 'ghost':
      case 'zombie':
        return <Skull className={iconSize} />;
      case 'idiot':
      case 'pacifist':
        return <Scale className={iconSize} />;
      case 'troublemaker':
      case 'mad_bomber':
        return <Flame className={iconSize} />;
      case 'doppelganger':
      case 'cursed':
      case 'drunk':
        return <Sparkles className={iconSize} />;
      case 'pi':
      case 'mentalist':
        return <BookOpen className={iconSize} />;
      case 'villager':
        return <User className={iconSize} />;
      default:
        return <HelpCircle className={iconSize} />;
    }
  };

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center border ${boxSize} ${toneClass}`}
      aria-hidden="true"
    >
      {renderIcon()}
    </div>
  );
}
