export const GOJO_ASSETS = {
  heroVoid: '/src/assets/images/gojo_hero_void_1798469011932.jpg',
  mentorAvatar: '/src/assets/images/gojo_mentor_avatar_1798469008891.jpg',
  unit1: '/src/assets/images/gojo_unit1_algorithms_1798469013251.jpg',
  unit2: '/src/assets/images/gojo_unit2_evaluation_1798469013311.jpg',
  unit3: '/src/assets/images/gojo_unit3_processing_1798469012527.jpg',
  unit4: '/src/assets/images/gojo_unit4_transforms_1798469012289.jpg',
} as const;

export function getUnitArtwork(unitId: string): string {
  switch (unitId) {
    case 'unit-1':
      return GOJO_ASSETS.unit1;
    case 'unit-2':
      return GOJO_ASSETS.unit2;
    case 'unit-3':
      return GOJO_ASSETS.unit3;
    case 'unit-4':
      return GOJO_ASSETS.unit4;
    default:
      return GOJO_ASSETS.heroVoid;
  }
}
