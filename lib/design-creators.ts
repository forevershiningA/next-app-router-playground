export const foreverShiningCreator = {
  slug: 'forever-shining',
  displayName: 'Forever Shining',
  avatar: '/ico/forever-transparent-logo-bw.png',
  country: 'Australia',
  languages: '',
  specialties: 'Headstones, memorial plaques and monuments',
  bio: 'The Forever Shining studio creates memorial designs that families can personalise in 3D with their own inscriptions, photos and motifs.',
};

export function creatorProfileHref(slug: string) {
  return `/designs/creators/${slug}`;
}
