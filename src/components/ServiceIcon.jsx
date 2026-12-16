import React from 'react';
import {
  Droplets,
  Home,
  Flame,
  Car,
  Sparkles,
  HeartPulse,
  ShieldCheck,
  Wrench,
} from 'lucide-react';

export function ServiceIcon({ name, className }) {
  switch (name) {
    case 'droplets':
      return <Droplets className={className} />;
    case 'home':
      return <Home className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'car':
      return <Car className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'heart':
      return <HeartPulse className={className} />;
    case 'shield':
      return <ShieldCheck className={className} />;
    default:
      return <Wrench className={className} />;
  }
}
