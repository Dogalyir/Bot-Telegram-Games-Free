export type BigHitToursResponse = {
  message: string;
  item: {
    tours: Tour[];
  };
  success: boolean;
};

export type Tour = {
  tourSeq: number;
  artistSeq: number;
  tourTitle: string;
  displayTypeCd: string;
  displayStartDate: any;
  displayEndDate: any;
  bannerImageUrl: string;
  bannerImageFileSeq: number;
  bannerImageFilePath: string;
  bannerImageOriginalFileNm: string;
  bannerImageFileSize: number;
  bannerImageFileExt: string;
  bannerImageRefTypeCd: string;
  schedules: Schedule[];
  language: string;
  isTranslated: boolean;
};

export type Schedule = {
  scheduleSeq: number;
  sortOrd: number;
  tourDate: string;
  regionNm: string;
  venueNm: string;
  ticketOpenDate?: string;
  ticketCloseDate: any;
  ticketUrl?: string;
  ticketStatus?: string;
};
