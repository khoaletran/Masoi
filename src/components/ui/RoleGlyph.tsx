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
    size === 'sm' ? 'h-8 w-8 rounded-lg' : size === 'lg' ? 'h-12 w-12 rounded-xl' : 'h-10 w-10 rounded-lg';
  const iconSize = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-6 w-6' : 'h-[18px] w-[18px]';

  const toneClass = neutral
    ? 'bg-[#212124] text-[#C9A66B] border-[#EDE8DF]/10'
    : faction === 'werewolf'
      ? 'bg-[#B54952]/15 text-[#E59AA0] border-[#B54952]/30'
      : faction === 'third_party' || faction === 'lovers'
        ? 'bg-[#C9A66B]/15 text-[#D8B982] border-[#C9A66B]/30'
        : 'bg-[#6384B0]/15 text-[#9DBBE3] border-[#6384B0]/30';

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
        return <Moon className={iconSize} strokeWidth={1.5} />;
      case 'seer':
      case 'apprentice_seer':
      case 'aura_seer':
      case 'mystic_seeker':
      case 'beholder':
      case 'sorceress':
        return <Eye className={iconSize} strokeWidth={1.5} />;
      case 'bodyguard':
      case 'priest':
        return <Shield className={iconSize} strokeWidth={1.5} />;
      case 'witch':
        return <FlaskConical className={iconSize} strokeWidth={1.5} />;
      case 'hunter':
      case 'huntress':
        return <Swords className={iconSize} strokeWidth={1.5} />;
      case 'cupid':
        return <Heart className={iconSize} strokeWidth={1.5} />;
      case 'mayor':
      case 'prince':
      case 'count':
      case 'dracula':
        return <Crown className={iconSize} strokeWidth={1.5} />;
      case 'mason':
      case 'cult_leader':
        return <Users className={iconSize} strokeWidth={1.5} />;
      case 'spellcaster':
        return <VolumeX className={iconSize} strokeWidth={1.5} />;
      case 'tanner':
      case 'ghost':
      case 'zombie':
        return <Skull className={iconSize} strokeWidth={1.5} />;
      case 'idiot':
      case 'pacifist':
        return <Scale className={iconSize} strokeWidth={1.5} />;
      case 'troublemaker':
      case 'mad_bomber':
        return <Flame className={iconSize} strokeWidth={1.5} />;
      case 'doppelganger':
      case 'cursed':
      case 'drunk':
        return <Sparkles className={iconSize} strokeWidth={1.5} />;
      case 'pi':
      case 'mentalist':
        return <BookOpen className={iconSize} strokeWidth={1.5} />;
      case 'villager':
        return <User className={iconSize} strokeWidth={1.5} />;
      default:
        return <HelpCircle className={iconSize} strokeWidth={1.5} />;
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
