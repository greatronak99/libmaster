
export enum Language {
  Hindi = 'Hindi',
  English = 'English'
}

export enum Course {
  BA = 'BA',
  BSc = 'BSc',
  EDU = 'EDU'
}

export interface Book {
  id: string;
  title: string;
  author: string;
  edition: string;
  isbn: string;
  publication: string;
  language: Language;
  category: string;
  course: Course;
  volume: string;
  voucherDate: string;
  price: number;
  remark: string;
}

export interface LibraryStats {
  totalBooks: number;
  totalValue: number;
  categoryDistribution: { name: string; value: number }[];
  courseDistribution: { name: string; value: number }[];
}
