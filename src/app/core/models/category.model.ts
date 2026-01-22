export interface Category {
  id: string;
  name: string;
  isSystem: boolean; // can't delete if true
}
