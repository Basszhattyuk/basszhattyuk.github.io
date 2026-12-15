export interface SizeTableData {
  id: string;
  title: string;
  sizes: string[];
  length: number[];
  chest: number[];
}

export interface PriceTableData {
  tshirt: number[];
  hoodie: number[];
  titles: string[];
}

export interface ContactInfo {
  name: string;
  phone: string;
  instagram: string;
  facebook: string;
}

export interface Member {
  name: string;
}

export interface MemberData {
  members: Member[];
}

export interface BingoQuestion {
  text: string;
  /** Names of the members who are a correct answer. Empty or missing: any member is accepted. */
  answers?: string[];
}

export interface BingoData {
  /** false: picks are not checked or shown as right or wrong. true: players see their results and the correct answers. */
  revealAnswers?: boolean;
  questions: BingoQuestion[];
}
