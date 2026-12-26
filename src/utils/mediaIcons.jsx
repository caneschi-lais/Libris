import React from 'react';
import {
  BookOpenIcon,
  RectangleStackIcon,
  MusicalNoteIcon,
  GlobeAltIcon,
  BookmarkIcon
} from '@heroicons/react/24/outline';

/**
 * Retorna o ícone Heroicons correspondente ao tipo de mídia do livro.
 *
 * @param {string} media - Tipo de mídia ('Livro', 'HQ', 'Mangá', 'Audiobook')
 * @param {string} [sizeClass='h-4 w-4'] - Classes de tamanho Tailwind
 * @returns {JSX.Element}
 */
export function getMediaIcon(media, sizeClass = 'h-4 w-4') {
  switch (media) {
    case 'Livro':
      return <BookOpenIcon className={`${sizeClass} text-primary`} />;
    case 'HQ':
      return <RectangleStackIcon className={`${sizeClass} text-secondary`} />;
    case 'Audiobook':
      return <MusicalNoteIcon className={`${sizeClass} text-accent`} />;
    case 'Mangá':
      return <GlobeAltIcon className={`${sizeClass} text-warning`} />;
    default:
      return <BookmarkIcon className={`${sizeClass} text-primary`} />;
  }
}
