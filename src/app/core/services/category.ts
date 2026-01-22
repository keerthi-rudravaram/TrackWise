import { Injectable, computed, signal } from '@angular/core';
import { Category } from '../models/category.model';
import { LocalStorage } from './local-storage';
import { DEFAULT_CATEGORIES } from '../constants/default-categories';

const CAT_KEY = 'et_categories';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private _categories = signal<Category[]>([]);
  categories = computed(() => this._categories());

  constructor(private ls: LocalStorage) {
    const stored = this.ls.get<Category[]>(CAT_KEY, []);
    if (!stored || stored.length === 0) {
      this._categories.set(DEFAULT_CATEGORIES);
      this.persist();
    } else {
      this._categories.set(stored);
    }
  }

  private persist() {
    this.ls.set(CAT_KEY, this._categories());
  }

  add(name: string): void {
    const newCat: Category = {
      id: crypto.randomUUID(),
      name,
      isSystem: false,
    };
    this._categories.update(list => [...list, newCat]);
    this.persist();
  }

  update(id: string, name: string): void {
    this._categories.update(list =>
      list.map(c => (c.id === id ? { ...c, name } : c)),
    );
    this.persist();
  }

  delete(id: string): boolean {
    const cat = this._categories().find(c => c.id === id);
    if (cat?.isSystem) return false;
    this._categories.update(list => list.filter(c => c.id !== id));
    this.persist();
    return true;
  }
}
