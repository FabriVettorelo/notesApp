export interface Tag {
  id: number;
  name: string;
}

export interface Note {
  id: number;
  title: string;
  content: string;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
  tags: Tag[];
}

export interface NoteDraft {
  title: string;
  content: string;
  categories: string[];
}
